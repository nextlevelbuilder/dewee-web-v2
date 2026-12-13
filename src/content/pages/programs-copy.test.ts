/**
 * The reward program pages: SEO limits (REVIEW.md §3), the policy numbers they show (copied from the dewee
 * repo, so a change there has to be made here on purpose) and the split arithmetic.
 *
 * Whether a program is open is deliberately not asserted here: the pages read that from the hosted offer
 * (`src/lib/server/program-offer.ts`), which fails closed, so a constant in this repo can no longer decide it.
 */
import { describe, expect, it } from "vitest";
import { LOCALES } from "~/i18n/config";
import { ADVOCATES_TIERS, BUILDERS_TIERS, illustrateSplit, PROGRAM_RULES } from "~/content/programs";
import { CONTRIBUTORS } from "./contributors";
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
