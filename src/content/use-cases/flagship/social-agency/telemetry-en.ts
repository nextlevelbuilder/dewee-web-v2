/**
 * Social Media Agency telemetry, English: the trace, the improvement loop and what an agency gets.
 * Facts checked against the dewee repository at v3.70.0:
 * - every loop iteration is recorded as spans: model calls, tool calls, tokens and cost
 *   (docs/10-tracing-observability.md);
 * - approvals are durable records and Team Room deliveries keep their state and reason code,
 *   but one causal trace across both is still being joined up, hence "partly shipped";
 * - the optimizer has observe, suggest, auto_safe and auto_canary modes with canary and
 *   rollback (internal/optimizer/), and the site roadmap lists it as first parts shipped;
 * - `record_outcome` (#3846) ships in v3.70.0 dark behind `external_outcomes`, an operator flag,
 *   hence "available"; playbook distillation is not released.
 * The outcomes table lists categories only. It carries no customer numbers on purpose.
 */
import type { TelemetryScenario } from "../types";

export const TELEMETRY_EN: TelemetryScenario = {
  trace: {
    title: "One calendar, from brief to published post",
    body: "Each step of the monthly calendar leaves a span, so an account manager can see who drafted, who approved and what went out, without scrolling a chat.",
    label: "Illustrative trace of one run as a waterfall of spans",
    spans: [
      { name: "Run", detail: "Planner agent takes the brief", depth: 0, start: 0, width: 100, availability: "available" },
      { name: "Model", detail: "Plan the month and ask a colleague", depth: 1, start: 2, width: 12, availability: "available" },
      { name: "Tool · drafts", detail: "Captions and image options", depth: 1, start: 14, width: 34, availability: "available" },
      { name: "Policy · approval", detail: "Client signs off, scheduling allowed", depth: 1, start: 48, width: 20, availability: "partial" },
      { name: "Delivery", detail: "Posts queued, both rooms told", depth: 1, start: 68, width: 16, availability: "partial" },
      { name: "record_outcome", detail: "Reach and engagement reported back", depth: 2, start: 86, width: 12, availability: "available" },
    ],
    gauges: [
      { label: "Time", bound: "Bounded by the turn timeout", fill: 52 },
      { label: "Tokens", bound: "Bounded by the chain's token limit", fill: 37 },
      { label: "Budget", bound: "Bounded by the workspace usage cap", fill: 19 },
    ],
  },
  loop: {
    title: "Results come back and shape next week's calendar",
    body: "Publishing is not the end of the record. How the audience responded is the evidence the next calendar is judged on.",
    label: "The improvement loop, in order",
    nodes: [
      { title: "Publish", body: "Signed-off posts go out through the scheduler and the trace is closed.", availability: "available" },
      { title: "record_outcome", body: "On a schedule the agency sets, outside results are reported against the posts that caused them: reach, engagement and how fast comments were answered.", availability: "available" },
      { title: "Optimizer", body: "Proposed changes to an agent are replayed on saved examples and approved before they go live.", availability: "partial" },
      { title: "Canary and rollback", body: "An approved change runs on a share of live traffic first and is rolled back if it regresses.", availability: "partial" },
      { title: "Playbook", body: "What keeps working for a client is written down as a playbook that client's agents share.", availability: "in-development" },
    ],
    returns: "Back to next week's calendar",
  },
  outcomes: {
    title: "What the agency gets, and what you measure",
    body: "These are the deliverables of this setup and the KPI categories agencies usually track against them. We print no customer figures here.",
    columns: { deliverable: "Deliverable", cadence: "Cadence", checkpoint: "Person in the loop", kpi: "KPI category you track" },
    rows: [
      { deliverable: "A content calendar with captions and image options", cadence: "Monthly, adjusted weekly", checkpoint: "The client signs off before scheduling", kpi: "Posts delivered against plan" },
      { deliverable: "Posts adapted per platform and queued in the scheduler", cadence: "Per approved post", checkpoint: "Account manager spot-checks the queue", kpi: "Publishing consistency" },
      { deliverable: "Replies to comments and inbox questions", cadence: "As messages arrive", checkpoint: "Answers come from knowledge the client approved", kpi: "First response time" },
      { deliverable: "Escalations with the thread and a summary", cadence: "As they happen", checkpoint: "Account manager owns every sensitive case", kpi: "Time to resolution" },
      { deliverable: "A performance report for each client", cadence: "Weekly", checkpoint: "Account manager reads it before the client does", kpi: "Reach and engagement rate" },
      { deliverable: "A workspace for each new client", cadence: "When a client is signed", checkpoint: "Agency owner approves each one", kpi: "Time from signing to first calendar" },
    ],
    note: "Categories, not promises. Your numbers depend on your clients, their audiences and how much you let the agents do.",
  },
};
