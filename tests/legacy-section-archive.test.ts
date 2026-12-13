import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import published from "../src/data/legacy-section-headings-v3.65.0.json";
import { archivedSections } from "../src/lib/legacy-section-archive";
import { LEGACY_DOC_PAGES } from "../src/lib/legacy-docs-map";

describe("released section bookmarks", () => {
  it("retains the published non-CLI titles and heading IDs in the mapped routes", () => {
    const pages = Object.entries(published);
    expect(pages).toHaveLength(47);
    expect(pages.flatMap(([, page]) => Object.entries(page.headings))).toHaveLength(196);
    expect(pages.every(([path]) => path !== "/products/cli" && LEGACY_DOC_PAGES.some(route => route.from === path))).toBe(true);
    expect(createHash("sha256").update(JSON.stringify(published)).digest("hex")).toBe("a42606267eb5dcc7ddb1f81e4e0c30aecdfa31dd463b32c7d1007f0ed7c42e9e");
  });

  it("offers each original section when a merged page has several matches", () => {
    const options = archivedSections("/docs/concepts/memory-and-knowledge").get("try-it-on-staging");
    expect(options?.map(option => option.href)).toEqual([
      "https://6a40eb67.dewee-docs.pages.dev/capabilities/memory/#try-it-on-staging",
      "https://6a40eb67.dewee-docs.pages.dev/capabilities/vault/#try-it-on-staging",
    ]);
    expect(new Set(options?.map(option => option.page)).size).toBe(2);
  });

  it("names the page and its section, and a section that is the page's own title only once", () => {
    const gallery = archivedSections("/use-cases");
    expect(gallery.get("customer-control-plane-ccp")?.[0].label).toBe("Screenshots & Visual Gallery · Customer Control Plane (CCP)");
    expect(gallery.get("screenshots--visual-gallery")?.[0].label).toBe("Screenshots & Visual Gallery");
    expect(gallery.get("real-world-use-cases")?.[0].label).toBe("Real-World Use Cases");
    // The use-cases page carries this bookmark itself, so it asks for no notice.
    expect(archivedSections("/use-cases", ["real-world-use-cases"]).has("real-world-use-cases")).toBe(false);
    for (const links of [...gallery.values()]) for (const link of links) expect(link.label).not.toMatch(/^(.+) · $/);
  });

  it("prefers the current article or the displayed release on either locale", () => {
    expect(archivedSections("/docs/api/event-triggers", ["security"]).has("security")).toBe(false);
    expect(archivedSections("/changelog").get("v3.33.0")?.[0].heading).toBe("v3.33.0 — September 24, 2026");
    expect(archivedSections("/changelog", ["v3.33.0"]).size).toBe(0);
    expect(archivedSections("/no-such-page").size).toBe(0);
  });
});
