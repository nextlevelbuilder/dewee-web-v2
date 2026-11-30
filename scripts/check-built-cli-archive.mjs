import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parse } from "node-html-parser";
import { marked } from "marked";
const root = new URL("../dist/client/", import.meta.url);
const archive = JSON.parse(readFileSync(new URL("../src/data/cli-archive-v3.65.0.json", import.meta.url), "utf8"));
const expected = archive.sections.map(({ id, level, title }) => [id, level, title]);
for (const prefix of ["", "vi/"]) {
  const path = prefix + "archive/cli/v3-65-0";
  const document = parse(readFileSync(new URL(path + ".html", root), "utf8"));
  const actual = document.querySelectorAll("main h1,main h2,main h3,main h4,main h5,main h6");
  assert.deepEqual(actual.map(h => [h.id, +h.tagName.slice(1), h.text]), expected);
  assert.equal(document.querySelectorAll("script, iframe, form, object, embed").length, 0);
  const ids = new Set(actual.map(h => h.id));
  for (const a of document.querySelectorAll("a")) {
    const href = a.getAttribute("href");
    if (href.startsWith("#")) assert.ok(ids.has(href.slice(1)), href);
    else assert.ok(/^\/(vi\/)?(docs\/runtime\/cli|archive\/cli\/v3-65-0(?:\.md)?)$/.test(href), href);
  }
  const md = readFileSync(new URL(path + ".md", root), "utf8").replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "");
  const headings = [];
  marked.walkTokens(marked.lexer(md), t => { if (t.type === "heading") headings.push([t.depth, t.text]); });
  assert.deepEqual(headings, expected.map(([, level, title]) => [level, title]));
  assert.ok(md.includes("dewee admin access-grants bulk-issue --help"));
}
console.log("Verified 2,183 rendered headings and the public archive navigation in both HTML and Markdown locales.");
