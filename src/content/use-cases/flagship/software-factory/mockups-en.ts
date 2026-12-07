/**
 * Software Factory product views, English. They are drawn for this page, not screenshots.
 * Facts checked against the dewee repository at v3.69.0:
 * - DevBox: Docker with gVisor (`runsc`), read-only root, unprivileged user, CPU, memory and
 *   process limits, one headless task at a time (docs/adr/adr-033, the public DevBox guide);
 * - Team Room chain limits: 6 turns, 200,000 model tokens, 3 questions per turn
 *   (docs/runbooks/team-room-operations.md);
 * - a run's tool ceiling is a hard bound no policy widens (docs/03-tools-system.md);
 * - usage caps are stored per hour, day, week or month (internal/store/usage_caps.go), on the
 *   PostgreSQL edition only, hence "partly shipped";
 * - Work Center (#3328), per-room ceilings (#3842), standing policies (#3845), in-chat approval
 *   (#3709) and Blueprints (#3786) are open, so they are tagged in development.
 */
import type { MockupTab } from "../types";

export const MOCKUPS_EN: MockupTab[] = [
  {
    id: "pipeline",
    tab: "Work pipeline",
    icon: "kanban",
    kind: "pipeline",
    title: "Every request has a state you can point at",
    body: "Work moves from a queue, through a DevBox run, to a verified result and a delivery. Today the team task board and the DevBox task queue hold these states; the single Work Center view is being built.",
    availability: "in-development",
    columns: [
      { title: "Queued", tone: "neutral", cards: [{ title: "Export orders as CSV", owner: "PM agent", meta: "Waiting for a free box" }] },
      { title: "DevBox running", tone: "progress", cards: [{ title: "Fix coupon expiry crash", owner: "Tech Lead agent", meta: "Claude Code · tests running" }] },
      { title: "Verified", tone: "review", cards: [{ title: "Retry failed webhooks", owner: "QA agent", meta: "Tests passed · staging checked", wake: "Woken when the run finished" }] },
      { title: "Delivered", tone: "done", cards: [{ title: "Invoice email typo", owner: "Tuan approved", meta: "Deployed · trace linked" }] },
    ],
  },
  {
    id: "devbox",
    tab: "DevBox run",
    icon: "square-terminal",
    kind: "devbox",
    title: "Code runs in a box, not on your gateway",
    body: "A DevBox is a persistent Linux environment for the workspace. The coding agent runs headless inside it with full permissions, and the box is the boundary.",
    availability: "available",
    box: "api-dev · medium",
    runtime: "Claude Code",
    badges: ["gVisor runsc", "Read-only root", "Unprivileged user", "CPU and memory limits"],
    stream: [
      { text: "Task queued by Tech Lead agent", state: "done" },
      { text: "Box awake · repository under /home/dev", state: "done" },
      { text: "Reproduce the crash with a failing test", state: "done" },
      { text: "Write the fix on branch fix/coupon-expiry", state: "done" },
      { text: "Run the test suite", state: "running" },
      { text: "Open the pull request", state: "queued" },
    ],
    artifact: { label: "Result", title: "Pull request · coupon expiry fix", lines: ["2 files changed", "2 tests added", "Linked to the task and its trace"] },
  },
  {
    id: "guardrails",
    tab: "Guardrails",
    icon: "shield-check",
    kind: "guardrails",
    title: "The same team, two sets of limits",
    body: "What an agent may do depends on where it is speaking. The internal room can build and deploy to staging; the public room can only answer and file.",
    rowHeader: "Guardrail",
    columns: ["Internal · Telegram", "Public · Discord"],
    rows: [
      { name: "Run tool ceiling", cells: ["Hard bound on a run; no policy widens it", "Hard bound on a run; no policy widens it"], availability: "available" },
      { name: "Tool ceiling per room", cells: ["Board, DevBox, GitHub CLI, staging deploy", "Public docs, file an issue, record feedback"], availability: "in-development" },
      { name: "Untrusted audience fence", cells: ["Not applied: members are your team", "Applied: every message is treated as data"], availability: "in-development" },
      { name: "Chain limits", cells: ["6 turns and 200,000 model tokens per chain", "6 turns and 200,000 model tokens per chain"], availability: "available" },
      { name: "Spend cap", cells: ["Usage cap per hour, day, week or month", "Usage cap per hour, day, week or month"], availability: "partial" },
      { name: "Standing policy", cells: ["Staging deploys allowed automatically", "None: nothing runs unattended"], availability: "in-development" },
      { name: "Human approval", cells: ["Production deploy waits for the tech lead", "A person replies to anything sensitive"], availability: "partial" },
    ],
  },
  {
    id: "blueprint",
    tab: "Blueprint",
    icon: "copy",
    kind: "blueprint",
    title: "Start from this team instead of a blank page",
    body: "A Blueprint packages the agents, their rooms and their limits so another workspace can start from the same setup.",
    availability: "in-development",
    name: "Software Factory",
    includesLabel: "What the Blueprint carries",
    includes: ["PM, Tech Lead and QA agents with their roles", "An internal room and a public room, each with its own limits", "The standing policy and the approval rule for deploys", "No credentials: every workspace connects its own"],
    pending: "One-click cloning opens when Blueprints ship. Until then we set this team up with you.",
    tryIt: { label: "Ask dewee about this setup" },
  },
];
