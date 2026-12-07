/**
 * Shapes for the flagship showcase pages (/use-cases/<flagship-slug>). One scenario feeds the
 * three engine blocks: InteractiveAgentSim, ProductMockupStage and OutcomeTelemetryBoard.
 * Everything here is plain, already-localised text: a scenario is authored once per locale and
 * joined as `Bi<FlagshipScenario>`, so the blocks never see a language switch.
 *
 * Honesty rule: every step, tab and row can carry an `availability`. Anything that is not in a
 * stable dewee release must say so; the blocks render it as a visible tag, never as a footnote.
 */
import type { ChannelId } from "../types";
import type { IconName } from "~/components/ui/icon-paths";

/** `available`: in a stable release. `partial`: first parts shipped. `in-development`: not released. */
export type Availability = "available" | "partial" | "in-development";

export type Tone = "neutral" | "progress" | "review" | "done" | "blocked";
export type Status = { label: string; tone: Tone };

type StepBase = { availability?: Availability };

/** One beat of a simulated room conversation. */
export type SimStep = StepBase &
  (
    | { kind: "message"; from: "human" | "agent"; who: string; role?: string; text: string; /** e.g. "Answered without a mention" */ badge?: string }
    | { kind: "handoff"; from: string; to: string; /** the tool that carries the question, e.g. room_ask */ via: string; text: string }
    | { kind: "tool"; actor: string; title: string; lines: string[]; status: Status }
    | { kind: "receipt"; title: string; rule: string; text: string }
    | { kind: "approval"; title: string; text: string; needs: string; approve: string; deny: string; approved: string; denied: string }
    | { kind: "note"; text: string }
  );

/** One place the same agent team works: its room, the persona it wears there and what it may touch. */
export type SimSurface = {
  id: string;
  /** Tab label, e.g. "Internal · Telegram" */
  tab: string;
  channel: ChannelId;
  room: string;
  persona: { label: string; value: string };
  ceiling: { label: string; allowed: string[]; blockedLabel: string; blocked: string[]; availability?: Availability };
  steps: SimStep[];
};

export type SimScenario = { surfaces: SimSurface[] };

/** Product mockup tabs. Each kind has its own panel component under blocks/showcase/. */
export type PipelineTab = {
  kind: "pipeline";
  columns: { title: string; tone: Tone; cards: { title: string; owner: string; meta?: string; wake?: string }[] }[];
};
export type DevboxTab = {
  kind: "devbox";
  box: string;
  runtime: string;
  badges: string[];
  stream: { text: string; state: "done" | "running" | "queued" }[];
  artifact: { label: string; title: string; lines: string[] };
};
export type GuardrailsTab = {
  kind: "guardrails";
  rowHeader: string;
  columns: string[];
  rows: { name: string; cells: string[]; availability?: Availability }[];
};
export type BlueprintTab = {
  kind: "blueprint";
  name: string;
  body: string;
  includesLabel: string;
  includes: string[];
  /** Shown instead of a link while no shared Blueprint is published for this setup. */
  pending: string;
  /**
   * The remix page of this Blueprint, `/r/<slug>` (`/vi/r/<slug>` in Vietnamese). Set it only for a slug the
   * hosted app lists; never an invented one. The card renders no link without it.
   */
  clone?: { label: string; href: string };
  tryIt?: { label: string };
};
export type MockupTab = { id: string; tab: string; icon: IconName; title: string; body: string; availability?: Availability } & (
  | PipelineTab
  | DevboxTab
  | GuardrailsTab
  | BlueprintTab
);

/** One span of the illustrative trace. `start` and `width` are percentages of the whole run. */
export type TraceSpan = { name: string; detail: string; depth: 0 | 1 | 2; start: number; width: number; availability?: Availability };
export type Gauge = { label: string; bound: string; /** share of the bound used, 0–100, illustrative */ fill: number };
export type LoopNode = { title: string; body: string; availability?: Availability };
export type OutcomeRow = { deliverable: string; cadence: string; checkpoint: string; kpi: string };

export type TelemetryScenario = {
  trace: { title: string; body: string; label: string; spans: TraceSpan[]; gauges: Gauge[] };
  loop: { title: string; body: string; label: string; nodes: LoopNode[]; returns: string };
  outcomes: { title: string; body: string; columns: { deliverable: string; cadence: string; checkpoint: string; kpi: string }; rows: OutcomeRow[]; note: string };
};

type Head = { eyebrow: string; title: string; lede: string };

/** Page copy around the three blocks. Titles and ledes accept inline markup. */
export type FlagshipPageCopy = {
  meta: { title: string; description: string; crumb: string };
  hero: Head & { note: string; primary: string; secondary: string; audience: string };
  honesty: { title: string; body: string };
  sim: Head;
  mockups: Head;
  telemetry: Head;
  cta: { title: string; body: string; primary: string; secondary: string; note: string };
};

export type FlagshipScenario = { page: FlagshipPageCopy; sim: SimScenario; mockups: MockupTab[]; telemetry: TelemetryScenario };
