import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cliTopics } from "../scripts/lib/public-cli-topics";
import { FACTS } from "../src/content/facts";

const readPage = (locale: string, slug: string) =>
  readFileSync(new URL(`../src/content/docs/${locale}/runtime/${slug}.md`, import.meta.url), "utf8").replaceAll("\r\n", "\n");

describe("released CLI reference", () => {
  it("publishes the reviewed commands under the same release in both languages", () => {
    const commits = new Set<string>();
    for (const locale of ["en", "vi"] as const) {
      const guide = readPage(locale, "cli");
      for (const topic of cliTopics) {
        const md = readPage(locale, topic.slug);
        expect(md).toContain(`\`v${FACTS.stableRelease.version}\``);
        expect(md).toContain(`updated: ${FACTS.stableRelease.date}\n`);
        const commit = /commit `([0-9a-f]{40})`/.exec(md);
        expect(commit).toBeTruthy();
        commits.add(commit![1]);
        expect([...md.matchAll(/^## dewee (.+)$/gm)].map((match) => match[1])).toEqual(topic.paths);
        expect(md).toContain(topic.example);
        expect(guide).toContain(`(${locale === "vi" ? "/vi" : ""}/docs/runtime/${topic.slug})`);
      }
    }
    expect(commits.size).toBe(1);
  });
});
