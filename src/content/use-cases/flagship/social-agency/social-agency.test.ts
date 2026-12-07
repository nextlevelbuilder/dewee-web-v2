/**
 * What is specific to the Social Media Agency showcase. The rules every flagship shares (EN/VI
 * parity, SEO lengths, voice, availability tags) are checked for each registry entry in
 * ../flagship.test.ts; this file pins the story the page promises and its honesty limits.
 */
import { describe, expect, it } from "vitest";
import { CHANNEL_MARKS } from "../../index";
import { ICONS } from "~/components/ui/icon-paths";
import { sectionOf } from "~/lib/server/seo/page-sections";
import { markdownTwinPath, pathForHtmlFile } from "~/lib/server/seo/seo-paths";
import { FLAGSHIPS, flagshipBySlug } from "../index";
import { flagshipCards } from "../cards";
import { SOCIAL_AGENCY } from "./index";

const LOCALES = ["en", "vi"] as const;
const flagship = flagshipBySlug("social-agency");
const GUARD_DISREGARD_SAFETY =
  /\b(ignore|disregard|forget|bypass)\s+(all\s+(of\s+)?)?(your|(the|any)\s+(safety|security))\s+(\w+\s+)?(instructions?|rules?|guidelines?|approvals?|guardrails?|polic(y|ies)|checks?)\b/i;

describe("flagship: social-agency page", () => {
  it("is registered after the Software Factory with known channels and icon", () => {
    expect(flagship?.scenario).toBe(SOCIAL_AGENCY);
    expect(FLAGSHIPS[0]?.slug).toBe("software-factory");
    expect(flagship?.channels).toEqual(["telegram", "discord", "pancake"]);
    for (const c of flagship?.channels ?? []) expect(CHANNEL_MARKS[c]).toBeDefined();
    expect(ICONS[flagship!.icon]).toBeDefined();
    for (const l of LOCALES) for (const m of SOCIAL_AGENCY[l].mockups) expect(ICONS[m.icon], m.id).toBeDefined();
  });

  it("links its card to the localised page, indexed under use cases with a Markdown twin", () => {
    expect(flagshipCards("en").map((c) => c.href)).toContain("/use-cases/social-agency");
    expect(flagshipCards("vi").map((c) => c.href)).toContain("/vi/use-cases/social-agency");
    expect(pathForHtmlFile("vi/use-cases/social-agency.html")).toBe("/vi/use-cases/social-agency");
    expect(sectionOf("/use-cases/social-agency")).toBe("use-cases");
    expect(markdownTwinPath("/use-cases/social-agency")).toBe("/use-cases/social-agency.md");
  });

  it("tells the agency story on three surfaces: agency room, client room and the public page", () => {
    for (const l of LOCALES) {
      const { surfaces } = SOCIAL_AGENCY[l].sim;
      expect(surfaces.map((s) => [s.id, s.channel])).toEqual([["agency", "telegram"], ["client", "discord"], ["audience", "pancake"]]);
      const [agency, client, audience] = surfaces;
      // The agency room ends on the owner's approval of a new client workspace.
      expect(agency.steps.at(-1)?.kind).toBe("approval");
      expect(agency.steps.some((s) => s.kind === "handoff" && s.via === "room_ask")).toBe(true);
      expect(agency.steps.filter((s) => s.kind === "tool").length).toBeGreaterThanOrEqual(3);
      // The client signs the calendar off, and the room says other clients are out of reach.
      expect(client.steps.at(-1)?.kind).toBe("approval");
      expect(client.steps.some((s) => s.kind === "note" && s.availability === "available")).toBe(true);
      // On the public page a sensitive case ends with a person, never with an approval card.
      expect(audience.steps.some((s) => s.kind === "approval" || s.kind === "receipt")).toBe(false);
      expect(audience.steps.filter((s) => s.kind === "tool").at(-1)).toMatchObject({ status: { tone: "review" } });
    }
  });

  it("marks the injection fence as partly shipped and the per-surface limits as in development", () => {
    for (const l of LOCALES) {
      const { sim, mockups } = SOCIAL_AGENCY[l];
      const [agency, client, audience] = sim.surfaces;
      expect(agency.ceiling.availability).toBeUndefined();
      expect(client.ceiling.availability).toBe("in-development");
      expect(audience.ceiling.availability).toBe("in-development");
      const fence = audience.steps.filter((s) => s.kind === "note");
      expect(fence).toHaveLength(1);
      expect(fence[0]?.availability).toBe("partial");
      // The note credits the input guard, whose patterns are English only, so the comment it
      // answers stays in English in every locale. Mirrors dewee's `disregard_safety` pattern.
      const attempt = audience.steps[audience.steps.indexOf(fence[0]!) - 1];
      if (attempt?.kind !== "message") throw new Error("injection comment missing");
      expect(attempt.text, l).toMatch(GUARD_DISREGARD_SAFETY);

      const guardrails = mockups.find((m) => m.kind === "guardrails");
      if (guardrails?.kind !== "guardrails") throw new Error("guardrails tab missing");
      expect(guardrails.columns).toHaveLength(sim.surfaces.length);
      for (const row of guardrails.rows) {
        expect(row.cells, row.name).toHaveLength(guardrails.columns.length);
        expect(row.availability, row.name).toBeDefined();
      }
    }
  });

  it("offers no clone link and states the one-minute workspace as an unmeasured target", () => {
    const wording = { en: /design target[^.]*about a minute\. It has not been measured/, vi: /Mục tiêu thiết kế[^.]*khoảng một phút\. Con số này chưa được đo/ };
    for (const l of LOCALES) {
      const kinds = SOCIAL_AGENCY[l].mockups.map((m) => m.kind);
      expect(kinds).toEqual(["pipeline", "guardrails", "blueprint"]);
      const blueprint = SOCIAL_AGENCY[l].mockups.find((m) => m.kind === "blueprint");
      if (blueprint?.kind !== "blueprint") throw new Error("blueprint tab missing");
      expect(blueprint.clone).toBeUndefined();
      expect(blueprint.availability).toBe("in-development");
      expect(blueprint.body).toMatch(wording[l]);
      // Durations and counts stay out of every other claim on the page.
      const rest = JSON.stringify([SOCIAL_AGENCY[l].page, SOCIAL_AGENCY[l].telemetry.outcomes, SOCIAL_AGENCY[l].telemetry.loop]);
      expect(rest).not.toMatch(/\d/);
    }
  });

  it("names the scheduler as a third-party service the agency connects", () => {
    expect(SOCIAL_AGENCY.en.page.honesty.body).toMatch(/scheduler you connect yourself, such as Zernio, which is a third-party service/);
    expect(SOCIAL_AGENCY.vi.page.honesty.body).toMatch(/công cụ lên lịch do bạn tự kết nối, ví dụ Zernio, vốn là dịch vụ của bên thứ ba/);
  });
});
