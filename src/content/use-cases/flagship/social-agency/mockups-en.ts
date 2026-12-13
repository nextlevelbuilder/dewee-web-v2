/**
 * Social Media Agency product views, English. They are drawn for this page, not screenshots.
 * Facts checked against the dewee repository at v3.70.0:
 * - tenants are isolated from each other: data, credentials, memory and workspace files
 *   (docs/09-security.md), which is what "a workspace per client" stands on;
 * - the input guard scans inbound messages for six injection patterns and logs, warns or
 *   blocks as configured (docs/09-security.md);
 * - a run's tool ceiling is a hard bound no policy widens (docs/03-tools-system.md);
 * - usage caps are stored per hour, day, week or month (internal/store/usage_caps.go), on the
 *   PostgreSQL edition only, hence "partly shipped";
 * - Work Center, per-room ceilings and the untrusted-audience fence (scoped contexts, #3842),
 *   standing policies (#3845) and FamilyBlueprint export/import ship in v3.70.0 dark, behind
 *   default-off flags an operator turns on, so ceilings, fence and policies are tagged available;
 *   Work Center and Blueprints stay partly shipped because parts of each are not released. Approving inside a group room (#3709)
 *   and creating a client workspace straight from a Blueprint (#3786) are not released. The
 *   one-minute figure is the design target named in #3786, not a measurement, and the card says so.
 */
import type { MockupTab } from "../types";

export const MOCKUPS_EN: MockupTab[] = [
  {
    id: "pipeline",
    tab: "Content calendar",
    icon: "calendar-check",
    kind: "pipeline",
    title: "Every post has a state you can point at",
    body: "A post moves from a draft, through the client's sign-off, into the scheduler and then into the weekly report. The first parts of Work Center, task states and an attention inbox, are in the stable release but off by default; the single view is being built.",
    availability: "partial",
    columns: [
      { title: "Drafted", tone: "neutral", cards: [{ title: "Behind the scenes: the oven at dawn", owner: "Creative agent", meta: "Caption and three image options" }] },
      { title: "Client review", tone: "review", cards: [{ title: "Mid-autumn pre-orders open", owner: "Waiting for Thao", meta: "Facebook, Instagram, Threads, X" }] },
      { title: "Scheduled", tone: "progress", cards: [{ title: "Customer photo of the week", owner: "Planner agent", meta: "Queued in the scheduler", wake: "Woken when the client signed off" }] },
      { title: "Published", tone: "done", cards: [{ title: "The new pandan flavour", owner: "Thao approved", meta: "Published · in this week's report" }] },
    ],
  },
  {
    id: "guardrails",
    tab: "Guardrails",
    icon: "shield-check",
    kind: "guardrails",
    title: "One team, three sets of limits",
    body: "What an agent may do depends on where it is speaking. The agency room can draft and schedule, the client room can review and approve, and the public page can only answer and hand off.",
    rowHeader: "Guardrail",
    columns: ["Agency · Telegram", "Client · Discord", "Audience · Pancake"],
    rows: [
      { name: "Workspace per client", cells: ["Separate data, credentials and memory for each client", "Only this client's material", "Only this client's pages"], availability: "available" },
      { name: "Input guard", cells: ["Inbound messages scanned for injection patterns", "Inbound messages scanned for injection patterns", "Comments and inbox messages scanned for injection patterns"], availability: "available" },
      { name: "Tool ceiling per room", cells: ["Drafting, image generation, scheduler, reports", "Calendar and reports: read and approve", "Approved answers, replies, handoff"], availability: "available" },
      { name: "Untrusted audience fence", cells: ["Not applied: members are your team", "Not applied: members are the client's team", "Applied: every comment and message is treated as data"], availability: "available" },
      { name: "Spend cap", cells: ["Usage cap per hour, day, week or month", "Usage cap per hour, day, week or month", "Usage cap per hour, day, week or month"], availability: "partial" },
      { name: "Standing policy", cells: ["Scheduling posts the client signed off", "None: every calendar waits for sign-off", "None: sensitive cases go to a person"], availability: "available" },
      { name: "Human approval", cells: ["The owner approves each new client workspace", "The client signs off each calendar", "Complaints and refunds go to the account manager"], availability: "partial" },
    ],
  },
  {
    id: "blueprint",
    tab: "Blueprint",
    icon: "copy",
    kind: "blueprint",
    title: "A new client starts from the same team",
    body: "A parameterised Blueprint packages the team, so each new client becomes a separate workspace built from the same setup. The design target is a new client workspace in about a minute. It has not been measured, because creating a workspace straight from a Blueprint is not released. Blueprint export and import are in the stable release, off by default.",
    availability: "partial",
    name: "Social Agency",
    includesLabel: "What the Blueprint carries",
    includes: [
      "Planner, Creative and Community agents with their roles",
      "An agency room, a client room and the page's comments and inbox, each with its own limits",
      "Parameters per client: brand name, platforms, posting rhythm and who signs off",
      "The weekly report schedule and the handoff rule",
      "No credentials and no client data: every workspace connects its own",
    ],
    pending: "One-click cloning opens when that step ships. Until then we set up each client workspace with you.",
    tryIt: { label: "Ask dewee about this setup" },
  },
];
