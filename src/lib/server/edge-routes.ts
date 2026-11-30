/**
 * Requests the worker answers before Astro renders anything:
 *  - www.dewee.sh → dewee.sh (301, path and query kept)
 *  - docs.dewee.sh/* → the canonical page on dewee.sh/docs (query kept), see legacy-docs-redirect
 *  - brand links (/discord, /facebook, /x, /github) → 302 to the social profile
 *  - /api/dewee/* → the website chat widget backend (CCP webchat ingress), see webchat/webchat-backend
 *  - /api/chat/lead → a lead the visitor confirmed in the chat, see webchat/webchat-lead
 *  - /ingest/* → PostHog (first-party analytics proxy), see posthog-proxy
 *  - /media/<key> → R2 bucket MEDIA
 *  - <any page>.md → the page's Markdown twin
 *  - /oauth/token → MCP OAuth token endpoint, see auth/oauth-token-route
 *  - /_seo/* (build manifest for the discovery routes) → 404
 */
import { BRAND_REDIRECTS } from "../../content/site";
import { WEBCHAT_PREFIX, webchatRoute } from "./webchat/webchat-backend";
import { handleChatLead } from "./webchat/webchat-lead";
import { markdownTwin } from "./markdown-twin";
import { POSTHOG_PROXY_PREFIX, proxyPosthog } from "./posthog-proxy";
import { handleOAuthToken, OAUTH_TOKEN_PATH } from "./auth/oauth-token-route";
import { isLegacyDocsHost, legacyDocsRedirect } from "./legacy-docs-redirect";

type Render = (req: Request) => Promise<Response>;

export async function handleEdge(request: Request, env: Env, ctx: ExecutionContext, render: Render): Promise<Response | null> {
  const url = new URL(request.url);

  if (url.hostname.startsWith("www.")) {
    url.hostname = url.hostname.slice(4);
    return Response.redirect(url.toString(), 301);
  }

  if (isLegacyDocsHost(url.hostname)) return withSecurityHeaders(legacyDocsRedirect(request, env.SITE_URL, env.LEGACY_DOCS_REDIRECT_MODE), env);

  const brand = BRAND_REDIRECTS[url.pathname.replace(/\/$/, "")];
  if (brand) {
    return withSecurityHeaders(new Response(null, { status: 302, headers: { location: brand, "cache-control": "public, max-age=3600" } }), env);
  }

  // Build artefacts the discovery routes read through the ASSETS binding; not public URLs.
  if (url.pathname.startsWith("/_seo/")) {
    return withSecurityHeaders(new Response("Not found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } }), env);
  }

  if (url.pathname === OAUTH_TOKEN_PATH) return withSecurityHeaders(await handleOAuthToken(request, env.DB), env);

  if (url.pathname.startsWith(WEBCHAT_PREFIX)) return webchatRoute(request, env);
  if (url.pathname === "/api/chat/lead") return withSecurityHeaders(await handleChatLead(request, env, ctx), env);

  if (url.pathname.startsWith(`${POSTHOG_PROXY_PREFIX}/`)) return proxyPosthog(request);

  if (url.pathname.startsWith("/media/") && (request.method === "GET" || request.method === "HEAD")) {
    return withSecurityHeaders(await serveMedia(request, env, decodeURIComponent(url.pathname.slice("/media/".length))), env);
  }

  if (url.pathname.endsWith(".md") && (request.method === "GET" || request.method === "HEAD")) {
    return withSecurityHeaders(await markdownTwin(request, env, render), env);
  }

  return null;
}

async function serveMedia(request: Request, env: Env, key: string): Promise<Response> {
  if (!key || key.includes("..")) return new Response("Not found", { status: 404 });
  const object = await env.MEDIA.get(key, { onlyIf: request.headers, range: request.headers });
  if (!object) return new Response("Not found", { status: 404 });
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  headers.set("cache-control", /[.-][0-9a-f]{8,}\./.test(key) ? "public, max-age=31536000, immutable" : "public, max-age=86400");
  if (!("body" in object)) return new Response(null, { status: 304, headers });
  const status = request.headers.has("range") && object.range ? 206 : 200;
  return new Response(request.method === "HEAD" ? null : object.body, { status, headers });
}

/** Baseline hardening for every worker response. Static files get the same set via public/_headers. */
export function withSecurityHeaders(response: Response, env: Env): Response {
  if (response.status === 101 || (response as Response & { webSocket?: unknown }).webSocket) return response;
  const res = new Response(response.body, response);
  const h = res.headers;
  h.set("x-content-type-options", "nosniff");
  h.set("referrer-policy", "strict-origin-when-cross-origin");
  h.set("permissions-policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
  if (!h.has("x-frame-options")) h.set("x-frame-options", "SAMEORIGIN");
  h.set("strict-transport-security", "max-age=31536000");
  if (env.ENVIRONMENT !== "production") h.set("x-robots-tag", "noindex, nofollow");
  return res;
}
