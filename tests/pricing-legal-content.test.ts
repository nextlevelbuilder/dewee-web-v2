import { describe, expect, it } from "vitest";
import { PLAN_COMPARISON, PLANS, plansFor } from "../src/content/plans";
import { PRICING } from "../src/content/pages/pricing";
import { INSTALL } from "../src/content/pages/install";
import { COOKIES } from "../src/content/legal/cookies";
import { DELETE_ACCOUNT } from "../src/content/legal/delete-account";
import { GDPR } from "../src/content/legal/gdpr";
import { POLICY } from "../src/content/legal/policy";
import { PRIVACY } from "../src/content/legal/privacy";
import { TERMS } from "../src/content/legal/terms";
import { LEGAL_EMAIL, LEGAL_REVISIONS } from "../src/content/legal/legal-ui";

const PAGES = { pricing: PRICING, install: INSTALL, terms: TERMS, policy: POLICY, privacy: PRIVACY, cookies: COOKIES, gdpr: GDPR, "delete-account": DELETE_ACCOUNT };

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

  describe("account deletion page", () => {
    const text = { en: JSON.stringify(DELETE_ACCOUNT.en), vi: JSON.stringify(DELETE_ACCOUNT.vi) };

    it.each(["en", "vi"] as const)("%s: names the app and developer, the account page, the waiting period and the email", (locale) => {
      const { hero } = DELETE_ACCOUNT[locale];
      expect(hero.lede).toContain("Dewee");
      expect(hero.lede).toContain("NextLevelBuilder");
      expect(DELETE_ACCOUNT[locale].sections[0].id).toBe("steps");
      expect(text[locale]).toContain("https://app.dewee.sh/account");
      expect(text[locale]).toContain("30");
      expect(text[locale]).toContain(`mailto:${LEGAL_EMAIL}`);
    });

    it("has the same sections in both languages", () => {
      const ids = (locale: "en" | "vi") => DELETE_ACCOUNT[locale].sections.map((s) => s.id);
      expect(ids("vi")).toEqual(ids("en"));
      expect(ids("en")).toEqual(expect.arrayContaining(["cannot-sign-in", "cancel", "deleted", "kept"]));
    });

    it("says workspace content is not erased automatically and can be removed by email", () => {
      const kept = (locale: "en" | "vi") => DELETE_ACCOUNT[locale].sections.find((s) => s.id === "kept")?.short;
      expect(kept("en")).toMatch(/not erased automatically.*by email/);
      expect(kept("vi")).toMatch(/không tự động bị xoá.*gửi email/);
    });

    it("names every kept record that can hold the person's name or email", () => {
      const kept = (locale: "en" | "vi") => JSON.stringify(DELETE_ACCOUNT[locale].sections.find((s) => s.id === "kept")?.body);
      for (const record of ["Order and billing", "invitations", "Referral payout", "Gifts", "Activity log"]) expect(kept("en")).toContain(record);
      for (const record of ["Lời mời", "nhận tiền giới thiệu", "Quà tặng", "Nhật ký hoạt động"]) expect(kept("vi")).toContain(record);
    });

    it("says a cancelled subscription still blocks deletion until the paid period ends, and that billing records keep the email", () => {
      expect(text.en).toMatch(/active until the period you paid for ends/);
      expect(text.vi).toMatch(/đang hoạt động cho tới hết kỳ đã trả tiền/);
      expect(text.en).toMatch(/billing records, including the email address/);
      expect(text.vi).toMatch(/chứng từ thanh toán, gồm cả địa chỉ email/);
    });

    it("is linked from the privacy and GDPR pages in the reader's language", () => {
      for (const page of [PRIVACY, GDPR]) {
        expect(JSON.stringify(page.en)).toContain("](/delete-account)");
        expect(JSON.stringify(page.vi)).toContain("](/vi/delete-account)");
      }
    });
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
