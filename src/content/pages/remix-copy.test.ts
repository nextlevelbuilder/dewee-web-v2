/**
 * Remix page copy guards: the same structure in both languages, the voice rules (DESIGN.md §3), icons that
 * exist, a social card within the SEO limits, and no promise the blueprint format does not make.
 */
import { describe, expect, it } from "vitest";
import { LOCALES } from "~/i18n/config";
import { ICONS } from "~/components/ui/icon-paths";
import { REPLAY_ROLES, STEP_KINDS } from "~/lib/server/blueprint-share-parse";
import { REMIX } from "./remix";

const text = (locale: "en" | "vi") => JSON.stringify(REMIX[locale]);
const strings = (value: unknown): string[] =>
  typeof value === "string" ? [value] : value && typeof value === "object" ? Object.values(value).flatMap(strings) : [];
const shape = (value: unknown): unknown =>
  Array.isArray(value) ? value.length : value && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)])) : typeof value;

describe("remix page copy", () => {
  it("has the same structure in English and Vietnamese", () => {
    expect(shape(REMIX.vi)).toEqual(shape(REMIX.en));
  });

  it("names every workflow step kind and replay role the share document can carry", () => {
    for (const locale of LOCALES) {
      expect(Object.keys(REMIX[locale].flow.kinds).sort()).toEqual([...STEP_KINDS].sort());
      expect(Object.keys(REMIX[locale].replay.roles).sort()).toEqual([...REPLAY_ROLES].sort());
    }
  });

  it("uses only icons that exist", () => {
    for (const locale of LOCALES) for (const family of Object.values(REMIX[locale].inside.families)) expect(ICONS).toHaveProperty(family.icon);
  });

  it("keeps the voice rules: no exclamation marks, emoji or hype words", () => {
    for (const locale of LOCALES) {
      for (const s of strings(REMIX[locale])) {
        expect(s, s).not.toMatch(/!/);
        expect(s, s).not.toMatch(/\p{Extended_Pictographic}/u);
      }
      const all = text(locale).toLowerCase();
      for (const banned of ["revolutionary", "seamless", "unlock", "đột phá", "mở khoá"]) expect(all).not.toContain(banned);
    }
  });

  it("says the copy is free and that secrets never travel with a blueprint", () => {
    expect(REMIX.en.hero.remix).toBe("Copy to my dewee workspace (Free)");
    expect(REMIX.vi.hero.remix).toBe("Sao chép về workspace dewee của tôi (Miễn phí)");
    expect(REMIX.en.hero.fine).toMatch(/Secrets are never part of a blueprint/);
    expect(REMIX.vi.hero.fine).toMatch(/không bao giờ chứa thông tin bí mật/);
  });

  it("labels the replay as redacted and not live", () => {
    expect(REMIX.en.replay.caption.toLowerCase()).toMatch(/redacted.*not a live conversation/);
    expect(REMIX.vi.replay.caption.toLowerCase()).toMatch(/đã lược bỏ.*không phải cuộc trò chuyện trực tiếp/);
  });

  it("never names the hosted paid plans in Vietnamese", () => {
    expect(text("vi")).not.toMatch(/AaaS|TOSE|Dedicated/);
  });

  for (const locale of LOCALES) {
    it(`(${locale}) has a social card title ≤ 60 and a description of 100–160 characters`, () => {
      const { title, description } = REMIX[locale].card;
      expect(title.length).toBeLessThanOrEqual(60);
      expect(description.length).toBeGreaterThanOrEqual(100);
      expect(description.length).toBeLessThanOrEqual(160);
    });
  }
});
