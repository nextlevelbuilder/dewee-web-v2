/**
 * OAuth hardening for the remote MCP server: per-scope consent (read scopes by default, never
 * wider than asked), connected apps and revoke, audit rows, the register rate limit, the hourly
 * purge, and API keys still working next to OAuth.
 */
import { describe, expect, it } from "vitest";
import { memoryKv, sqliteD1 } from "../helpers/sqlite-d1";
import { createApiKey, verifyApiKey } from "~/lib/server/auth/api-key-store";
import { decideConsent } from "~/lib/server/auth/oauth-consent";
import { listConnections, purgeOAuth, revokeConnection } from "~/lib/server/auth/oauth-connections";
import { REGISTER_LIMIT, registerRateLimited } from "~/lib/server/auth/oauth-http";
import {
  defaultTickedScopes,
  exchangeToken,
  isOAuthAccessToken,
  issueCode,
  OAuthError,
  parseAuthorizeRequest,
  pkceChallenge,
  registerClient,
  verifyOAuthAccessToken,
  type AuthorizeRequest,
} from "~/lib/server/auth/oauth-store";

const ADMIN = "hi@nextlevelbuilder.io";
const CALLBACK = "https://chatgpt.com/connector_platform_oauth_redirect";
const VERIFIER = "c".repeat(43);
const ISSUER = "https://dewee.sh";

async function setup(scope?: string) {
  const { d1, raw } = sqliteD1();
  const client = await registerClient(d1, { client_name: "<b>Evil</b> ChatGPT", redirect_uris: [CALLBACK] });
  const params = new URLSearchParams({
    response_type: "code",
    client_id: client.id,
    redirect_uri: CALLBACK,
    code_challenge: await pkceChallenge(VERIFIER),
    code_challenge_method: "S256",
    state: "s1",
  });
  if (scope !== undefined) params.set("scope", scope);
  const parsed = await parseAuthorizeRequest(d1, params);
  if (!parsed.ok) throw new Error(parsed.description);
  return { d1, raw, client, request: parsed.request };
}

async function approve(d1: D1Database, request: AuthorizeRequest, ticked: string[]) {
  const result = await decideConsent(d1, { request, email: ADMIN, issuer: ISSUER, decision: "approve", ticked });
  if (result.kind !== "redirect") throw new Error("no redirect");
  const code = new URL(result.location).searchParams.get("code");
  if (!code) throw new Error("no code");
  return exchangeToken(d1, new URLSearchParams({ grant_type: "authorization_code", client_id: request.client.id, code, redirect_uri: CALLBACK, code_verifier: VERIFIER }));
}

const auditRows = (raw: ReturnType<typeof sqliteD1>["raw"]) =>
  raw.prepare("SELECT action, target, detail FROM audit_log ORDER BY id").all() as { action: string; target: string; detail: string }[];

describe("MCP OAuth consent", () => {
  it("offers every scope when the client names none, ticking only the read scopes", async () => {
    const { d1, request } = await setup();
    expect(request.scopes).toHaveLength(15);
    const ticked = defaultTickedScopes(request.scopes);
    expect(ticked).toEqual(["pages:read", "posts:read", "docs:read"]);
    const tokens = await approve(d1, request, ticked);
    expect(tokens.scope).toBe("pages:read posts:read docs:read");
    expect((await verifyOAuthAccessToken(d1, tokens.access_token))?.scopes).not.toContain("posts:write");
  });

  it("grants only the ticked scopes, and drops ticks the client never asked for", async () => {
    const { d1, request } = await setup("posts:read posts:write");
    expect(request.scopes).toEqual(["posts:read", "posts:write"]);
    const tokens = await approve(d1, request, ["posts:write", "leads:read", "media:write", "bogus"]);
    expect(tokens.scope).toBe("posts:write");
  });

  it("refuses a code wider than the request, and a refresh cannot widen the grant", async () => {
    const { d1, request } = await setup("pages:read");
    await expect(issueCode(d1, request, ADMIN, ["pages:read", "pages:write"])).rejects.toSatisfy((e: unknown) => e instanceof OAuthError && e.code === "invalid_scope");
    const tokens = await approve(d1, request, ["pages:read"]);
    const refreshed = await exchangeToken(d1, new URLSearchParams({ grant_type: "refresh_token", client_id: request.client.id, refresh_token: tokens.refresh_token, scope: "pages:read pages:write leads:read" }));
    expect(refreshed.scope).toBe("pages:read");
  });

  it("ignores unknown scope names, and offers every scope when none is known", async () => {
    const { request: onlyUnknown } = await setup("openid profile mcp");
    expect(onlyUnknown.scopes).toHaveLength(15);
    const { d1, request } = await setup("openid pages:read");
    expect(request.scopes).toEqual(["pages:read"]);
    await expect(issueCode(d1, request, ADMIN, ["pages:write"])).rejects.toSatisfy((e: unknown) => e instanceof OAuthError && e.code === "invalid_scope");
  });

  it("reports an error when Allow is pressed with nothing ticked, and issues nothing", async () => {
    const { d1, raw, request } = await setup();
    expect(await decideConsent(d1, { request, email: ADMIN, issuer: ISSUER, decision: "approve", ticked: [] })).toEqual({ kind: "no_scope" });
    expect(raw.prepare("SELECT COUNT(*) AS n FROM oauth_grants").get()).toEqual({ n: 0 });
  });

  it("audits grant and deny with the redirect host, never the client's own name", async () => {
    const { d1, raw, request } = await setup();
    const denied = await decideConsent(d1, { request, email: ADMIN, issuer: ISSUER, decision: "deny", ticked: ["pages:read"] });
    expect(denied.kind === "redirect" && new URL(denied.location).searchParams.get("error")).toBe("access_denied");
    await approve(d1, request, ["docs:read"]);
    const rows = auditRows(raw);
    expect(rows.map((r) => r.action)).toEqual(["oauth.deny", "oauth.grant"]);
    expect(JSON.parse(rows[0].detail)).toEqual({ host: "chatgpt.com" });
    expect(JSON.parse(rows[1].detail)).toEqual({ host: "chatgpt.com", scopes: ["docs:read"] });
    expect(rows.every((r) => !r.detail.includes("Evil"))).toBe(true);
  });
});

describe("MCP OAuth connections", () => {
  it("lists a live connection and revoking it kills the access and refresh tokens", async () => {
    const { d1, request } = await setup();
    const tokens = await approve(d1, request, ["pages:read", "docs:read"]);
    const [conn, ...rest] = await listConnections(d1);
    expect(rest).toHaveLength(0);
    expect(conn).toMatchObject({ clientId: request.client.id, clientHost: "chatgpt.com", email: ADMIN, scopes: ["pages:read", "docs:read"] });

    expect(await revokeConnection(d1, request.client.id, ADMIN)).toMatchObject({ clientHost: "chatgpt.com" });
    expect(await verifyOAuthAccessToken(d1, tokens.access_token)).toBeNull();
    await expect(exchangeToken(d1, new URLSearchParams({ grant_type: "refresh_token", client_id: request.client.id, refresh_token: tokens.refresh_token }))).rejects.toBeInstanceOf(OAuthError);
    expect(await listConnections(d1)).toEqual([]);
    expect(await revokeConnection(d1, request.client.id, ADMIN)).toBeNull();
  });

  it("issues nothing alive when a revoke lands between consuming a refresh token and issuing new ones", async () => {
    const { d1, request } = await setup();
    const tokens = await approve(d1, request, ["pages:read"]);
    // Run the revoke just before the token batch, after the old refresh token was consumed.
    const racing = new Proxy(d1, {
      get(target, prop, receiver) {
        if (prop !== "batch") return Reflect.get(target, prop, receiver);
        return async (stmts: D1PreparedStatement[]) => {
          await revokeConnection(target, request.client.id, ADMIN);
          return target.batch(stmts);
        };
      },
    });
    await expect(exchangeToken(racing, new URLSearchParams({ grant_type: "refresh_token", client_id: request.client.id, refresh_token: tokens.refresh_token }))).rejects.toSatisfy((e: unknown) => e instanceof OAuthError && e.code === "invalid_grant");
    expect(await listConnections(d1)).toEqual([]);
  });

  it("purges expired tokens but keeps registered clients so revoked connectors can reconnect", async () => {
    const { d1, raw, request } = await setup();
    await approve(d1, request, ["pages:read"]);
    expect(await revokeConnection(d1, request.client.id, ADMIN)).not.toBeNull();
    const idle = await registerClient(d1, { client_name: "Idle", redirect_uris: [CALLBACK] });
    raw.prepare("UPDATE oauth_clients SET created_at = '2000-01-01T00:00:00.000Z'").run();
    const fresh = await approve(d1, request, ["pages:read"]);
    const later = new Date(Date.now() + 2 * 3600_000);
    const res = await purgeOAuth(d1, later);
    expect(res.grants).toBeGreaterThanOrEqual(2); // the used code and the expired access token
    const ids = (raw.prepare("SELECT id FROM oauth_clients").all() as { id: string }[]).map((r) => r.id).sort();
    expect(ids).toEqual([request.client.id, idle.id].sort());
    expect(fresh.refresh_token).toMatch(/^dwr_/);
  });
});

describe("MCP OAuth boundaries", () => {
  it("rate limits client registration per IP with a 429", async () => {
    const { kv } = memoryKv();
    const now = Date.UTC(2026, 10, 29, 10);
    for (let i = 0; i < REGISTER_LIMIT; i++) expect(await registerRateLimited(kv, "203.0.113.9", now)).toBeNull();
    const blocked = await registerRateLimited(kv, "203.0.113.9", now);
    expect(blocked?.status).toBe(429);
    expect(await blocked?.json()).toMatchObject({ error: "slow_down" });
    expect(await registerRateLimited(kv, "198.51.100.1", now)).toBeNull();
  });

  it("keeps dwk_ API keys working next to OAuth", async () => {
    const { d1, request } = await setup();
    await approve(d1, request, ["pages:read"]);
    const { key } = await createApiKey(d1, { name: "ci", scopes: ["posts:write"], ownerEmail: ADMIN, expiresAt: null });
    expect(isOAuthAccessToken(key)).toBe(false);
    expect((await verifyApiKey(d1, key))?.scopes).toEqual(["posts:write"]);
  });
});
