import { readFileSync } from "node:fs";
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
for (const file of files) {
  const path = "/" + file.slice(directory.length).replace(/(?:^|\/)index\.mdx?$/, "").replace(/\.mdx?$/, "");
  pages.add(path);
  for (const match of read(file).matchAll(/(?:\]\(<?|\bhref=["'])([^\s)>"']*#[^\s)>"']+)/g)) {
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
for (const path of pages) if (resolveLegacyDocsPath(path).kind === "not-found") throw new Error("Unmapped released page: " + path);

const cache = new Map<string, string[]>();
const inventory = [];
let crossPage = 0;
for (const [ref, cross] of [...fragments.entries()].sort()) {
  const [path, id] = ref.split("#");
  const route = resolveLegacyDocsPath(path || "/");
  if (route.kind !== "redirect") throw new Error("Unmapped released link: " + ref);
  const languages = [];
  for (const prefix of ["", "/vi"]) {
    const target = prefix + route.location;
    if (!cache.has(target)) {
      const file = new URL("../dist/client" + target + ".html", import.meta.url);
      const root = parse(readFileSync(file, "utf8"));
      cache.set(target, root.querySelectorAll("[id]").map(el => el.getAttribute("id")!));
    }
    const count = cache.get(target)!.filter(value => value === id).length;
    const restored = cross || path === "/products/cli" || ref === "/capabilities/devbox#availability";
    if (restored && count !== 1) throw new Error("Expected one rendered target for " + ref + " at " + target + ", got " + count);
    if (count === 1) languages.push(prefix ? "vi" : "en");
  }
  if (cross) crossPage++;
  inventory.push({ ref, target: route.location, crossPage: cross, languages });
}
if (mode === "--inventory") console.log(JSON.stringify({ tag, commit, pages: [...pages].sort(), incoming: inventory }, null, 2));
else console.log("Verified " + pages.size + " legacy pages and " + crossPage + " cross-page fragment targets in EN/VI for " + tag + ". Audited " + inventory.length + " distinct linked fragments in total. Use --inventory for individual results.");
