/**
 * Rules specific to the Creator Video Studio page. The shared rules (EN/VI parity, SEO lengths,
 * voice, availability tags) run for every flagship in ../flagship.test.ts.
 */
import { describe, expect, it } from "vitest";
import { ICONS } from "~/components/ui/icon-paths";
import { sectionOf } from "~/lib/server/seo/page-sections";
import { markdownTwinPath, pathForHtmlFile } from "~/lib/server/seo/seo-paths";
import { flagshipBySlug } from "../index";
import { flagshipCards } from "../cards";

const LOCALES = ["en", "vi"] as const;
const studio = flagshipBySlug("creator-studio");

describe("flagship: creator-studio specifics", () => {
  it("is registered with a Discord team, a known icon and a card on both locales", () => {
    expect(studio?.channels).toEqual(["discord"]);
    expect(studio && ICONS[studio.icon]).toBeDefined();
    expect(flagshipCards("en").map((c) => c.href)).toContain("/use-cases/creator-studio");
    expect(flagshipCards("vi").map((c) => c.href)).toContain("/vi/use-cases/creator-studio");
  });

  it("is indexed under use cases with a Markdown twin in both languages", () => {
    expect(pathForHtmlFile("use-cases/creator-studio.html")).toBe("/use-cases/creator-studio");
    expect(pathForHtmlFile("vi/use-cases/creator-studio.html")).toBe("/vi/use-cases/creator-studio");
    expect(sectionOf("/use-cases/creator-studio")).toBe("use-cases");
    expect(markdownTwinPath("/vi/use-cases/creator-studio")).toBe("/vi/use-cases/creator-studio.md");
  });

  it("runs the studio and the comment desk in two Discord rooms with different limits", () => {
    for (const l of LOCALES) {
      const surfaces = studio!.scenario[l].sim.surfaces;
      expect(surfaces.map((s) => s.id)).toEqual(["studio", "comments"]);
      expect(new Set(surfaces.map((s) => s.room)).size).toBe(2);
      expect(surfaces[0]!.ceiling.allowed).not.toEqual(surfaces[1]!.ceiling.allowed);
    }
  });

  it("keeps publishing behind a person: the studio ends on an approval card", () => {
    for (const l of LOCALES) {
      const steps = studio!.scenario[l].sim.surfaces[0]!.steps;
      expect(steps.at(-1)?.kind).toBe("approval");
    }
  });

  it("tags the whole comment desk as available: the webhook source and room fence are in stable, switched on by the operator", () => {
    for (const l of LOCALES) {
      const desk = studio!.scenario[l].sim.surfaces[1]!;
      expect(desk.ceiling.availability).toBe("available");
      expect(desk.steps[0]).toMatchObject({ kind: "note", availability: "available" });
      for (const st of desk.steps) {
        if (st.kind !== "message") expect(st.availability, st.kind).toBe("available");
      }
      // A person, not the agent, has the last word on the escalated comment.
      expect(desk.steps.at(-1)).toMatchObject({ kind: "message", from: "human" });
    }
  });

  it("presents third-party tools as the creator's own, in the honesty note", () => {
    const en = studio!.scenario.en.page.honesty.body;
    const vi = studio!.scenario.vi.page.honesty.body;
    for (const tool of ["Remotion", "Zernio"]) {
      expect(en).toContain(tool);
      expect(vi).toContain(tool);
    }
    expect(en).toContain("tools you bring");
    expect(vi).toContain("công cụ do bạn mang tới");
  });

  it("names views, retention and click-through as KPI categories without a figure", () => {
    const en = studio!.scenario.en.telemetry;
    const kpis = en.outcomes.rows.map((r) => r.kpi).join(" ");
    expect(kpis).toMatch(/views/i);
    expect(kpis).toMatch(/retention/i);
    expect(kpis).toMatch(/click-through/i);
    for (const l of LOCALES) {
      const t = studio!.scenario[l].telemetry;
      for (const n of t.loop.nodes) expect(n.body, n.title).not.toMatch(/\d|%/);
      for (const p of t.trace.spans) expect(p.detail, p.name).not.toMatch(/\d|%/);
    }
  });
});
