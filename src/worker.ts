/**
 * Worker entry. Edge concerns (host canonicalisation, brand links, Markdown twins, R2 media,
 * the website chat backend) are answered here; everything else is rendered by Astro. The hourly cron syncs
 * the changelog, posts the daily website-chat digest and purges expired OAuth codes and tokens.
 */
import astro from "@astrojs/cloudflare/entrypoints/server";
import { handleEdge } from "./lib/server/edge-routes";
import { withSecurityHeaders } from "./lib/server/response-headers";
import { syncChangelog } from "./lib/server/changelog-sync";
import { runDailyDigest } from "./lib/server/chat-digest-run";
import { purgeOAuth } from "./lib/server/auth/oauth-connections";

// Retired chat Durable Objects stay exported until a migration deletes them (see that file).
export { ChatRoom, ChatLimiter } from "./lib/server/retired-durable-objects";

export default {
  async fetch(request, env, ctx) {
    const edge = await handleEdge(request, env, ctx, (req) => astro.fetch(req, env, ctx));
    if (edge) return edge;
    const response = await astro.fetch(request, env, ctx);
    return withSecurityHeaders(response, env);
  },

  async scheduled(_controller, env, ctx) {
    ctx.waitUntil(syncChangelog(env).catch((err) => console.error("changelog sync failed", err)));
    // Hourly cron; the digest itself decides whether today's post is due (once a day from 01:00 UTC).
    ctx.waitUntil(runDailyDigest(env).then((run) => { if (run !== "not-due" && run !== "already-sent" && run !== "not-production") console.log("chat digest", run); })
      .catch((err) => console.error("chat digest failed", err)));
    ctx.waitUntil(purgeOAuth(env.DB).catch((err) => console.error("oauth purge failed", err)));
  },
} satisfies ExportedHandler<Env>;
