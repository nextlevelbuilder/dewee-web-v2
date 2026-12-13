/**
 * Creator Video Studio telemetry, English: the trace, the improvement loop and what a creator
 * gets. Facts checked against the dewee repository at v3.70.0:
 * - every loop iteration is recorded as spans: model calls, tool calls, tokens and cost
 *   (docs/10-tracing-observability.md);
 * - approvals are durable records and Team Room deliveries keep their state and reason code,
 *   but one causal trace across both is still being joined up, hence "partly shipped";
 * - the optimizer has observe, suggest, auto_safe and auto_canary modes with canary and
 *   rollback (internal/optimizer/), and the site roadmap lists it as first parts shipped;
 * - `record_outcome` (#3846) ships in v3.70.0 behind the off-by-default `external_outcomes` flag
 *   (docs/feature-flags.md), hence available; playbook distillation is not released.
 * Views, retention and click-through rate appear as KPI categories only. The outcomes table
 * carries no figures on purpose.
 */
import type { TelemetryScenario } from "../types";

export const TELEMETRY_EN: TelemetryScenario = {
  trace: {
    title: "One video, from idea to scheduled post",
    body: "Each step of the budget lighting short leaves a span, so you can see what was researched, what was rendered and who approved the post.",
    label: "Illustrative trace of one run as a waterfall of spans",
    spans: [
      { name: "Run", detail: "Producer agent takes the brief", depth: 0, start: 0, width: 100, availability: "available" },
      { name: "Model", detail: "Plan, script and storyboard", depth: 1, start: 2, width: 16, availability: "available" },
      { name: "Tool · DevBox", detail: "Composition, render, upload", depth: 1, start: 18, width: 44, availability: "available" },
      { name: "Policy · approval", detail: "Draft allowed, publishing approved", depth: 1, start: 62, width: 16, availability: "partial" },
      { name: "Delivery", detail: "Scheduled and reported in the room", depth: 1, start: 78, width: 14, availability: "partial" },
      { name: "record_outcome", detail: "Platform results reported back later", depth: 2, start: 92, width: 8, availability: "available" },
    ],
    gauges: [
      { label: "Time", bound: "Bounded by the turn timeout", fill: 64 },
      { label: "Tokens", bound: "Bounded by the chain's token limit", fill: 37 },
      { label: "Budget", bound: "Bounded by the workspace usage cap", fill: 28 },
    ],
  },
  loop: {
    title: "Results come back and change the next video",
    body: "Publishing is not the end of the record. How the video performed is the evidence the next script is judged on.",
    label: "The improvement loop, in order",
    nodes: [
      { title: "Publish", body: "The approved short goes out on schedule and the trace is closed.", availability: "available" },
      { title: "record_outcome", body: "On a schedule you set, platform results are reported against the run: views, retention and click-through rate.", availability: "available" },
      { title: "Optimizer", body: "Proposed changes to an agent are replayed on saved examples and approved before they go live.", availability: "partial" },
      { title: "Canary and rollback", body: "An approved change runs on a share of live work first and is rolled back if it regresses.", availability: "partial" },
      { title: "Playbook", body: "Hooks and formats that keep working are written down as a playbook the studio's agents share.", availability: "in-development" },
    ],
    returns: "Back to the next video",
  },
  outcomes: {
    title: "What the studio delivers, and what you measure",
    body: "These are the deliverables of this setup and the KPI categories creators usually track against them. We print no customer figures here.",
    columns: { deliverable: "Deliverable", cadence: "Cadence", checkpoint: "Person in the loop", kpi: "KPI category you track" },
    rows: [
      { deliverable: "Trend, outlier and competitor radar with sources", cadence: "Daily", checkpoint: "Creator picks what to make", kpi: "Ideas accepted against ideas proposed" },
      { deliverable: "Scripts and storyboards in your voice", cadence: "Per video", checkpoint: "Creator edits or approves the script", kpi: "Revision rounds per script" },
      { deliverable: "Rendered drafts with a review link", cadence: "Per video", checkpoint: "Creator reviews every cut", kpi: "Time from idea to draft" },
      { deliverable: "Scheduled posts on each platform", cadence: "When approved", checkpoint: "Creator approves each post", kpi: "Views, retention and click-through rate" },
      { deliverable: "Comment replies inside the reply policy", cadence: "As comments arrive", checkpoint: "Sensitive comments go to the creator", kpi: "Reply time and share escalated" },
      { deliverable: "Results summary in the studio room", cadence: "Daily", checkpoint: "Creator reads and redirects", kpi: "Audience growth against plan" },
    ],
    note: "Categories, not promises. Your numbers depend on your niche, your audience and how much you let the agents do.",
  },
};
