/**
 * Facts of the two reward programs (Dewee Advocates and Dewee Builders) that the public pages show.
 *
 * These are the fallback copy. The pages read the authoritative offer from the hosted app
 * (`src/lib/server/program-offer.ts`, `GET /api/public/programs`) and use it whenever it can be read, so a
 * policy change there shows up without a deploy. What is here is what a visitor sees when that read fails, so
 * it must stay true and must never be the thing that decides whether a program is open.
 *
 * Every number is copied from the dewee repo, which owns the rules and the money; the website owns only
 * the explanation and the hand-off to the hosted account:
 *  - Advocates: `packages/dewee-commercial/src/reward-policy.ts`, `defaultAdvocatesPolicy` (version 1,
 *    terms 2026-11): tiers, product caps, 1-point split steps, 50/50 default split, 90-day attribution,
 *    30-day hold, 90-day tier window, 14-day grace, $50 cash and $1 credit minimums.
 *  - Builders: `packages/dewee-commercial/src/builders-tiers.ts`, `defaultBuildersProgressionPolicy`
 *    (version 1): dual-path thresholds, the 5-point floor per 30 days, 14-day grace, first 30 days exempt,
 *    leave up to 90 days, the two highest tiers closed.
 *  - Payouts: a month's requests are drafted into a batch on days 1–10 of the next month, Vietnam time
 *    (`reward-operations.ts`, `rewardPayoutDraftPeriod`), then approved, exported and paid by people.
 * Nothing syncs these from dewee: a policy change there has to be copied here by hand, and
 * `pages/programs-copy.test.ts` makes that copy a deliberate edit.
 */

export interface AdvocatesTier {
  key: "explorer" | "advocate" | "champion" | "ambassador" | "vanguard";
  name: string;
  capPct: number;
  /** Qualified customers in the rolling window to reach the tier. */
  reach: number;
  /** Qualified customers in the rolling window to keep it. */
  keep: number;
  enabled: boolean;
}

/** Only enabled tiers are shown; the closed ones are not a public promise. */
export const ADVOCATES_TIERS: AdvocatesTier[] = [
  { key: "explorer", name: "Explorer", capPct: 20, reach: 0, keep: 0, enabled: true },
  { key: "advocate", name: "Advocate", capPct: 25, reach: 4, keep: 2, enabled: true },
  { key: "champion", name: "Champion", capPct: 30, reach: 12, keep: 8, enabled: true },
];

export interface BuildersTier {
  key: "builder" | "craftsman" | "architect" | "vanguard" | "legend";
  name: string;
  capPct: number;
  reachCustomers: number;
  reachPoints: number;
  keepCustomers: number;
  keepPoints: number;
  enabled: boolean;
}

export const BUILDERS_TIERS: BuildersTier[] = [
  { key: "builder", name: "Builder", capPct: 20, reachCustomers: 0, reachPoints: 0, keepCustomers: 0, keepPoints: 0, enabled: true },
  { key: "craftsman", name: "Craftsman", capPct: 30, reachCustomers: 4, reachPoints: 25, keepCustomers: 2, keepPoints: 18, enabled: true },
  { key: "architect", name: "Architect", capPct: 40, reachCustomers: 12, reachPoints: 50, keepCustomers: 8, keepPoints: 35, enabled: true },
  { key: "vanguard", name: "Vanguard", capPct: 45, reachCustomers: 30, reachPoints: 100, keepCustomers: 20, keepPoints: 70, enabled: false },
  { key: "legend", name: "Legend", capPct: 50, reachCustomers: 75, reachPoints: 180, keepCustomers: 50, keepPoints: 125, enabled: false },
];

export const PROGRAM_RULES = {
  /** Highest share any product pays under the Advocates policy (both eligible products are capped at 30%). */
  advocatesProductCapPct: 30,
  /** The split moves in whole percentage points. */
  splitStepPct: 1,
  /** A new link splits the cap half and half until the member changes it. */
  defaultBuyerSharePct: 50,
  attributionDays: 90,
  /** A first purchase becomes a qualified customer, and its commission available, after this many days. */
  qualificationDays: 30,
  tierWindowDays: 90,
  graceDays: 14,
  minCashUsd: 50,
  minCreditsUsd: 1,
  payoutDays: { first: 1, last: 10 },
  payoutTimeZone: "Asia/Ho_Chi_Minh",
  builders: {
    floorPoints: 5,
    floorWindowDays: 30,
    floorGraceDays: 14,
    firstWindowDays: 30,
    maxLeaveDays: 90,
    licenseCycleMonths: 12,
  },
} as const;

/**
 * Builders enrollment and activity terms, from the owner's Builders v2 decision and the dewee repo:
 *  - weekly activity: `packages/dewee-commercial/src/builders-weekly-activity.ts` (`weekly-activity:v1`):
 *    one contribution a week, a 7-day grace after confirmed repository access, misses counted over a rolling
 *    8 weeks, misses 1-3 warn and the 4th suspends. It runs in shadow only: decisions are recorded and shown as
 *    a preview, and nothing is warned, suspended or revoked from them, so the pages must say so.
 *  - Developer License: issued on approval (`builders_license_intents`), developer tier, 90 days, self-install,
 *    for development only, separate from the paid personal licence discount. Renewal is not stated because the
 *    dewee repo does not confirm it yet.
 */
export const BUILDERS_ENROLLMENT = {
  weeklyContributions: 1,
  weeklyWindowWeeks: 8,
  weeklyWarnings: 3,
  weeklySuspendOnMiss: 4,
  weeklyOnboardingGraceDays: 7,
  developerLicenseDays: 90,
} as const;

export interface SplitIllustration {
  capPct: number;
  buyerPct: number;
  memberPct: number;
  buyerUsd: number;
  memberUsd: number;
  buyerPaysUsd: number;
}

/**
 * One split of a cap on a list price, the way the hosted checkout prices it: discount and commission both
 * come from the same pre-tax list price, the buyer's share moves in whole points and never exceeds the cap.
 * An illustration only; the checkout quote is the authority.
 */
export function illustrateSplit(listUsd: number, capPct: number, buyerPct: number): SplitIllustration {
  const list = Number.isFinite(listUsd) && listUsd > 0 ? listUsd : 0;
  const cap = Math.max(0, Math.min(100, Math.floor(capPct)));
  const buyer = Math.max(0, Math.min(cap, Math.floor(buyerPct / PROGRAM_RULES.splitStepPct) * PROGRAM_RULES.splitStepPct));
  const member = cap - buyer;
  const cents = Math.round(list * 100);
  const buyerCents = Math.floor((cents * buyer) / 100);
  const memberCents = Math.floor((cents * member) / 100);
  return {
    capPct: cap,
    buyerPct: buyer,
    memberPct: member,
    buyerUsd: buyerCents / 100,
    memberUsd: memberCents / 100,
    buyerPaysUsd: (cents - buyerCents) / 100,
  };
}

/** The splits both pages illustrate at the entry tier's 20% cap: the 10/10 default, then 15/5, 20/0 and 0/20. */
export const SPLIT_EXAMPLES_PCT = [10, 15, 20, 0] as const;
