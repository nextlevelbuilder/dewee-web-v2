/**
 * A shared Dewee Blueprint, read from the hosted app's `GET /api/public/blueprints/<slug>` for the remix
 * page at `/r/<slug>`.
 *
 * The website keeps no blueprint store. It asks the hosted app for the public share document, checks every
 * field it is about to render (blueprint-share-parse.ts) and fails closed: no origin configured, a 404, a redirect
 * or a body that is not JSON (what a gateway without blueprint sharing answers) is `not_found`, and the page then
 * behaves exactly as `/r/<anything>` did before blueprints existed. A timeout, a 5xx, a 429 or any other refusal,
 * or a document this module does not recognise is `unavailable`, so a real link is never reported as a broken one.
 * Every page render shares the Worker's caller budget on the hosted app, so a rate-limited read must not say a
 * published blueprint is missing.
 */
import { normalizeReferralCode } from "./referral-link-redirect";
import { BLUEPRINT_SHARE_VERSION, parseBlueprintShare, type BlueprintShare } from "./blueprint-share-parse";

const SLUG = /^[a-z0-9](?:[a-z0-9-]{1,62}[a-z0-9])$/;
const ROUTE = /^\/(?:(vi)\/)?r\/([^/]+?)(\.md)?\/?$/;
const CACHE_TTL_SECONDS = 60;
const FETCH_TIMEOUT_MS = 3000;
/** The longest `retry-after` passed on, so a hostile or broken header cannot park the page for hours. */
const MAX_RETRY_AFTER_SECONDS = 300;

/** A `retry-after` header as whole seconds: delta-seconds or an HTTP date, bounded; undefined when unusable. */
export function retryAfterSeconds(value: string | null, now: number = Date.now()): number | undefined {
  const raw = (value ?? "").trim();
  if (!raw) return undefined;
  let seconds: number;
  if (/^\d+$/.test(raw)) seconds = Number(raw);
  else {
    // Every HTTP date form starts with the weekday; Date.parse would also accept "-5" or "1.5" as years.
    if (!/^[A-Za-z]{3}/.test(raw)) return undefined;
    const at = Date.parse(raw);
    if (Number.isNaN(at)) return undefined;
    seconds = Math.ceil((at - now) / 1000);
  }
  if (!Number.isFinite(seconds)) return undefined;
  return Math.min(Math.max(seconds, 1), MAX_RETRY_AFTER_SECONDS);
}

export type BlueprintLookup =
  | { status: "ok"; share: BlueprintShare }
  /** No such public blueprint (or blueprint sharing is not released on the hosted app). */
  | { status: "not_found"; reason: string }
  /**
   * The hosted app could not answer, refused for now (429), or answered something this module cannot trust.
   * `retryAfterSeconds` carries the hosted app's `retry-after` when it sent a usable one.
   */
  | { status: "unavailable"; reason: string; retryAfterSeconds?: number };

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
      // A refusal or failure is never cached, whatever cache headers the hosted app sends with it.
      cf: { cacheTtlByStatus: { "200-299": CACHE_TTL_SECONDS, "404": CACHE_TTL_SECONDS, "429": -1, "500-599": -1 } },
    } as RequestInit);
    // Only "no such blueprint" (404) and a redirect (a gateway without the route sends people to sign in) mean
    // missing. A 429, any other refusal and a 5xx are the hosted app being unable to answer right now.
    if (response.status === 404 || (response.status >= 300 && response.status < 400)) {
      return { status: "not_found", reason: `http_${response.status}` };
    }
    if (!response.ok) {
      const retryAfter = retryAfterSeconds(response.headers.get("retry-after"));
      return { status: "unavailable", reason: `http_${response.status}`, ...(retryAfter ? { retryAfterSeconds: retryAfter } : {}) };
    }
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
