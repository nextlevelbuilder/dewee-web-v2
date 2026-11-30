import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import archive from "../src/data/cli-archive-v3.65.0.json";
import { resolveLegacyDocsPath } from "../src/lib/legacy-docs-map";

describe("released CLI archive", () => {
  it("matches the ordered headings from the immutable public deployment", () => {
    const headings = archive.sections.map(s => [s.level, s.id, s.title]);
    expect(headings).toHaveLength(2183);
    expect(new Set(archive.sections.map(s => s.id)).size).toBe(2183);
    expect(createHash("sha256").update(JSON.stringify(headings)).digest("hex"))
      .toBe("36e7dfde854f95f2745f319ce88f99950b76b3c0e3add07dd82c1952914cfa86");
  });
  it("provides syntax for each command, typed flags and local help for the owning command", () => {
    let command = "";
    let total = 0;
    for (const section of archive.sections) {
      if (section.usage) {
        command = section.title;
        total++;
        expect(section.usage.startsWith(command)).toBe(true);
        expect(section.summary).toBeTruthy();
      } else if (section.title === "Examples") {
        expect(section.help).toBe(command + " --help");
      } else if (section.title.includes("Flags")) {
        expect(section.flags?.length).toBeGreaterThan(0);
        for (const flag of section.flags!) expect(flag).toHaveLength(2);
      }
    }
    expect(total).toBe(989);
  });
  it("preserves HTML and Markdown destinations separately", () => {
    for (const path of ["/products/cli", "/products/cli/"]) {
      expect(resolveLegacyDocsPath(path)).toMatchObject({ location: "/archive/cli/v3-65-0" });
    }
    expect(resolveLegacyDocsPath("/products/cli.md")).toMatchObject({ location: "/archive/cli/v3-65-0.md" });
  });
});
