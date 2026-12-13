/**
 * A shared Dewee Blueprint, read from the hosted app's `GET /api/public/blueprints/<slug>` for the remix
 * page at `/r/<slug>`.
 *
 * The website keeps no blueprint store. It asks the hosted app for the public share document, checks every
 * field it is about to render (blueprint-share-parse.ts) and fails closed: no origin configured, a 404 or a body
 * that is not JSON (what a gateway without blueprint sharing answers) is `not_found`, and the page then behaves
 * exactly as `/r/<anything>` did before blueprints existed. A timeout, a 5xx or a document this module does
 * not recognise is `unavailable`, so a real link is never reported as a broken one.
 */
import { normalizeReferralCode } from "./referral-link-redirect";
import { BLUEPRINT_SHARE_VERSION, parseBlueprintShare, type BlueprintShare } from "./blueprint-share-parse";

const SLUG = /^[a-z0-9](?:[a-z0-9-]{1,62}[a-z0-9])$/;
const ROUTE = /^\/(?:(vi)\/)?r\/([^/]+?)(\.md)?\/?$/;
const CACHE_TTL_SECONDS = 60;
const FETCH_TIMEOUT_MS = 3000;

export type BlueprintLookup =
  | { status: "ok"; share: BlueprintShare }
  /** No such public blueprint (or blueprint sharing is not released on the hosted app). */
  | { status: "not_found"; reason: string }
  /** The hosted app could not answer, or answered something this module cannot trust. */
  | { status: "unavailable"; reason: string };

/**
 * A blueprint slug: lower-case letters, digits and single hyphens, 3 to 64 characters. A slug that reads as a
 * Dewee Advocates referral code (twelve characters once hyphens are dropped) is not one: `/r/` answered
 * referral links first, and those keep working.
 */
export function blueprintSlug(raw: string): string | null {
  if (!SLUG.test(raw) || raw.includes("--")) return null;
  return normalizeReferralCode(raw) ? null : raw;
}

/** `/r/<slug>` and `/vi/r/<slug>`, or the Markdown twin of either; null for every other path. */
export function blueprintRoute(pathname: string): { locale: "en" | "vi"; slug: string; twin: boolean } | null {
  const match = ROUTE.exec(pathname);
  if (!match) return null;
  const slug = blueprintSlug(match[2]);
  return slug ? { locale: match[1] === "vi" ? "vi" : "en", slug, twin: Boolean(match[3]) } : null;
}

interface BlueprintEnv {
  DEWEE_BLUEPRINTS_ORIGIN?: string;
  CDN_URL?: string;
  KV?: KVNamespace;
}

export const blueprintsOrigin = (env: Pick<BlueprintEnv, "DEWEE_BLUEPRINTS_ORIGIN">) => (env.DEWEE_BLUEPRINTS_ORIGIN ?? "").trim().replace(/\/+$/, "");

/** Hosts a share may name for its social card: the hosted app and the site's CDN. */
function imageHosts(origin: string, env: BlueprintEnv): string[] {
  const hosts = [origin, env.CDN_URL ?? ""].flatMap((value) => {
    try {
      return [new URL(value).host];
    } catch {
      return [];
    }
  });
  return [...new Set(hosts)];
}

/** Reads one share. Never throws: a page render cannot break because the hosted app is slow or down. */
export async function loadBlueprintShare(env: BlueprintEnv, slug: string, fetchImpl: typeof fetch = fetch): Promise<BlueprintLookup> {
  const origin = blueprintsOrigin(env);
  if (!origin) return { status: "not_found", reason: "no_origin_configured" };
  if (!blueprintSlug(slug)) return { status: "not_found", reason: "invalid_slug" };
  const trust = { slug, appOrigin: origin, imageHosts: imageHosts(origin, env) };
  const cacheKey = `blueprints:share:v${BLUEPRINT_SHARE_VERSION}:${slug}`;

  const cached = await env.KV?.get(cacheKey, "json").catch(() => null);
  const fromCache = parseBlueprintShare(cached, trust);
  if (fromCache) return { status: "ok", share: fromCache };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetchImpl(`${origin}/api/public/blueprints/${slug}`, {
      signal: controller.signal,
      headers: { accept: "application/json" },
      redirect: "manual",
      // Misses are cached at the edge too, so an unknown slug cannot be used to hammer the hosted app.
      cf: { cacheTtlByStatus: { "200-299": CACHE_TTL_SECONDS, "404": CACHE_TTL_SECONDS } },
    } as RequestInit);
    if (response.status >= 500) return { status: "unavailable", reason: `http_${response.status}` };
    if (!response.ok) return { status: "not_found", reason: `http_${response.status}` };
    if (!(response.headers.get("content-type") ?? "").includes("json")) return { status: "not_found", reason: "not_json" };
    // The document is cached as the hosted app sent it and re-validated by the same parser on the way out.
    const body: unknown = await response.json();
    const share = parseBlueprintShare(body, trust);
    if (!share) return { status: "unavailable", reason: "unrecognized_document" };
    await env.KV?.put(cacheKey, JSON.stringify(body), { expirationTtl: CACHE_TTL_SECONDS }).catch(() => undefined);
    return { status: "ok", share };
  } catch (error) {
    return { status: "unavailable", reason: error instanceof Error ? error.name : "fetch_failed" };
  } finally {
    clearTimeout(timer);
  }
}
