/**
 * The reward program pages: SEO limits (REVIEW.md §3), the policy numbers they show (copied from the dewee
 * repo, so a change there has to be made here on purpose) and the split arithmetic.
 *
 * Whether a program is open is deliberately not asserted here: the pages read that from the hosted offer
 * (`src/lib/server/program-offer.ts`), which fails closed, so a constant in this repo can no longer decide it.
 */
import { describe, expect, it } from "vitest";
import { LOCALES } from "~/i18n/config";
import { ADVOCATES_TIERS, BUILDERS_ENROLLMENT, BUILDERS_TIERS, illustrateSplit, PROGRAM_RULES } from "~/content/programs";
import { readFileSync } from "node:fs";
import { faqJsonLd } from "~/lib/json-ld";
import { CONTRIBUTORS, contributorsFaq } from "./contributors";
import { PROGRAMS_SHARED } from "./programs-shared";
import { REFERRAL } from "./referral";

describe("program page meta", () => {
  for (const [name, page] of Object.entries({ referral: REFERRAL, contributors: CONTRIBUTORS })) {
    for (const locale of LOCALES) {
      it(`${name} (${locale}) has a title ≤ 60 and a description of 140–160 characters`, () => {
        const { title, description } = page[locale].meta;
        expect(title.length).toBeLessThanOrEqual(60);
        expect(description.length).toBeGreaterThanOrEqual(140);
        expect(description.length).toBeLessThanOrEqual(160);
      });
    }
  }
});

describe("published policy", () => {
  it("matches the Advocates policy version 1", () => {
    expect(ADVOCATES_TIERS.map((t) => [t.key, t.capPct, t.reach, t.keep, t.enabled])).toEqual([
      ["explorer", 20, 0, 0, true],
      ["advocate", 25, 4, 2, true],
      ["champion", 30, 12, 8, true],
    ]);
    expect(PROGRAM_RULES).toMatchObject({
      advocatesProductCapPct: 30, splitStepPct: 1, defaultBuyerSharePct: 50, attributionDays: 90, qualificationDays: 30,
      tierWindowDays: 90, graceDays: 14, minCashUsd: 50, minCreditsUsd: 1, payoutDays: { first: 1, last: 10 },
    });
  });

  it("matches the Builders progression policy version 1, with the two highest tiers locked", () => {
    expect(BUILDERS_TIERS.map((t) => [t.key, t.capPct, t.reachCustomers, t.reachPoints, t.keepCustomers, t.keepPoints, t.enabled])).toEqual([
      ["builder", 20, 0, 0, 0, 0, true],
      ["craftsman", 30, 4, 25, 2, 18, true],
      ["architect", 40, 12, 50, 8, 35, true],
      ["vanguard", 45, 30, 100, 20, 70, false],
      ["legend", 50, 75, 180, 50, 125, false],
    ]);
    expect(PROGRAM_RULES.builders).toEqual({ floorPoints: 5, floorWindowDays: 30, floorGraceDays: 14, firstWindowDays: 30, maxLeaveDays: 90, licenseCycleMonths: 12 });
  });

  it("shows locked tiers as locked on /contributors and only enabled tiers on /referral", () => {
    for (const locale of LOCALES) {
      const rows = CONTRIBUTORS[locale].tiers.rows;
      const status = PROGRAMS_SHARED[locale].status;
      expect(rows.map((r) => r[0])).toEqual(["Builder", "Craftsman", "Architect", "Vanguard", "Legend"]);
      expect(rows.slice(3).every((r) => r[4] === status.locked)).toBe(true);
      expect(REFERRAL[locale].tiers.rows.map((r) => r[0])).toEqual(["Explorer", "Advocate", "Champion"]);
    }
  });
});

describe("Builders enrollment copy", () => {
  const w = BUILDERS_ENROLLMENT;
  const b = PROGRAM_RULES.builders;
  const guide = (locale: string) => readFileSync(new URL(`../docs/${locale}/resources/dewee-builders.md`, import.meta.url), "utf8");
  const strings = (value: unknown): string[] =>
    typeof value === "string" ? [value] : value && typeof value === "object" ? Object.values(value).flatMap(strings) : [];
  // A question ("Do I need a CV?") asserts nothing, so only statements are checked.
  const statements = (texts: string[]) => texts.flatMap((text) => text.split(/(?<=[.?;:])\s+|\n+/)).filter((s) => !s.trim().endsWith("?"));

  // Enrollment is consent-only: a trial, screening or CV may appear only where the copy says there is none.
  const RETIRED = /\b(trial|screening|CV)\b|task thử|bài thử|sàng lọc/i;
  const NEGATED = /\bno\b[^.]*\b(trial|screening|CV)\b|\bkhông\b[^.]*(CV|task thử|bài thử|sàng lọc)|(CV|task thử|bài thử|sàng lọc)[^.]*\bkhông\b/i;
  // The weekly rule runs in shadow only; nothing may say it is already enforced.
  const WEEKLY_ENFORCED = /weekly[^.]*\b(is enforced|is in force|applies now|now applies)\b|hằng tuần[^.]*(đang áp dụng|đã áp dụng|đã được áp dụng)/i;

  for (const locale of LOCALES) {
    const page = CONTRIBUTORS[locale];
    const sources = { page: strings(page), guide: [guide(locale)] };

    for (const [name, texts] of Object.entries(sources)) {
      it(`never describes a trial, screening or CV as a step (${locale} ${name})`, () => {
        expect(statements(texts).filter((s) => RETIRED.test(s) && !NEGATED.test(s))).toEqual([]);
      });

      it(`never says the weekly rule is enforced (${locale} ${name})`, () => {
        expect(statements(texts).filter((s) => WEEKLY_ENFORCED.test(s))).toEqual([]);
      });

      it(`states the points floor in force and the weekly rule as a v2 preview (${locale} ${name})`, () => {
        const text = texts.join(" ");
        expect(text).toContain(locale === "en" ? `${b.floorPoints} accepted points every ${b.floorWindowDays} days` : `${b.floorPoints} điểm được duyệt mỗi ${b.floorWindowDays} ngày`);
        expect(text).toMatch(locale === "en" ? /v2, in preview/ : /v2, đang (ở bản )?xem trước/);
        expect(text).toContain(locale === "en" ? `rolling ${w.weeklyWindowWeeks} weeks` : `${w.weeklyWindowWeeks} tuần gần nhất`);
        expect(text).toMatch(locale === "en" ? /Approval is planned[^.]*Read/ : /[Pp]hê duyệt dự kiến[^.]*Read/);
        expect(text).toMatch(locale === "en" ? /Approval is planned[^.]*Developer License/ : /[Pp]hê duyệt dự kiến[^.]*Developer License/);
        // Applying is itself the v2 flow, so the copy must not call that enrollment a future event.
        expect(text).not.toMatch(/When v2 enrollment opens|Khi mở đăng ký v2/i);
      });
    }

    it(`answers "can I apply now?" to match the status, in the visible FAQ and the JSON-LD alike (${locale})`, () => {
      const closed = contributorsFaq(page, false);
      const open = contributorsFaq(page, true);
      expect(closed[0]).toBe(page.faq.items[0]);
      expect(closed[0].a).toMatch(locale === "en" ? /^Not yet/ : /^Chưa/);
      expect(open[0]).toBe(page.faqApplyOpen);
      expect(open[0].a).toMatch(locale === "en" ? /^Yes/ : /^Được/);
      expect(open.slice(1)).toEqual(closed.slice(1));
      // The page passes this one list to both <Faq> and faqJsonLd, so the structured data is the visible FAQ.
      expect((faqJsonLd(open).mainEntity as { name: string }[]).map((q) => q.name)).toEqual(open.map((item) => item.q));
    });
  }

  it("keeps EN and VI in step", () => {
    const shape = (page: (typeof CONTRIBUTORS)["en"]) => [page.join.items.length, page.active.items.length, page.benefits.items.length, page.faq.items.length, page.fit.items.length];
    expect(shape(CONTRIBUTORS.vi)).toEqual(shape(CONTRIBUTORS.en));
    expect(PROGRAMS_SHARED.vi.compare.rows.length).toBe(PROGRAMS_SHARED.en.compare.rows.length);
  });
});

describe("illustrateSplit", () => {
  it("splits a 20% cap on $500 into the documented examples", () => {
    expect(illustrateSplit(500, 20, 10)).toEqual({ capPct: 20, buyerPct: 10, memberPct: 10, buyerUsd: 50, memberUsd: 50, buyerPaysUsd: 450 });
    expect(illustrateSplit(500, 20, 15)).toMatchObject({ buyerUsd: 75, memberUsd: 25, buyerPaysUsd: 425 });
    expect(illustrateSplit(500, 20, 20)).toMatchObject({ buyerUsd: 100, memberUsd: 0, buyerPaysUsd: 400 });
    expect(illustrateSplit(500, 20, 0)).toMatchObject({ buyerUsd: 0, memberUsd: 100, buyerPaysUsd: 500 });
  });

  it("never gives the buyer more than the cap, moves in whole points and rounds money down", () => {
    expect(illustrateSplit(500, 20, 35)).toMatchObject({ buyerPct: 20, memberPct: 0 });
    expect(illustrateSplit(500, 20, 12.7)).toMatchObject({ buyerPct: 12, memberPct: 8 });
    expect(illustrateSplit(99.99, 25, 10)).toMatchObject({ buyerUsd: 9.99, memberUsd: 14.99, buyerPaysUsd: 90 });
  });

  it("treats a missing or negative price as zero", () => {
    expect(illustrateSplit(Number.NaN, 20, 10)).toMatchObject({ buyerUsd: 0, memberUsd: 0, buyerPaysUsd: 0 });
    expect(illustrateSplit(-5, 20, 10)).toMatchObject({ buyerUsd: 0, buyerPaysUsd: 0 });
  });

  it("renders the example table from the same arithmetic in both languages", () => {
    expect(PROGRAMS_SHARED.en.examples.rows[0]).toEqual(["Default · 10/10", "$50.00", "$50.00", "$450.00"]);
    expect(PROGRAMS_SHARED.vi.examples.rows[3][0]).toBe("Tất cả cho bạn · 0/20");
  });
});
