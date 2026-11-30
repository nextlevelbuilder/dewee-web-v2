import { existsSync, readFileSync } from "node:fs";
import GithubSlugger from "github-slugger";
import { marked } from "marked";
import { parse } from "node-html-parser";
import { resolveLegacyDocsPath } from "../src/lib/legacy-docs-map.ts";
import { taggedRuntime } from "./lib/tagged-runtime.ts";

const [checkout, mode, ...extra] = process.argv.slice(2);
if (!checkout || checkout.startsWith("-") || (mode && mode !== "--inventory") || extra.length) {
  throw new Error("Usage after pnpm build: pnpm docs:legacy <runtime-checkout> [--inventory]");
}
const { git, read, tag, commit } = taggedRuntime(checkout);
const directory = "apps/dewee-docs/src/content/docs/";
const files = git("ls-tree", "-r", "--name-only", commit, "--", directory).trim().split(/\r?\n/).filter(file => /\.mdx?$/.test(file));
if (!files.length) throw new Error("Missing tagged Starlight pages");
const pages = new Set<string>();
const fragments = new Map<string, boolean>();
const legacyHeadings = new Set<string>();
for (const file of files) {
  const path = "/" + file.slice(directory.length).replace(/(?:^|\/)index\.mdx?$/, "").replace(/\.mdx?$/, "");
  pages.add(path);
  const source = read(file).replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "");
  // Tagged Starlight pages use Markdown headings with plain text and inline code.
  // The lexer excludes fenced examples; the slugger numbers duplicate headings per page.
  const slugs = new GithubSlugger();
  marked.walkTokens(marked.lexer(source), token => {
    if (token.type === "heading") {
      if (!token.tokens) throw new Error("Missing heading tokens in " + file);
      const title = token.tokens.map(part => {
        if (part.type !== "text" && part.type !== "codespan") throw new Error("Review new heading markup in " + file);
        return part.text;
      }).join("");
      legacyHeadings.add(path + "#" + slugs.slug(title));
    }
  });
  for (const match of source.matchAll(/(?:\]\(<?|\bhref=["'])([^\s)>"']*#[^\s)>"']+)/g)) {
    const url = new URL(match[1], "https://docs.dewee.sh" + path + "/");
    if (url.origin !== "https://docs.dewee.sh" || !url.hash) continue;
    const ref = url.pathname.replace(/\/$/, "") + url.hash;
    fragments.set(ref, fragments.get(ref) || !match[1].startsWith("#"));
  }
}
// Astro also served human pages outside the Starlight collection.
const standalone = git("ls-tree", "-r", "--name-only", commit, "--", "apps/dewee-docs/src/pages").trim().split(/\r?\n/);
for (const file of standalone.filter(f => f.endsWith(".astro"))) {
  pages.add("/" + file.replace("apps/dewee-docs/src/pages/", "").replace(/(?:^|\/)index\.astro$/, "").replace(/\.astro$/, ""));
}
// The standalone changelog assigns IDs from customer release versions.
const releasesDir = "apps/dewee-docs/src/content/changelog";
for (const file of git("ls-tree", "-r", "--name-only", commit, "--", releasesDir).trim().split(/\r?\n/).filter(Boolean)) {
  const source = read(file);
  if (!/^audience: ["']?customer["']?\s*$/m.test(source)) continue;
  const version = /^version: ["']?([0-9A-Za-z.-]+)["']?\s*$/m.exec(source)?.[1];
  if (!version) throw new Error("Review changelog version in " + file);
  legacyHeadings.add("/changelog#v" + version);
}
for (const path of pages) if (resolveLegacyDocsPath(path).kind === "not-found") throw new Error("Unmapped released page: " + path);

const cache = new Map<string, string[]>();
const inventory = [];
const headings = [];
let crossPage = 0;
for (const ref of [...new Set([...legacyHeadings, ...fragments.keys()])].sort()) {
  const cross = fragments.get(ref) === true;
  const [path, id] = ref.split("#");
  const route = resolveLegacyDocsPath(path || "/");
  if (route.kind !== "redirect") throw new Error("Unmapped released link: " + ref);
  const languages = [];
  const dynamicTargets = [];
  for (const prefix of ["", "/vi"]) {
    const target = prefix + route.location;
    if (!cache.has(target)) {
      const file = new URL("../dist/client" + target + ".html", import.meta.url);
      if (route.location === "/changelog" && !existsSync(file)) {
        dynamicTargets.push(target);
        continue;
      }
      const root = parse(readFileSync(file, "utf8"));
      cache.set(target, root.querySelectorAll("[id]").filter(el => el.text.trim()).map(el => el.getAttribute("id")!));
    }
    const count = cache.get(target)!.filter(value => value === id).length;
    const restored = cross || (fragments.has(ref) && path === "/products/cli") || ref === "/capabilities/devbox#availability" || ref === "/api/event-triggers#security";
    if (restored && count !== 1) throw new Error("Expected one rendered target for " + ref + " at " + target + ", got " + count);
    if (count === 1) languages.push(prefix ? "vi" : "en");
  }
  if (cross) crossPage++;
  const result = { ref, target: route.location, languages, ...(dynamicTargets.length ? { dynamicTargets } : {}) };
  if (legacyHeadings.has(ref)) headings.push(result);
  if (fragments.has(ref)) inventory.push({ ...result, crossPage: cross });
}
if (mode === "--inventory") console.log(JSON.stringify({ tag, commit, pages: [...pages].sort(), headings, incoming: inventory }, null, 2));
else console.log("Verified " + pages.size + " legacy pages and " + crossPage + " cross-page fragment targets in EN/VI for " + tag + ". Inventoried " + headings.length + " source heading IDs and " + inventory.length + " distinct linked fragments in total. Use --inventory for individual results.");
