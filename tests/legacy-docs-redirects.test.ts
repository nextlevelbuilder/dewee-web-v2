/**
 * docs.dewee.sh → dewee.sh/docs: every legacy route has a reviewed target that exists on the site in
 * both languages, `.md` twins and machine assets keep their format, writes are never redirected, and
 * the site content no longer links to the retired host.
 */
import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { LEGACY_DOC_ASSETS, LEGACY_DOC_PAGES, resolveLegacyDocsPath } from "~/lib/legacy-docs-map";
import { isLegacyDocsHost, legacyDocsRedirect } from "~/lib/server/legacy-docs-redirect";

const ROOT = resolve(__dirname, "..");
const DOCS = join(ROOT, "src/content/docs");
const PAGES = join(ROOT, "src/pages");

/** Site paths served by a route file outside the docs collection (null: served by the API docs worker). */
const NON_DOC_TARGETS: Record<string, string | null> = {
  "/archive/cli/v3-65-0": "[...lang]/archive/cli/v3-65-0.astro",
  "/docs": "[...lang]/docs/index.astro",
  "/use-cases": "[...lang]/use-cases/index.astro",
  "/privacy": "[...lang]/privacy.astro",
  "/changelog": "[...lang]/changelog.astro",
  "/changelog.md": "[...lang]/changelog.astro",
  "/changelog/legacy.json": "../../public/changelog/legacy.json",
  "/docs/markdown-manifest.json": "../../scripts/postbuild-markdown-and-og.ts",
  "/llms.txt": "llms.txt.ts",
  "/llms-full.txt": "llms-full.txt.ts",
  "/sitemap.xml": "sitemap.xml.ts",
  "/robots.txt": "robots.txt.ts",
  "/api-docs/openapi.json": null,
};

const docTargetExists = (target: string) =>
  ["en", "vi"].every((l) => existsSync(join(DOCS, l, `${target.replace(/^\/docs\//, "")}.md`)));

describe("legacy docs migration map", () => {
  const all = [...LEGACY_DOC_PAGES, ...LEGACY_DOC_ASSETS];

  it("lists each legacy route once", () => {
    const froms = all.map((r) => r.from);
    expect(new Set(froms).size).toBe(froms.length);
  });

  it.each(all.map((r) => [r.from, r.to] as const))("%s → %s exists on the site", (_from, to) => {
    if (to.startsWith("/docs/") && !(to in NON_DOC_TARGETS)) {
      expect(docTargetExists(to), `${to} must exist in EN and VI`).toBe(true);
      return;
    }
    expect(Object.keys(NON_DOC_TARGETS)).toContain(to);
    const file = NON_DOC_TARGETS[to];
    if (file) expect(existsSync(join(PAGES, file)), `${file} serves ${to}`).toBe(true);
  });
});

describe("resolveLegacyDocsPath", () => {
  it("maps pages with or without a trailing slash", () => {
    expect(resolveLegacyDocsPath("/start/install/")).toMatchObject({ kind: "redirect", location: "/docs/get-started/self-install" });
    expect(resolveLegacyDocsPath("/start/install")).toMatchObject({ location: "/docs/get-started/self-install" });
    expect(resolveLegacyDocsPath("/")).toMatchObject({ location: "/docs" });
    expect(resolveLegacyDocsPath("/resources/")).toMatchObject({ location: "/docs" });
  });

  it("maps Markdown twins to Markdown twins", () => {
    expect(resolveLegacyDocsPath("/start/install.md")).toMatchObject({ location: "/docs/get-started/self-install.md" });
    expect(resolveLegacyDocsPath("/index.md")).toMatchObject({ location: "/docs.md" });
  });

  it.each(["/index", "/index/", "/index.html"])("preserves the published Pages directory alias %s", (suffix) => {
    for (const route of LEGACY_DOC_PAGES) {
      const path = route.from.replace(/\/$/, "") + suffix;
      expect(resolveLegacyDocsPath(path)).toMatchObject({ kind: "redirect", location: route.to });
    }
    expect(resolveLegacyDocsPath("/no-such-topic" + suffix)).toEqual({ kind: "not-found" });
    expect(resolveLegacyDocsPath("/start/install/index.html/")).toEqual({ kind: "not-found" });
  });

  it("keeps machine-readable formats", () => {
    expect(resolveLegacyDocsPath("/llms.txt")).toMatchObject({ location: "/llms.txt" });
    expect(resolveLegacyDocsPath("/llms-full.txt")).toMatchObject({ location: "/llms-full.txt" });
    expect(resolveLegacyDocsPath("/sitemap-index.xml")).toMatchObject({ location: "/sitemap.xml" });
    expect(resolveLegacyDocsPath("/openapi/dewee.openapi.3.1.json")).toMatchObject({ location: "/api-docs/openapi.json" });
    expect(resolveLegacyDocsPath("/changelog.md")).toMatchObject({ location: "/changelog.md" });
  });

  it("keeps the legacy JSON assets machine-readable", () => {
    expect(resolveLegacyDocsPath("/changelog.json")).toMatchObject({ location: "/changelog/legacy.json" });
    expect(resolveLegacyDocsPath("/manifest.json")).toMatchObject({ location: "/docs/markdown-manifest.json" });
    const archive = JSON.parse(readFileSync(join(ROOT, "public/changelog/legacy.json"), "utf8"));
    expect(archive.entries).toContainEqual(expect.objectContaining({
      version: "3.33.0", date: "2026-09-24", highlights: expect.any(Array), fixes: expect.any(Array), breaking: [],
    }));
  });

  it("retires the search index", () => {
    expect(resolveLegacyDocsPath("/pagefind/pagefind.js")).toEqual({ kind: "gone" });
  });
});

describe("legacyDocsRedirect", () => {
  const req = (path: string, method = "GET") => new Request(`https://docs.dewee.sh${path}`, { method });

  it.each(["/missing.json", "/missing.js", "/missing.md", "/missing/page", "/manifest.json.md"])("returns 404 for %s", (path) => {
    const response = legacyDocsRedirect(req(path), "https://dewee.sh");
    expect(response.status).toBe(404);
    expect(response.headers.has("location")).toBe(false);
  });

  it("answers only the legacy host", () => {
    expect(isLegacyDocsHost("docs.dewee.sh")).toBe(true);
    expect(isLegacyDocsHost("dewee.sh")).toBe(false);
    expect(isLegacyDocsHost("staging.dewee.sh")).toBe(false);
  });

  it("redirects permanently to the canonical origin and keeps the query", () => {
    const res = legacyDocsRedirect(req("/products/cli/?format=md"), "https://dewee.sh", "permanent");
    expect(res.status).toBe(301);
    expect(res.headers.get("location")).toBe("https://dewee.sh/archive/cli/v3-65-0?format=md");
  });

  it("redirects HEAD and refuses writes instead of redirecting them", () => {
    expect(legacyDocsRedirect(req("/", "HEAD"), "https://dewee.sh", "permanent").status).toBe(301);
    const post = legacyDocsRedirect(req("/api/rest/", "POST"), "https://dewee.sh");
    expect(post.status).toBe(405);
    expect(post.headers.get("allow")).toBe("GET, HEAD");
    expect(post.headers.get("location")).toBeNull();
  });

  it("answers retired assets with 410", () => {
    expect(legacyDocsRedirect(req("/pagefind/pagefind.js"), "https://dewee.sh").status).toBe(410);
  });
});

describe("site content", () => {
  it("does not link to the retired docs host", () => {
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const p = join(dir, e.name);
        if (e.isDirectory()) walk(p);
        else if (/\.(md|ts|astro)$/.test(e.name) && readFileSync(p, "utf8").includes("docs.dewee.sh")) offenders.push(p.slice(ROOT.length + 1));
      }
    };
    walk(join(ROOT, "src/content"));
    walk(join(ROOT, "src/components"));
    expect(offenders).toEqual([]);
  });
});
