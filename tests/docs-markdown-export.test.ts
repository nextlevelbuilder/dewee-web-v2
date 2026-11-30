import { describe, expect, it } from "vitest";
import { markdownForExport } from "~/lib/doc-markdown-export";

describe("Markdown for the public docs corpus", () => {
  const body = [
    "[Setup](/docs/start?q=1#install) and [plans](/pricing).",
    "[Root](/), [already localized](/vi/docs/start) and [section](#install).",
    "[Nested *label*](</docs/setup(1)> \"guide\") and [reference][setup].",
    "",
    "[setup]: /docs/setup \"guide\"",
    "",
    "[Spec](/api-docs/openapi.json?version=1), [external](https://example.org/docs/a) and [CDN](//cdn.example.org/a).",
    "![Illustration](/assets/diagram) and `[example](/docs/start)`.",
    "",
    "```md",
    "[Setup](/docs/start?q=1#install)",
    "```",
    "",
    "~~~md",
    "[setup]: /docs/setup",
    "~~~",
  ].join("\n");

  it("localizes page destinations without rewriting code, asset URLs or remote links", () => {
    const expected = body
      .replace("[Setup](/docs/start?", "[Setup](/vi/docs/start?")
      .replace("[plans](/pricing)", "[plans](/vi/pricing)")
      .replace("[Root](/)", "[Root](/vi)")
      .replace("](</docs/setup(1)>", "](</vi/docs/setup(1)>")
      .replace("[setup]: /docs/setup", "[setup]: /vi/docs/setup");

    expect(markdownForExport(body, "vi")).toBe(expected);
  });

  it.each(["en", "vi"] as const)("exports screenshot paragraphs and preserves fenced examples in %s", (locale) => {
    const marker = '::shot{id="agents"}';
    const fence = ["~~~md", marker, "~~~"].join("\n");
    const rendered = markdownForExport([marker, "", fence].join("\n"), locale);
    expect(rendered).toMatch(/^!\[/);
    expect(rendered.endsWith(fence)).toBe(true);
  });

  it("preserves English destinations", () => {
    expect(markdownForExport(body, "en")).toBe(body);
  });
});
