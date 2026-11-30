/**
 * docs.dewee.sh is no longer a docs website: once its hostname points at this worker, every request is
 * answered here with a permanent redirect to the canonical page on dewee.sh/docs (query kept). Only GET
 * and HEAD are redirected; the legacy site never accepted writes, and a POST must not land on an HTML
 * page, so other methods get 405. Retired assets (client search index, build files) get 410.
 */
import { LEGACY_DOCS_HOSTS, resolveLegacyDocsPath } from "../legacy-docs-map";

const CANONICAL_ORIGIN = "https://dewee.sh";

export const isLegacyDocsHost = (hostname: string) => LEGACY_DOCS_HOSTS.includes(hostname.toLowerCase());

export function legacyDocsRedirect(request: Request, siteUrl: string | undefined): Response {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method not allowed", { status: 405, headers: { allow: "GET, HEAD", "content-type": "text/plain; charset=utf-8" } });
  }
  const url = new URL(request.url);
  const resolved = resolveLegacyDocsPath(url.pathname);
  if (resolved.kind === "not-found") return new Response(null, { status: 404 });
  if (resolved.kind === "gone") {
    return new Response("Gone. The documentation lives at https://dewee.sh/docs.\n", {
      status: 410,
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=86400" },
    });
  }
  const origin = (siteUrl || CANONICAL_ORIGIN).replace(/\/$/, "");
  return new Response(null, {
    status: 301,
    headers: { location: `${origin}${resolved.location}${url.search}`, "cache-control": "public, max-age=86400" },
  });
}
