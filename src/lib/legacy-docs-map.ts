/**
 * Every public URL the retired Starlight docs app (docs.dewee.sh, source in the dewee repo under
 * apps/dewee-docs) served, and where it lives now. dewee.sh/docs is the only canonical public
 * documentation; docs.dewee.sh is kept only as redirect infrastructure.
 *
 * Disposition:
 *  - `redirect`  the topic is covered by the canonical page.
 *  - `migrate`   the legacy page holds unique content not yet on the site; the redirect points at the
 *                closest canonical page until the content is migrated (see docs/legacy-docs-migration.md).
 *  - `generated` the page was generated from the runtime (CLI reference); it is regenerated from a
 *                verified release, never hand-copied.
 *  - `retire`    no public consumer; answered with 410 Gone.
 *
 * Pure data and logic: used by the worker and by the drift tests.
 */

export type LegacyDisposition = "redirect" | "migrate" | "generated" | "retire";

export interface LegacyDocRoute {
  /** Legacy path without trailing slash, e.g. `/start/install`; `/` for the home page. */
  from: string;
  /** Canonical site path (EN), e.g. `/docs/get-started/self-install`. Empty for `retire`. */
  to: string;
  disposition: LegacyDisposition;
}

const page = (from: string, to: string, disposition: LegacyDisposition = "redirect"): LegacyDocRoute => ({
  from,
  to,
  disposition,
});

/** Human-readable pages (each also had a `.md` twin at `<path>.md`). */
export const LEGACY_DOC_PAGES: readonly LegacyDocRoute[] = [
  page("/", "/docs"),
  page("/start/what-is-dewee", "/docs/get-started/what-is-dewee"),
  page("/start/how-it-works", "/docs/get-started/how-it-works"),
  page("/start/install", "/docs/get-started/self-install"),
  page("/start/quickstart", "/docs/get-started/quickstart"),
  page("/start/environments", "/docs/get-started/deployment-options"),
  page("/products/ccp", "/docs/console/overview"),
  page("/products/rgd", "/docs/console/overview", "migrate"),
  page("/products/cli", "/docs/runtime/cli", "generated"),
  page("/products/cli-credentials", "/docs/runtime/cli", "migrate"),
  page("/products/router", "/docs/concepts/providers-and-routing", "migrate"),
  page("/products/advocates", "/docs", "migrate"),
  page("/api/rest", "/docs/api/overview"),
  page("/api/ws", "/docs/api/overview", "migrate"),
  page("/api/mcp", "/docs/api/workspace-mcp"),
  page("/api/webhooks", "/docs/api/webhooks-and-mcp"),
  page("/api/event-triggers", "/docs/api/webhooks-and-mcp", "migrate"),
  page("/integrations/website-chat", "/docs/integrations/website-chat"),
  page("/capabilities/atlas-cloud", "/docs/integrations/llm-providers", "migrate"),
  page("/capabilities/channels", "/docs/integrations/channels"),
  page("/capabilities/cron", "/docs/concepts/schedules-and-heartbeat"),
  page("/capabilities/decision-policies", "/docs/concepts/decision-layer", "migrate"),
  page("/capabilities/devbox", "/docs/concepts/tools-and-permissions", "migrate"),
  page("/capabilities/hooks", "/docs/concepts/hooks"),
  page("/capabilities/knowledge-graph", "/docs/concepts/memory-and-knowledge"),
  page("/capabilities/memory", "/docs/concepts/memory-and-knowledge"),
  page("/capabilities/oauth-pools", "/docs/integrations/llm-providers"),
  page("/capabilities/packages", "/docs/concepts/skills", "migrate"),
  page("/capabilities/resource-archives", "/docs/console/settings-and-backup", "migrate"),
  page("/capabilities/sandboxing", "/docs/concepts/tools-and-permissions", "migrate"),
  page("/capabilities/skills", "/docs/concepts/skills"),
  page("/capabilities/team-rooms", "/docs/concepts/agent-teams"),
  page("/capabilities/teams", "/docs/concepts/agent-teams"),
  page("/capabilities/tracing", "/docs/concepts/tracing"),
  page("/capabilities/tts-media", "/docs/integrations/channels"),
  page("/capabilities/vault", "/docs/concepts/memory-and-knowledge", "migrate"),
  page("/guides/diagrams", "/docs/get-started/how-it-works"),
  page("/guides/gallery", "/use-cases"),
  page("/guides/tutorials", "/docs/get-started/quickstart", "migrate"),
  page("/guides/use-cases", "/use-cases"),
  page("/ops/best-practices", "/docs/security/overview"),
  page("/ops/billing", "/docs/console/support-and-billing", "migrate"),
  page("/ops/migration", "/docs/runtime/install-and-run"),
  page("/ops/security", "/docs/security/overview", "migrate"),
  page("/ops/troubleshooting", "/docs/resources/faq", "migrate"),
  page("/ops/usage-data-sharing", "/docs/security/usage-data-sharing"),
  page("/resources", "/docs"),
  page("/changelog", "/changelog"),
];

/** Machine-readable artefacts. Their replacements keep the same format unless noted. */
export const LEGACY_DOC_ASSETS: readonly LegacyDocRoute[] = [
  page("/llms.txt", "/llms.txt"),
  page("/llms-full.txt", "/llms-full.txt"),
  page("/sitemap.xml", "/sitemap.xml"),
  page("/sitemap-index.xml", "/sitemap.xml"),
  page("/sitemap-0.xml", "/sitemap.xml"),
  page("/robots.txt", "/robots.txt"),
  page("/changelog.md", "/changelog.md"),
  // The runtime OpenAPI document is published by the API docs worker on dewee.sh/api-docs.
  page("/openapi/dewee.openapi.3.1.json", "/api-docs/openapi.json"),
  page("/changelog.json", "/changelog/legacy.json"),
  page("/manifest.json", "/docs/markdown-manifest.json"),
];

/** Legacy path prefixes with no public consumer (the client-side search index). */
export const LEGACY_RETIRED_PREFIXES: readonly string[] = ["/pagefind/"];

const byPath = new Map([...LEGACY_DOC_PAGES, ...LEGACY_DOC_ASSETS].map((r) => [r.from, r]));

export type LegacyResolution =
  | { kind: "redirect"; location: string; route: LegacyDocRoute }
  | { kind: "not-found" }
  | { kind: "gone" };

/**
 * Where a legacy docs.dewee.sh path now lives. Trailing slashes and `index.md` / `<page>.md` twins are
 * understood. Unmapped links return 404 so missing migrations can be identified.
 * The query string is kept by the caller; fragments never reach the server.
 */
export function resolveLegacyDocsPath(pathname: string): LegacyResolution {
  if (LEGACY_RETIRED_PREFIXES.some((p) => pathname.startsWith(p))) return { kind: "gone" };

  const asset = byPath.get(pathname);
  if (asset && LEGACY_DOC_ASSETS.includes(asset)) return { kind: "redirect", location: asset.to, route: asset };

  let path = pathname;
  let twin = false;
  if (path.endsWith(".md")) {
    twin = true;
    path = path.slice(0, -3);
    if (path === "/index" || path.endsWith("/index")) path = path.slice(0, -"index".length);
  }
  path = path.replace(/\/+$/, "") || "/";

  const route = byPath.get(path);
  if (!route || LEGACY_DOC_ASSETS.includes(route)) return { kind: "not-found" };
  const target = route.to;
  // Canonical pages answer `<page>.md` with their Markdown twin; the docs home is `/docs.md`.
  return { kind: "redirect", location: twin ? `${target}.md` : target, route };
}

/** Hostnames served only as redirects to the canonical docs. */
export const LEGACY_DOCS_HOSTS: readonly string[] = ["docs.dewee.sh"];
