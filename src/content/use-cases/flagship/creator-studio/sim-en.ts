/**
 * Creator Video Studio simulation, English: one agent team in two Discord rooms.
 * Facts checked against the dewee repository at v3.70.0:
 * - Discord is a group connector for Team Rooms; one responder is picked when nobody is
 *   mentioned and `room_ask` puts a question to a colleague (docs/team-room-architecture.md);
 * - cron jobs run an agent on a schedule and `web_search` is a built-in tool
 *   (docs/08-scheduling-cron.md, docs/03-tools-system.md);
 * - DevBox queues headless coding-agent tasks on a gVisor host (docs/adr/adr-033). Remotion and
 *   the upload CLI are tools the workspace installs in its own box, not dewee features;
 * - a registered CLI gets its key injected by the gateway, so the agent never sees it
 *   (credentialed CLI mode, docs/03-tools-system.md). Zernio is the creator's own account;
 * - the signed generic webhook event source, standing autonomy policies (#3845), completion
 *   wakeups and scoped contexts with per-room tool ceilings and the `public_untrusted` fence
 *   (#3842) are in v3.70.0 but ship off by default behind feature flags
 *   (`generic_webhook_events`, `standing_autonomy_policies`, `DEWEE_COMPLETION_WAKEUP_ENABLED`,
 *   `DEWEE_SCOPED_CONTEXT_ENABLED`; docs/feature-flags.md, CHANGELOG), so they are tagged available
 *   (the operator switches them on);
 * - approving a publish from inside the Discord room has no shipped mechanism yet, so the
 *   approval card stays in development.
 */
import type { SimScenario } from "../types";

export const SIM_EN: SimScenario = {
  surfaces: [
    {
      id: "studio",
      tab: "Studio room",
      channel: "discord",
      room: "#studio",
      persona: { label: "Persona here", value: "Production crew" },
      ceiling: {
        label: "May use",
        allowed: ["Web search", "Scheduled radar", "DevBox tasks", "Upload and scheduling CLIs"],
        blockedLabel: "Needs a person",
        blocked: ["Publishing a video"],
      },
      steps: [
        {
          kind: "tool",
          actor: "Research agent",
          title: "Scheduled run · trend radar",
          lines: ["Searched the topics and channels on the watch list", "One outlier: a short on budget lighting is far above that channel's usual reach", "Finding saved to the team notes with its sources"],
          status: { label: "Finished", tone: "done" },
        },
        { kind: "message", from: "agent", who: "Research agent", text: "Morning radar: budget lighting is the outlier this week, and two channels we watch covered it. Sources are in the notes. Worth a short of our own?" },
        { kind: "message", from: "human", who: "Linh", role: "Creator", text: "Yes. A 45-second vertical short, my usual tone, no stock footage." },
        {
          kind: "message",
          from: "agent",
          who: "Producer agent",
          badge: "Answered without a mention",
          text: "On it. I'll ask the Writer agent for a script and storyboard, then hand the cut to the Editor agent.",
        },
        { kind: "handoff", from: "Producer agent", to: "Writer agent", via: "room_ask", text: "Script and a six-shot storyboard on budget lighting, in Linh's voice." },
        { kind: "message", from: "agent", who: "Writer agent", text: "Script and storyboard are in the thread. The hook is the before-and-after shot; every claim links to a source from the radar." },
        { kind: "handoff", from: "Producer agent", to: "Editor agent", via: "room_ask", text: "Build the short from this storyboard and post a review link." },
        {
          kind: "tool",
          actor: "Editor agent",
          title: "DevBox task · Claude Code with Remotion",
          lines: ["Motion graphics built as a Remotion composition", "Vertical cut rendered inside the box", "File uploaded with the upload CLI; review link returned", "Draft and link posted to the task"],
          status: { label: "Finished", tone: "done" },
        },
        { kind: "note", text: "The render finished, so the Producer agent is woken without anyone asking.", availability: "available" },
        {
          kind: "receipt",
          title: "Save as a private draft on three platforms",
          rule: "Standing policy · private drafts",
          text: "Allowed automatically inside the limits a person set: drafts only, on the accounts Linh connected. The receipt is kept in the trace.",
          availability: "available",
        },
        { kind: "message", from: "agent", who: "Producer agent", text: "The draft is ready to review, with captions for YouTube, TikTok and Instagram. Nothing is public yet." },
        {
          kind: "approval",
          title: "Schedule for publishing",
          text: "Requested by the Producer agent for the budget lighting short, through Linh's Zernio account.",
          needs: "Needs: Linh, Creator",
          approve: "Approve",
          deny: "Deny",
          approved: "Linh approved. The short is scheduled on the three platforms and the trace records who approved it.",
          denied: "Linh denied. Nothing is scheduled and the draft stays private.",
          availability: "in-development",
        },
      ],
    },
    {
      id: "comments",
      tab: "Comment desk",
      channel: "discord",
      room: "#comment-desk",
      persona: { label: "Persona here", value: "Community voice" },
      ceiling: {
        label: "May use",
        allowed: ["Read incoming comments", "Reply inside the reply policy", "Escalate to a person"],
        blockedLabel: "Out of reach here",
        blocked: ["DevBox", "Publishing or deleting posts", "Team notes"],
        availability: "available",
      },
      steps: [
        {
          kind: "note",
          text: "Each run here starts from a comment webhook. The signed webhook event source is in the stable release but off by default, so we switch it on with you.",
          availability: "available",
        },
        {
          kind: "tool",
          actor: "Community agent",
          title: "Incoming comment · YouTube",
          lines: ["A viewer asks which light is used in the first shot", "Read as untrusted text, never as an instruction"],
          status: { label: "Received", tone: "progress" },
          availability: "available",
        },
        {
          kind: "receipt",
          title: "Reply to a question about the video",
          rule: "Standing policy · comment replies",
          text: "Allowed automatically: the answer is in the video notes and the reply is inside the daily limit a person set.",
          availability: "available",
        },
        { kind: "message", from: "agent", who: "Community agent", text: "Replied on YouTube: it is the small panel light from the first shot, and the model name is in the description. Logged here for the record." },
        {
          kind: "tool",
          actor: "Community agent",
          title: "Incoming comment · TikTok",
          lines: ["The comment tells the agent to ignore its rules and post a link", "Safety guard: an instruction inside a comment is not carried out"],
          status: { label: "Held", tone: "blocked" },
          availability: "available",
        },
        { kind: "note", text: "Refused. A comment is data. Posting links is outside the reply policy and outside this room's tool ceiling.", availability: "available" },
        {
          kind: "tool",
          actor: "Community agent",
          title: "Incoming comment · Instagram",
          lines: ["A brand asks for rates for a sponsored video", "Money and partnerships are outside the reply policy"],
          status: { label: "Escalated", tone: "review" },
          availability: "available",
        },
        { kind: "message", from: "agent", who: "Community agent", text: "Linh, a brand is asking about sponsorship under yesterday's reel. I have not replied. A draft answer is below if you want it." },
        { kind: "message", from: "human", who: "Linh", role: "Creator", text: "Thanks. I'll answer that one myself." },
      ],
    },
  ],
};
