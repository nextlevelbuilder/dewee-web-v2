/**
 * Guards the mobile blog-post overflow fix: the post grid must be able to shrink its column,
 * and code blocks must scroll inside that column instead of widening the page.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const postPage = readFileSync("src/pages/[...lang]/blog/[slug].astro", "utf8");
const globalCss = readFileSync("src/styles/global.css", "utf8");
const widgetCss = readFileSync("src/styles/post-widgets.css", "utf8");

describe("blog post mobile overflow", () => {
  it("constrains the post grid column and allows its children to shrink", () => {
    expect(postPage).toMatch(/\.post__wrap\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/s);
    expect(postPage).toMatch(/\.post__wrap\s*>\s*\*\s*\{[^}]*min-inline-size:\s*0/s);
  });

  it("keeps code blocks inside the column with horizontal scrolling", () => {
    expect(globalCss).toMatch(/\.prose pre\s*\{[^}]*overflow-x:\s*auto[^}]*max-inline-size:\s*100%/s);
    expect(widgetCss).toMatch(/\.post-body \.pw-code__pre\s*\{[^}]*overflow-x:\s*auto[^}]*max-inline-size:\s*100%/s);
  });
});
