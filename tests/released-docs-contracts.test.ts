import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FACTS } from "../src/content/facts";
import { resolveLegacyDocsPath } from "../src/lib/legacy-docs-map";

const read = (locale: string, slug: string) => readFileSync(new URL("../src/content/docs/" + locale + "/" + slug + ".md", import.meta.url), "utf8").replaceAll("\r\n", "\n");
const incoming: Record<string, string[]> = {
  "/products/cli": ["dewee-admin-access-grants", "dewee-decisions", "dewee-mcp-connect-config", "dewee-referral", "dewee-rooms", "dewee-router", "dewee-triggers", "dewee-work-requests"],
  "/api/mcp": ["1--4-managing-external-mcp-servers"],
};
describe.each(["en", "vi"])("stable contracts in %s", locale => {
  it("keeps linked command labels on the human CLI guide and the external server link on the MCP destination", () => {
    for (const [path, anchors] of Object.entries(incoming)) {
      const target = resolveLegacyDocsPath(path);
      if (target.kind !== "redirect") throw new Error("Missing redirect for " + path);
      const md = read(locale, path === "/products/cli" ? "runtime/cli" : target.location.replace(/^\/docs\//, ""));
      for (const anchor of anchors) {
        expect(md.split('id="' + anchor + '"')).toHaveLength(2);
        if (path === "/products/cli") {
          const command = anchor.replace(/^dewee-/, "dewee ").replace("mcp-connect-config", "mcp connect-config").replace("admin-access-grants", "admin access-grants");
          expect(md).toContain('<code id="' + anchor + '">' + command + "</code>");
        } else {
          expect(md).toContain('<a id="' + anchor + '" href="' + (locale === "vi" ? "/vi" : "") + '/docs/console/tools-mcp-and-hooks">');
        }
      }
    }
  });
  it("links each reviewed MCP operation to the same tagged source as the CLI reference", () => {
    const md = read(locale, "api/workspace-mcp-reads");
    const cli = read(locale, "runtime/cli-workspace");
    const ref = /commit `[0-9a-f]{40}`/.exec(cli)?.[0];
    expect(ref).toBeTruthy();
    expect(md).toContain(ref);
    expect(md).toContain("`v" + FACTS.stableRelease.version + "`");
    expect(md).toContain("updated: " + FACTS.stableRelease.date);
    expect([...md.matchAll(/^## ([a-z_]+)$/gm)].map(m => m[1])).toEqual([
      "product_info", "providers_type_models", "providers_model_retirements", "router_status", "traces_list", "usage_runs",
    ]);
    expect(md).toContain("`customer.observability.read`");
    expect(md).toContain(locale === "en" ? "requires human approval" : "cần người phê duyệt");
    expect(md).toContain("`cohort`");
    expect(md).toContain("`FEATURE_DISABLED`");
    expect(read(locale, "api/workspace-mcp")).toContain("/docs/api/workspace-mcp-reads)");
  });
});
