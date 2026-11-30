/**
 * The consent decision behind /admin/oauth/authorize, kept out of the page so it can be tested:
 * approve issues a code for the ticked scopes (never more than the client asked for), deny sends
 * `access_denied` back. Both are audited with the client's redirect host only: the client chose its
 * own name, so an attacker-supplied name never reaches the audit log.
 */
import { audit } from "./audit-log";
import { grantedScopes, issueCode, redirectWith, type AuthorizeRequest } from "./oauth-store";

export type ConsentInput = { request: AuthorizeRequest; email: string; issuer: string; decision: string; ticked: unknown[] };
export type ConsentResult = { kind: "redirect"; location: string } | { kind: "no_scope" };

export async function decideConsent(db: D1Database, input: ConsentInput): Promise<ConsentResult> {
  const { request, email, issuer } = input;
  const host = new URL(request.redirectUri).host;
  if (input.decision !== "approve") {
    await audit(db, email, "oauth.deny", request.client.id, { host });
    return { kind: "redirect", location: redirectWith(request.redirectUri, { error: "access_denied", state: request.state, iss: issuer }) };
  }
  const scopes = grantedScopes(request.scopes, input.ticked);
  if (scopes.length === 0) return { kind: "no_scope" };
  const code = await issueCode(db, request, email, scopes);
  await audit(db, email, "oauth.grant", request.client.id, { host, scopes });
  return { kind: "redirect", location: redirectWith(request.redirectUri, { code, state: request.state, iss: issuer }) };
}
