export async function dashboardCounts(db: D1Database) {
  const now = new Date();
  const since = new Date(now.getTime() - 30 * 86_400_000).toISOString();

  const [counts, leads, keys] = await db.batch<{ kind?: string; status?: string; n: number }>([
    db.prepare("SELECT kind, status, COUNT(*) AS n FROM pages GROUP BY kind, status"),
    db.prepare("SELECT COUNT(*) AS n FROM leads WHERE created_at >= ?").bind(since),
    db.prepare("SELECT COUNT(*) AS n FROM api_keys WHERE revoked_at IS NULL AND (expires_at IS NULL OR expires_at > ?)").bind(now.toISOString()),
  ]);
  return { counts, leads, keys };
}
