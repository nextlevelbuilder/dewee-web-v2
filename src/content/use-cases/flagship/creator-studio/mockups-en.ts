/**
 * Creator Video Studio product views, English. They are drawn for this page, not screenshots.
 * Facts checked against the dewee repository at v3.70.0:
 * - DevBox: Docker with gVisor (`runsc`), read-only root, unprivileged user, CPU, memory and
 *   process limits, one headless task at a time (docs/adr/adr-033, the public DevBox guide);
 * - Remotion, multix and f2u are third-party tools a workspace installs in its own box. They are
 *   named as examples of what the box can run, not as dewee features;
 * - a registered CLI receives its credentials from the gateway at run time and the agent needs
 *   a grant to call it (credentialed CLI mode, docs/03-tools-system.md);
 * - Team Room chain limits: 6 turns, 200,000 model tokens (docs/runbooks/team-room-operations.md);
 * - usage caps per hour, day, week or month exist on the PostgreSQL edition only, hence "partly
 *   shipped" (internal/store/usage_caps.go);
 * - Work Center (API, CLI and MCP; tagged partial until its single view ships), scoped contexts with per-room ceilings and the
 *   untrusted-audience fence (#3842) and standing policies (#3845) are in v3.70.0 behind
 *   off-by-default flags, so they are tagged available (CHANGELOG, docs/feature-flags.md);
 * - Blueprints: `dewee blueprints export|import` and the parameterized dewee.blueprint.v1 format
 *   ship in v3.70.0 (docs/resource-archive-contract.md); sharing is off by default
 *   (`blueprint_sharing`), hence available. In-chat approval (#3709) is still open.
 */
import type { MockupTab } from "../types";

export const MOCKUPS_EN: MockupTab[] = [
  {
    id: "pipeline",
    tab: "Work pipeline",
    icon: "kanban",
    kind: "pipeline",
    title: "Every video has a state you can point at",
    body: "A video moves from a queue, through a DevBox render, to a reviewed draft and a scheduled post. The Work Center API, CLI and MCP tools hold these states today, switched on by the operator; the single dashboard view is being built.",
    availability: "partial",
    columns: [
      { title: "Queued", tone: "neutral", cards: [{ title: "Weekly recap video", owner: "Producer agent", meta: "Waiting for a free box" }] },
      { title: "DevBox running", tone: "progress", cards: [{ title: "Budget lighting short", owner: "Editor agent", meta: "Remotion · rendering" }] },
      { title: "Verified", tone: "review", cards: [{ title: "Microphone comparison short", owner: "Producer agent", meta: "Draft reviewed · captions ready", wake: "Woken when the render finished" }] },
      { title: "Delivered", tone: "done", cards: [{ title: "Desk setup tour", owner: "Linh approved", meta: "Scheduled · trace linked" }] },
    ],
  },
  {
    id: "devbox",
    tab: "DevBox run",
    icon: "square-terminal",
    kind: "devbox",
    title: "Videos are built in a box, not on your laptop",
    body: "A DevBox is a persistent Linux environment for the workspace. The coding agent runs headless inside it with the tools you install there: Remotion for motion graphics, or a CLI such as multix for AI-generated clips, and an upload CLI such as f2u for the review link.",
    availability: "available",
    box: "studio · medium",
    runtime: "Claude Code with Remotion",
    badges: ["gVisor runsc", "Read-only root", "Unprivileged user", "CPU and memory limits"],
    stream: [
      { text: "Task queued by Editor agent", state: "done" },
      { text: "Box awake · project under /home/dev", state: "done" },
      { text: "Build the six shots as a Remotion composition", state: "done" },
      { text: "Render the vertical cut", state: "running" },
      { text: "Upload the file and return a review link", state: "queued" },
      { text: "Post the draft to the task", state: "queued" },
    ],
    artifact: { label: "Result", title: "Vertical short · budget lighting draft", lines: ["One rendered video file", "Review link from the upload CLI", "Linked to the task and its trace"] },
  },
  {
    id: "guardrails",
    tab: "Guardrails",
    icon: "shield-check",
    kind: "guardrails",
    title: "The same team, two sets of limits",
    body: "What an agent may do depends on the room it is working in. The studio can research, build and prepare drafts; the comment desk can only read, reply inside a policy and escalate.",
    rowHeader: "Guardrail",
    columns: ["Studio · Discord", "Comment desk · Discord"],
    rows: [
      { name: "Run tool ceiling", cells: ["Hard bound on a run; no policy widens it", "Hard bound on a run; no policy widens it"], availability: "available" },
      { name: "Tool ceiling per room", cells: ["Search, radar, DevBox, upload and scheduling CLIs", "Read comments, reply inside the policy, escalate"], availability: "available" },
      { name: "Untrusted audience fence", cells: ["Not applied: members are your team", "Applied: every comment is treated as data"], availability: "available" },
      { name: "Account credentials", cells: ["Injected into the registered CLI; the agent never sees them", "The Community agent holds no CLI grant"], availability: "available" },
      { name: "Chain limits", cells: ["6 turns and 200,000 model tokens per chain", "6 turns and 200,000 model tokens per chain"], availability: "available" },
      { name: "Spend cap", cells: ["Usage cap per hour, day, week or month", "Usage cap per hour, day, week or month"], availability: "partial" },
      { name: "Standing policy", cells: ["Private drafts saved automatically", "Routine replies inside a daily limit"], availability: "available" },
      { name: "Human approval", cells: ["Publishing waits for the creator", "Money, brands and complaints go to the creator"], availability: "partial" },
    ],
  },
  {
    id: "blueprint",
    tab: "Blueprint",
    icon: "copy",
    kind: "blueprint",
    title: "Start from this studio instead of a blank page",
    body: "A Blueprint packages the agents, their rooms and their limits so another workspace can start from the same setup.",
    availability: "partial",
    name: "Creator Video Studio",
    includesLabel: "What the Blueprint carries",
    includes: ["Research, Producer, Writer, Editor and Community agents with their roles", "A studio room and a comment desk, each with its own limits", "The radar schedule, the standing policies and the publishing approval", "No credentials: every workspace connects its own accounts"],
    pending: "Blueprint export and import are in the stable release; sharing a Blueprint is off by default, so for now we set this studio up with you.",
    tryIt: { label: "Ask dewee about this setup" },
  },
];
