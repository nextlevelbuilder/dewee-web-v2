/**
 * Software Factory telemetry, English: the trace, the improvement loop and what a team gets.
 * Facts checked against the dewee repository at v3.70.0 (stable):
 * - every loop iteration is recorded as spans: model calls, tool calls, tokens and cost
 *   (docs/10-tracing-observability.md);
 * - approvals are durable records and Team Room deliveries keep their state and reason code,
 *   but one causal trace across both is still being joined up, hence "partly shipped";
 * - the optimizer has observe, suggest, auto_safe and auto_canary modes with canary and
 *   rollback (internal/optimizer/), and the site roadmap lists it as first parts shipped;
 * - `record_outcome` (#3846) ships in v3.70.0 behind `external_outcomes` (off by default);
 *   playbook distillation is not released.
 * The outcomes table lists categories only. It carries no customer numbers on purpose.
 */
import type { TelemetryScenario } from "../types";

export const TELEMETRY_EN: TelemetryScenario = {
  trace: {
    title: "One run, from request to result",
    body: "Each step of the coupon fix leaves a span, so a reviewer can follow cause and effect instead of reading a chat log backwards.",
    label: "Illustrative trace of one run as a waterfall of spans",
    spans: [
      { name: "Run", detail: "PM agent takes the report", depth: 0, start: 0, width: 100, availability: "available" },
      { name: "Model", detail: "Plan and ask a colleague", depth: 1, start: 2, width: 14, availability: "available" },
      { name: "Tool · DevBox", detail: "Fix, tests, pull request", depth: 1, start: 16, width: 46, availability: "available" },
      { name: "Policy · approval", detail: "Staging allowed, production approved", depth: 1, start: 62, width: 18, availability: "partial" },
      { name: "Delivery", detail: "Deploy and reply in the room", depth: 1, start: 80, width: 12, availability: "partial" },
      { name: "record_outcome", detail: "Result reported back later", depth: 2, start: 92, width: 8, availability: "available" },
    ],
    gauges: [
      { label: "Time", bound: "Bounded by the turn timeout", fill: 58 },
      { label: "Tokens", bound: "Bounded by the chain's token limit", fill: 41 },
      { label: "Budget", bound: "Bounded by the workspace usage cap", fill: 23 },
    ],
  },
  loop: {
    title: "Results come back and change the next run",
    body: "Delivery is not the end of the record. What happened afterwards is the evidence the next change is judged on.",
    label: "The improvement loop, in order",
    nodes: [
      { title: "Deliver", body: "The fix is deployed and the trace is closed.", availability: "available" },
      { title: "record_outcome", body: "An outside result is reported against the run: did the fix hold, was the pull request reverted.", availability: "available" },
      { title: "Optimizer", body: "Proposed changes to an agent are replayed on saved examples and approved before they go live.", availability: "partial" },
      { title: "Canary and rollback", body: "An approved change runs on a share of live traffic first and is rolled back if it regresses.", availability: "partial" },
      { title: "Playbook", body: "What keeps working is written down as a playbook the team's agents share.", availability: "in-development" },
    ],
    returns: "Back to the next run",
  },
  outcomes: {
    title: "What the team gets, and what you measure",
    body: "These are the deliverables of this setup and the KPI categories teams usually track against them. We print no customer figures here.",
    columns: { deliverable: "Deliverable", cadence: "Cadence", checkpoint: "Person in the loop", kpi: "KPI category you track" },
    rows: [
      { deliverable: "Triaged bug reports with reproduction steps", cadence: "As reports arrive", checkpoint: "Tech lead reviews priorities", kpi: "Time from report to triage" },
      { deliverable: "Pull requests with tests, run in a DevBox", cadence: "Per task", checkpoint: "An engineer reviews and merges", kpi: "Review time per pull request" },
      { deliverable: "Staging deploys with a receipt", cadence: "Per merged fix", checkpoint: "Standing policy set by a person", kpi: "Deploy frequency" },
      { deliverable: "Production releases", cadence: "When approved", checkpoint: "Tech lead approves each one", kpi: "Change failure rate" },
      { deliverable: "Community answers and filed issues", cadence: "As questions arrive", checkpoint: "Team replies to sensitive threads", kpi: "First response time" },
      { deliverable: "Delivery summary in the team room", cadence: "Weekly", checkpoint: "Lead reads and redirects", kpi: "Work delivered against plan" },
    ],
    note: "Categories, not promises. Your numbers depend on your codebase, your reviewers and how much you let the agents do.",
  },
};
