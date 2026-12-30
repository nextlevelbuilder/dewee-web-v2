/**
 * Content integrity for the flagship showcase pages: routing, EN/VI parity step by step, SEO
 * lengths, DESIGN.md voice, and the honesty rules (illustrative labels, availability tags, no
 * figures, a Blueprint link only into the remix route, no English left in the Vietnamese rooms).
 */
import { describe, expect, it } from "vitest";
import { CHANNEL_MARKS, USE_CASES } from "../index";
import { ICONS } from "~/components/ui/icon-paths";
import { sectionOf } from "~/lib/server/seo/page-sections";
import { blueprintRoute } from "~/lib/server/blueprint-share";
import { markdownTwinPath, pathForHtmlFile } from "~/lib/server/seo/seo-paths";
import { FLAGSHIPS, FLAGSHIP_STRIP, FLAGSHIP_UI, flagshipBySlug } from "./index";
import { flagshipCards } from "./cards";
import { starterHref } from "../starter-links";
import type { Availability, FlagshipScenario } from "./types";

const LOCALES = ["en", "vi"] as const;
/** SeoHead appends this to every page title. */
const TITLE_SUFFIX = " · dewee";
const LEVELS: Availability[] = ["available", "partial", "in-development"];

/** The language-independent skeleton of a scenario: both locales must produce the same one. */
const skeleton = (s: FlagshipScenario) => ({
  surfaces: s.sim.surfaces.map((x) => ({
    id: x.id,
    channel: x.channel,
    allowed: x.ceiling.allowed.length,
    blocked: x.ceiling.blocked.length,
    ceiling: x.ceiling.availability,
    steps: x.steps.map((st) => [st.kind, st.availability, st.kind === "message" ? st.from : "", st.kind === "tool" ? st.lines.length : 0]),
  })),
  mockups: s.mockups.map((m) => ({
    id: m.id,
    kind: m.kind,
    icon: m.icon,
    availability: m.availability,
    shape:
      m.kind === "pipeline" ? m.columns.map((c) => [c.tone, c.cards.length])
      : m.kind === "devbox" ? [m.badges.length, m.stream.map((l) => l.state), m.artifact.lines.length]
      : m.kind === "guardrails" ? m.rows.map((r) => [r.cells.length, r.availability])
      : [m.includes.length, Boolean(m.clone), Boolean(m.tryIt)],
  })),
  spans: s.telemetry.trace.spans.map((p) => [p.depth, p.start, p.width, p.availability]),
  gauges: s.telemetry.trace.gauges.map((g) => g.fill),
  loop: s.telemetry.loop.nodes.map((n) => n.availability),
  rows: s.telemetry.outcomes.rows.length,
});

describe("flagship registry", () => {
  it("uses unique, URL-safe slugs that no short use case already owns", () => {
    const slugs = FLAGSHIPS.map((f) => f.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) {
      expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(USE_CASES.map((u) => u.slug), slug).not.toContain(slug);
      expect(flagshipBySlug(slug)?.slug).toBe(slug);
    }
    expect(flagshipBySlug("does-not-exist")).toBeUndefined();
  });

  it("ships the Software Factory with known channels and icon", () => {
    const f = flagshipBySlug("software-factory");
    expect(f?.channels).toEqual(["telegram", "discord"]);
    for (const x of FLAGSHIPS) {
      expect(ICONS[x.icon], x.slug).toBeDefined();
      for (const c of x.channels) expect(CHANNEL_MARKS[c], `${x.slug}: ${c}`).toBeDefined();
    }
  });

  it("links each card to its localised page, which is indexed under use cases with a Markdown twin", () => {
    expect(flagshipCards("en")[0]?.href).toBe("/use-cases/software-factory");
    expect(flagshipCards("vi")[0]?.href).toBe("/vi/use-cases/software-factory");
    expect(pathForHtmlFile("vi/use-cases/software-factory.html")).toBe("/vi/use-cases/software-factory");
    expect(sectionOf("/use-cases/software-factory")).toBe("use-cases");
    expect(markdownTwinPath("/use-cases/software-factory")).toBe("/use-cases/software-factory.md");
  });
});

describe("flagship interface copy", () => {
  it("labels every simulation and mock-up as illustrative in both languages", () => {
    expect(FLAGSHIP_UI.en.sim.caption.toLowerCase()).toContain("illustrative simulation");
    expect(FLAGSHIP_UI.en.mockups.caption.toLowerCase()).toContain("illustrative");
    expect(FLAGSHIP_UI.en.telemetry.caption.toLowerCase()).toContain("illustrative");
    for (const part of [FLAGSHIP_UI.vi.sim.caption, FLAGSHIP_UI.vi.mockups.caption, FLAGSHIP_UI.vi.telemetry.caption]) {
      expect(part.toLowerCase()).toContain("minh hoạ");
    }
  });

  it("names every availability level and keeps the placeholders the island fills in", () => {
    for (const l of LOCALES) {
      for (const level of LEVELS) {
        expect(FLAGSHIP_UI[l].availability[level].trim().length, `${l}: ${level}`).toBeGreaterThan(0);
        expect(FLAGSHIP_UI[l].legend.items[level].trim().length, `${l}: ${level}`).toBeGreaterThan(0);
      }
      expect(FLAGSHIP_UI[l].sim.progress).toContain("{step}");
      expect(FLAGSHIP_UI[l].sim.progress).toContain("{total}");
      expect(FLAGSHIP_UI[l].sim.speed).toContain("{speed}");
      expect(FLAGSHIP_UI[l].sim.label).toContain("{room}");
      expect(FLAGSHIP_STRIP[l].title.trim().length).toBeGreaterThan(0);
    }
  });
});

for (const f of FLAGSHIPS) {
  describe(`flagship: ${f.slug}`, () => {
    const all = (l: "en" | "vi") => JSON.stringify([f.scenario[l], f.title[l], f.summary[l], f.audience[l]]);

    it("has the same structure, kinds and availability in both languages", () => {
      expect(skeleton(f.scenario.vi)).toEqual(skeleton(f.scenario.en));
    });

    it("keeps titles within 60 characters with the site suffix and descriptions at 140–160", () => {
      for (const l of LOCALES) {
        const { title, description } = f.scenario[l].page.meta;
        expect(title).not.toMatch(/[*=~[\]]/);
        expect((title + TITLE_SUFFIX).length, `${l}: ${title}`).toBeLessThanOrEqual(60);
        expect(description.length, `${l} (${description.length})`).toBeGreaterThanOrEqual(140);
        expect(description.length, `${l} (${description.length})`).toBeLessThanOrEqual(160);
      }
    });

    it("follows the voice rules: no hype words, no exclamation marks in headings, no emoji", () => {
      for (const l of LOCALES) {
        expect(all(l)).not.toMatch(/revolutionary|seamless|unlock|đột phá|cách mạng hoá/i);
        expect(all(l)).not.toMatch(/\p{Extended_Pictographic}/u);
        const p = f.scenario[l].page;
        const headings = [p.hero.title, p.honesty.title, p.sim.title, p.mockups.title, p.telemetry.title, p.cta.title, ...f.scenario[l].mockups.map((m) => m.title)];
        for (const h of headings) expect(h, h).not.toContain("!");
      }
    });

    it("shows two or more surfaces, each with a person, an agent and tools on both sides of its ceiling", () => {
      for (const l of LOCALES) {
        const { surfaces } = f.scenario[l].sim;
        expect(surfaces.length).toBeGreaterThanOrEqual(2);
        expect(new Set(surfaces.map((s) => s.id)).size).toBe(surfaces.length);
        for (const s of surfaces) {
          expect(f.channels, s.id).toContain(s.channel);
          expect(s.steps.some((st) => st.kind === "message" && st.from === "human"), s.id).toBe(true);
          expect(s.steps.some((st) => st.kind === "message" && st.from === "agent"), s.id).toBe(true);
          expect(s.ceiling.allowed.length, s.id).toBeGreaterThan(0);
          expect(s.ceiling.blocked.length, s.id).toBeGreaterThan(0);
          // An approval hands the next move to the visitor, so nothing may follow it.
          const gate = s.steps.findIndex((st) => st.kind === "approval");
          if (gate >= 0) expect(gate, s.id).toBe(s.steps.length - 1);
        }
      }
    });

    it("tags availability against the stable release: shipped-but-off is available, Blueprints are partial", () => {
      const s = f.scenario.en;
      const steps = s.sim.surfaces.flatMap((x) => x.steps);
      // Standing policies ship in stable behind an operator flag, so a receipt is "available".
      for (const st of steps) if (st.kind === "receipt") expect(st.availability, st.title).toBe("available");
      // Export and import ship; a one-click new workspace from a Blueprint does not.
      for (const m of s.mockups) if (m.kind === "blueprint") expect(m.availability, m.id).toBe("partial");
      // Work Center ships its API, CLI and MCP tools but not its single view.
      for (const m of s.mockups) if (m.kind === "pipeline") expect(m.availability, m.id).toBe("partial");
      // Approvals decided inside a group room are not released; a decision in the approver's direct chat is.
      for (const st of steps) {
        if (st.kind === "approval" && !/direct chat/i.test(st.text)) expect(st.availability, st.title).toBe("in-development");
      }
      const outcome = s.telemetry.trace.spans.find((p) => p.name === "record_outcome");
      expect(outcome).toBeDefined();
      expect(outcome?.availability).toBe("available");
    });
    it("links a Blueprint card only to the remix page of a blueprint slug, in the page's own language", () => {
      // /r/<slug> is the remix page of a shared Blueprint, and /r/<code> is still a referral link.
      // A card may point at the first and never at the second. It carries a link only once the
      // hosted app lists that Blueprint; until then it says so in `pending`.
      for (const l of LOCALES) {
        for (const m of f.scenario[l].mockups) {
          if (m.kind !== "blueprint") continue;
          expect(m.pending.trim().length).toBeGreaterThan(0);
          if (!m.clone) continue;
          expect(m.clone.label.trim().length, m.id).toBeGreaterThan(0);
          expect(blueprintRoute(m.clone.href), m.clone.href).toEqual({ locale: l, slug: expect.any(String), twin: false });
        }
      }
      const slugs = LOCALES.map((l) => f.scenario[l].mockups.flatMap((m) => (m.kind === "blueprint" && m.clone ? [blueprintRoute(m.clone.href)?.slug] : [])));
      expect(slugs[1]).toEqual(slugs[0]);
    });

    it("leaves no English interface label in the Vietnamese simulator", () => {
      const sim = f.scenario.vi.sim.surfaces;
      const labels = sim.flatMap((s) => [
        s.room,
        s.persona.value,
        ...s.ceiling.allowed,
        ...s.ceiling.blocked,
        ...s.steps.flatMap((st) => (st.kind === "message" ? [st.role ?? ""] : st.kind === "tool" ? [st.title, st.status.label] : st.kind === "approval" ? [st.needs] : [])),
      ]);
      for (const label of labels) expect(label, label).not.toMatch(/human handoff|account manager|agency ops|dev team|^creator$|, creator$/i);
    });

    it("keeps the trace inside the run and prints categories, not figures, in the outcomes table", () => {
      for (const l of LOCALES) {
        const t = f.scenario[l].telemetry;
        for (const p of t.trace.spans) {
          expect(p.start, p.name).toBeGreaterThanOrEqual(0);
          expect(p.start + p.width, p.name).toBeLessThanOrEqual(100);
        }
        for (const g of t.trace.gauges) {
          expect(g.fill).toBeGreaterThan(0);
          expect(g.fill).toBeLessThanOrEqual(100);
        }
        expect(t.outcomes.rows.length).toBeGreaterThanOrEqual(4);
        for (const r of t.outcomes.rows) expect(Object.values(r).join(" "), r.deliverable).not.toMatch(/\d|%/);
      }
    });

    it("never names hosted plans in Vietnamese", () => {
      expect(all("vi")).not.toMatch(/AaaS|TOSE|AI as a Service/);
    });
  });
}

describe("flagship try-it link", () => {
  /** Starter Recipe ids the app (apps/dewee-app starter-recipes.ts) accepts in `?starter=`.
   * A hand-kept copy: update it whenever the app renames or removes one of these recipes. */
  const APP_STARTERS = ["software-factory", "creator-studio", "social-agency"];

  it("opens the app with the flagship's own Starter Recipe", () => {
    for (const f of FLAGSHIPS) {
      expect(APP_STARTERS, f.slug).toContain(f.slug);
      const url = new URL(starterHref("https://app.dewee.sh/", f.slug));
      expect(url.origin).toBe("https://app.dewee.sh");
      expect(url.pathname).toBe("/");
      expect(url.searchParams.get("starter")).toBe(f.slug);
    }
  });

  it("labels the link in both languages", () => {
    expect(FLAGSHIP_UI.en.tryIt).toBeTruthy();
    expect(FLAGSHIP_UI.vi.tryIt).toBeTruthy();
    expect(`${FLAGSHIP_UI.en.tryIt} ${FLAGSHIP_UI.vi.tryIt}`).not.toMatch(/free|miễn phí/i);
  });
});

describe("use-case handoff", () => {
  it("opens only an editable starter for each case, including the flagship pages", () => {
    for (const { slug } of [...USE_CASES, ...FLAGSHIPS]) {
      const url = starterHref("https://app.dewee.sh/?source=paid&send=1#other", slug);
      expect(url).toBe(`https://app.dewee.sh/?starter=${slug}`);
    }
  });

  it.each(["", "not-a-case", "software-delivery&send=1", "../", "software-factory#pay"])("rejects unlisted scenario %s", slug => {
    expect(() => starterHref("https://app.dewee.sh", slug)).toThrow();
  });
});
