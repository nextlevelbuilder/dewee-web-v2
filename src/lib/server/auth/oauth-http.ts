/**
 * HTTP helpers for the OAuth endpoints: CORS for browser-based MCP clients (metadata, register
 * and token are public, credential-free endpoints) and RFC 6749 JSON error bodies.
 */
import { OAuthError } from "./oauth-store";
import { rateLimit } from "./rate-limit";

export const CORS_HEADERS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers": "content-type, authorization, mcp-protocol-version",
  "access-control-max-age": "86400",
};

export function oauthJson(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...CORS_HEADERS },
  });
}

export function oauthError(err: unknown): Response {
  if (err instanceof OAuthError) return oauthJson({ error: err.code, error_description: err.message }, err.status);
  console.error("oauth: unhandled error", err instanceof Error ? err.stack || err.message : err);
  return oauthJson({ error: "server_error", error_description: "Something went wrong on our side." }, 500);
}

export const preflight = () => new Response(null, { status: 204, headers: CORS_HEADERS });

/** Registrations allowed per IP per hour: a real connector registers once, a flood fills D1. */
export const REGISTER_LIMIT = 10;
export const REGISTER_WINDOW_S = 60 * 60;

/** A 429 answer when this IP registered too often this hour, otherwise null. */
export async function registerRateLimited(kv: KVNamespace, ip: string, now = Date.now()): Promise<Response | null> {
  const { ok } = await rateLimit(kv, `oauth-register:${ip}`, REGISTER_LIMIT, REGISTER_WINDOW_S, now);
  if (ok) return null;
  const res = oauthJson({ error: "slow_down", error_description: "Too many client registrations from this address. Try again later." }, 429);
  res.headers.set("retry-after", String(REGISTER_WINDOW_S));
  return res;
}
