/// <reference types="node" />
/**
 * Small docs health report: EN/VI topic parity, pages with a stale or missing `updated` date, and
 * the legacy docs.dewee.sh routes whose unique content is still waiting to be migrated.
 *
 *   pnpm docs:health            # report only, exit 0
 *   pnpm docs:health --strict   # exit 1 when EN and VI topics differ
 *
 * Read-only and offline; the hard gates (mirrored topics, schema, redirect targets) already run in
 * `pnpm build` and `pnpm test`.
 */
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { LEGACY_DOC_PAGES } from "../src/lib/legacy-docs-map.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DOCS = join(ROOT, "src/content/docs");
const STALE_DAYS = 120;

function topics(locale: string): Map<string, string> {
  const out = new Map<string, string>();
  const walk = (dir: string) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith(".md")) out.set(relative(join(DOCS, locale), p).replace(/\.md$/, ""), readFileSync(p, "utf8"));
    }
  };
  walk(join(DOCS, locale));
  return out;
}

const en = topics("en");
const vi = topics("vi");
const missingVi = [...en.keys()].filter((s) => !vi.has(s));
const missingEn = [...vi.keys()].filter((s) => !en.has(s));

const now = Date.now();
const stale: string[] = [];
for (const [slug, body] of en) {
  const updated = /^updated:\s*["']?(\d{4}-\d{2}-\d{2})/m.exec(body)?.[1];
  const age = updated ? Math.floor((now - Date.parse(updated)) / 86_400_000) : null;
  if (age === null || age > STALE_DAYS) stale.push(`${slug} (${updated ?? "no updated date"})`);
}

const pending = LEGACY_DOC_PAGES.filter((r) => r.disposition === "migrate");

const lines = [
  "# Docs health",
  "",
  `Topics: ${en.size} EN, ${vi.size} VI.`,
  missingVi.length || missingEn.length
    ? `Not mirrored: ${[...missingVi.map((s) => `vi/${s}`), ...missingEn.map((s) => `en/${s}`)].join(", ")}`
    : "EN/VI parity: OK.",
  "",
  `Not updated in ${STALE_DAYS} days (or undated): ${stale.length}`,
  ...stale.map((s) => `- ${s}`),
  "",
  `Legacy docs.dewee.sh pages with content still to migrate: ${pending.length} of ${LEGACY_DOC_PAGES.length}`,
  ...pending.map((r) => `- ${r.from} → interim ${r.to}`),
];
console.log(lines.join("\n"));

process.exitCode = process.argv.includes("--strict") && (missingVi.length || missingEn.length) ? 1 : 0;
