/**
 * Connected apps: the live OAuth grants for the MCP server, grouped by client and the admin who
 * approved them. A connection is every code and token one client holds for one email, so revoking
 * it deletes them all at once and the next MCP call answers 401. Also the hourly clean-up.
 */
import { parseScopes, type ApiScope } from "./api-key-format";

export type OAuthConnection = {
  clientId: string;
  clientName: string;
  /** Host of the client's first registered redirect URI; the only client detail worth trusting. */
  clientHost: string;
  email: string;
  scopes: ApiScope[];
  createdAt: string;
  expiresAt: string;
};

/** Clients with no grant left are kept this long, so a connector that registered can still sign in. */
export const STALE_CLIENT_DAYS = 30;

/** Host of the first redirect URI in a stored JSON array; "" when it cannot be read. */
export function redirectHost(redirectUrisJson: string): string {
  try {
    const uris = JSON.parse(redirectUrisJson) as unknown;
    return Array.isArray(uris) && typeof uris[0] === "string" ? new URL(uris[0]).host : "";
  } catch {
    return "";
  }
}

type Row = { client_id: string; name: string; redirect_uris: string; email: string; scopes: string | null; created_at: string; expires_at: string };

/** Connections that still hold an unexpired, unused refresh or access token. */
export async function listConnections(db: D1Database, now = new Date()): Promise<OAuthConnection[]> {
  const at = now.toISOString();
  const live = "g.kind IN ('access', 'refresh') AND g.used_at IS NULL AND g.expires_at > ?1";
  const { results } = await db
    .prepare(
      `SELECT g.client_id, c.name, c.redirect_uris, g.email,
         (SELECT l.scopes FROM oauth_grants l WHERE l.client_id = g.client_id AND l.email = g.email
            AND l.kind IN ('access', 'refresh') ORDER BY l.created_at DESC LIMIT 1) AS scopes,
         (SELECT MIN(f.created_at) FROM oauth_grants f WHERE f.client_id = g.client_id AND f.email = g.email) AS created_at,
         MAX(g.expires_at) AS expires_at
       FROM oauth_grants g JOIN oauth_clients c ON c.id = g.client_id
       WHERE ${live}
       GROUP BY g.client_id, g.email
       ORDER BY created_at DESC`,
    )
    .bind(at)
    .all<Row>();
  return results.map((r) => ({
    clientId: r.client_id,
    clientName: r.name,
    clientHost: redirectHost(r.redirect_uris),
    email: r.email,
    scopes: parseScopes(r.scopes ?? ""),
    createdAt: r.created_at,
    expiresAt: r.expires_at,
  }));
}

/** Deletes every code and token of one connection. Returns the client's host, or null when nothing matched. */
export async function revokeConnection(db: D1Database, clientId: string, email: string): Promise<{ clientHost: string; deleted: number } | null> {
  if (!clientId || clientId.length > 64 || !email || email.length > 254) return null;
  const client = await db.prepare("SELECT redirect_uris FROM oauth_clients WHERE id = ?").bind(clientId).first<{ redirect_uris: string }>();
  if (!client) return null;
  const res = await db.prepare("DELETE FROM oauth_grants WHERE client_id = ? AND email = ?").bind(clientId, email).run();
  const deleted = res.meta.changes ?? 0;
  return deleted > 0 ? { clientHost: redirectHost(client.redirect_uris), deleted } : null;
}

/** Hourly: drop expired codes and tokens, then registered clients that never kept a grant. */
export async function purgeOAuth(db: D1Database, now = new Date()): Promise<{ grants: number; clients: number }> {
  const cutoff = new Date(now.getTime() - STALE_CLIENT_DAYS * 86_400_000).toISOString();
  const [grants, clients] = await db.batch([
    db.prepare("DELETE FROM oauth_grants WHERE expires_at <= ?").bind(now.toISOString()),
    db
      .prepare("DELETE FROM oauth_clients WHERE created_at < ? AND NOT EXISTS (SELECT 1 FROM oauth_grants g WHERE g.client_id = oauth_clients.id)")
      .bind(cutoff),
  ]);
  return { grants: grants.meta.changes ?? 0, clients: clients.meta.changes ?? 0 };
}
