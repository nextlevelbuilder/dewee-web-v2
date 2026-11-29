import { describe, expect, it } from "vitest";
import { PLAN_COMPARISON, PLANS, plansFor } from "../src/content/plans";
import { PRICING } from "../src/content/pages/pricing";
import { INSTALL } from "../src/content/pages/install";
import { COOKIES } from "../src/content/legal/cookies";
import { GDPR } from "../src/content/legal/gdpr";
import { POLICY } from "../src/content/legal/policy";
import { PRIVACY } from "../src/content/legal/privacy";
import { TERMS } from "../src/content/legal/terms";
import { LEGAL_REVISIONS } from "../src/content/legal/legal-ui";

const PAGES = { pricing: PRICING, install: INSTALL, terms: TERMS, policy: POLICY, privacy: PRIVACY, cookies: COOKIES, gdpr: GDPR };

describe("pricing and legal content", () => {
  it("dates only the revised privacy, cookie and GDPR documents as updated", () => {
    for (const slug of ["privacy", "cookies", "gdpr"] as const) {
      expect(LEGAL_REVISIONS[slug].iso).toBe("2026-11-29");
    }
    for (const slug of ["terms", "policy"] as const) {
      expect(LEGAL_REVISIONS[slug].iso).toBe("2026-11-01");
    }
    expect(LEGAL_REVISIONS.privacy.en.notebook).toContain("Sunday, 29 November 2026");
    expect(LEGAL_REVISIONS.privacy.vi.notebook).toContain("Chủ Nhật, ngày 29 tháng 11 năm 2026");
  });

  it("offers Self-install and On-Premises to the Vietnamese market", () => {
    expect(plansFor("vi").map((p) => p.id)).toEqual(["self-hosted", "on-premises"]);
    expect(plansFor("en").map((p) => p.id)).toEqual(PLANS.map((p) => p.id));
  });

  it.each(Object.entries(PAGES))("%s: VI copy never sells AaaS or TOSE", (_name, page) => {
    expect(JSON.stringify(page.vi)).not.toMatch(/\bSaaS\b|\bAaaS\b|\bTOSE\b/);
  });

  it.each(Object.entries(PAGES).flatMap(([name, page]) => (["en", "vi"] as const).map((l) => [`${name} (${l})`, page[l].meta] as const)))(
    "%s: title ≤ 60 and description 140–160 characters",
    (_name, meta) => {
      expect(meta.title.length).toBeLessThanOrEqual(60);
      expect(meta.description.length).toBeGreaterThanOrEqual(140);
      expect(meta.description.length).toBeLessThanOrEqual(160);
    },
  );

  it("fills every comparison cell for every plan in both languages", () => {
    for (const row of PLAN_COMPARISON) {
      for (const plan of PLANS) {
        expect(row.values[plan.id]?.en, `${row.key}/${plan.id}`).toBeTruthy();
        expect(row.values[plan.id]?.vi, `${row.key}/${plan.id}`).toBeTruthy();
      }
    }
  });

  it("keeps a numeric price for structured data", () => {
    for (const plan of PLANS) expect(plan.priceUsd).toBeGreaterThan(0);
  });
});
