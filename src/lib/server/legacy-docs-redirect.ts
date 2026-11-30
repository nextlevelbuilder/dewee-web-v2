import { LEGACY_DOCS_HOSTS, resolveLegacyDocsPath } from "../legacy-docs-map";

const CANONICAL_ORIGIN = "https://dewee.sh";

export const isLegacyDocsHost = (hostname: string) => LEGACY_DOCS_HOSTS.includes(hostname.toLowerCase());

export function legacyDocsRedirect(request: Request, siteUrl: string | undefined, mode?: string): Response {
  const permanent = mode === "permanent";
  const cache = permanent ? "public, max-age=86400" : "no-store";
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method not allowed", { status: 405, headers: { allow: "GET, HEAD", "cache-control": "no-store", "content-type": "text/plain; charset=utf-8" } });
  }
  const url = new URL(request.url);
  // The existing API docs Worker serves this representation on GET only. Pages also serves HEAD.
  if (request.method === "HEAD" && url.pathname === "/openapi/dewee.openapi.3.1.json") {
    return new Response(null, { status: 302, headers: {
      location: `https://dewee-docs.pages.dev${url.pathname}${url.search}`,
      "cache-control": "no-store",
    } });
  }
  const resolved = resolveLegacyDocsPath(url.pathname);
  if (resolved.kind === "not-found") return new Response(null, { status: 404, headers: { "cache-control": "no-store" } });
  if (resolved.kind === "gone") {
    return new Response("Gone. The documentation lives at https://dewee.sh/docs.\n", {
      status: 410,
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": cache },
    });
  }
  const origin = (siteUrl || CANONICAL_ORIGIN).replace(/\/$/, "");
  return new Response(null, {
    status: permanent ? 301 : 302,
    headers: { location: `${origin}${resolved.location}${url.search}`, "cache-control": cache },
  });
}
