/**
 * The public blueprints the hosted app lists (`GET /api/public/blueprints`), as pages for the dynamic sitemap
 * and the llms files. The website never names a blueprint itself: a slug appears in discovery only while the
 * hosted app lists it. Anything it cannot read is an empty list, so the rest of the sitemap still ships.
 */
import { localePath, LOCALES } from "~/i18n/config";
import { blueprintSlug, blueprintsOrigin } from "./blueprint-share";
import { BLUEPRINT_SHARE_VERSION, cleanText } from "./blueprint-share-parse";
import type { DynamicPage } from "./seo/dynamic-pages";
import { sectionOf } from "./seo/page-sections";
import { markdownTwinPath } from "./seo/seo-paths";

const CACHE_KEY = `blueprints:list:v${BLUEPRINT_SHARE_VERSION}`;
const CACHE_TTL_SECONDS = 300;
const FETCH_TIMEOUT_MS = 3000;
const MAX_LISTED = 500;

const isRecord = (value: unknown): value is Record<string, unknown> => Boolean(value) && typeof value === "object" && !Array.isArray(value);

/** Pure: the list document → one page per locale for each valid entry, with en/vi alternates. */
export function pagesFromBlueprintList(value: unknown): DynamicPage[] | null {
  if (!isRecord(value) || value.version !== BLUEPRINT_SHARE_VERSION || !Array.isArray(value.blueprints)) return null;
  const seen = new Set<string>();
  return value.blueprints.filter(isRecord).slice(0, MAX_LISTED).flatMap((entry) => {
    const slug = typeof entry.slug === "string" ? blueprintSlug(entry.slug) : null;
    const title = cleanText(entry.title, 90);
    if (!slug || !title || seen.has(slug)) return [];
    seen.add(slug);
    const route = `/r/${slug}`;
    const lastmod = typeof entry.updated_at === "string" && !Number.isNaN(Date.parse(entry.updated_at)) ? entry.updated_at : undefined;
    const alternates = [
      { hreflang: "en", path: localePath("en", route) },
      { hreflang: "vi", path: localePath("vi", route) },
      { hreflang: "x-default", path: localePath("en", route) },
    ];
    return LOCALES.map((locale): DynamicPage => ({
      path: localePath(locale, route),
      locale,
      title,
      description: cleanText(entry.description, 320),
      section: sectionOf(route),
      lastmod,
      alternates,
      twin: markdownTwinPath(localePath(locale, route)),
    }));
  });
}

interface ListEnv {
  DEWEE_BLUEPRINTS_ORIGIN?: string;
  KV?: KVNamespace;
}

export async function listBlueprintPages(env: ListEnv, fetchImpl: typeof fetch = fetch): Promise<DynamicPage[]> {
  const origin = blueprintsOrigin(env);
  if (!origin) return [];
  const cached = await env.KV?.get(CACHE_KEY, "json").catch(() => null);
  const fromCache = pagesFromBlueprintList(cached);
  if (fromCache) return fromCache;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetchImpl(`${origin}/api/public/blueprints`, { signal: controller.signal, headers: { accept: "application/json" }, redirect: "manual" });
    if (!response.ok || !(response.headers.get("content-type") ?? "").includes("json")) return [];
    const body: unknown = await response.json();
    const pages = pagesFromBlueprintList(body);
    if (!pages) return [];
    await env.KV?.put(CACHE_KEY, JSON.stringify(body), { expirationTtl: CACHE_TTL_SECONDS }).catch(() => undefined);
    return pages;
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}
