/**
 * Validation of the public blueprint share document (`GET /api/public/blueprints/<slug>` on the hosted app).
 *
 * `blueprint` carries the `dewee.blueprint.v1` metadata of the resource archive unchanged; `share` is what the
 * creator chose to show publicly. Everything in it was typed by a creator or produced by an agent, so it is
 * data: each string is stripped of control characters, collapsed and capped, each list is bounded, and the page
 * renders the result as text. Links are accepted only on the hosted app's own origin, and the replay only when
 * the document states it was redacted. Null means "not a document this module can trust".
 */
export const BLUEPRINT_SHARE_VERSION = 1;
export const BLUEPRINT_SCHEMA = "dewee.blueprint.v1";

export const STEP_KINDS = ["trigger", "agent", "tool", "approval", "output"] as const;
export type StepKind = (typeof STEP_KINDS)[number];
export const REPLAY_ROLES = ["user", "agent", "tool", "approval"] as const;
export type ReplayRole = (typeof REPLAY_ROLES)[number];

export interface BlueprintShare {
  slug: string;
  title: string;
  description: string;
  /** The creator's handle without the leading @, or null when the share is unattributed. */
  creator: string | null;
  tags: string[];
  families: string[];
  requires: { packages: string[]; mcpServers: string[]; devboxTools: string[] };
  /** Language the creator wrote the title and description in, when the share says so. */
  locale: "en" | "vi" | null;
  updatedAt: string | null;
  /** Absolute URL of the share's social card, on an allow-listed host. */
  ogImage: string | null;
  steps: { kind: StepKind; label: string }[];
  /** A redacted run, or empty when the share has none (or does not state that it was redacted). */
  replay: { role: ReplayRole; name: string; text: string }[];
  /** Hosted route that copies the blueprint into the visitor's workspace; null while remix is not open. */
  remixUrl: string | null;
  /** Hosted sandbox where the blueprint can be tried without an account; null while that is not open. */
  tryUrl: string | null;
}

export interface ShareTrust {
  slug: string;
  /** Origin of the hosted app; handoff links must be on it. */
  appOrigin: string;
  imageHosts: string[];
}

const isRecord = (value: unknown): value is Record<string, unknown> => Boolean(value) && typeof value === "object" && !Array.isArray(value);

/** One line of display text: no control or bidi-override characters, single spaces, at most `max` characters. */
export function cleanText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  const text = value.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]/g, " ").replace(/\s+/g, " ").trim();
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

function textList(value: unknown, maxItems: number, maxLength: number): string[] {
  if (!Array.isArray(value)) return [];
  const items = value.map((item) => cleanText(item, maxLength)).filter(Boolean);
  return [...new Set(items)].slice(0, maxItems);
}

const HANDLE = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,38}$/;
const FAMILY = /^[a-z][a-z0-9_-]{0,31}$/;

/** An https URL on the hosted app's origin, or null: a share can never send a visitor anywhere else. */
function appUrl(value: unknown, appOrigin: string): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    const dev = url.protocol === "http:" && (url.hostname === "127.0.0.1" || url.hostname === "localhost");
    return (url.protocol === "https:" || dev) && url.origin === new URL(appOrigin).origin ? url.toString() : null;
  } catch {
    return null;
  }
}

function imageUrl(value: unknown, hosts: string[]): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && hosts.includes(url.host) && /\.(png|jpe?g|webp)$/i.test(url.pathname) ? url.toString() : null;
  } catch {
    return null;
  }
}

function isoDate(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const ms = Date.parse(value);
  return Number.isNaN(ms) ? null : new Date(ms).toISOString();
}

export function parseBlueprintShare(value: unknown, trust: ShareTrust): BlueprintShare | null {
  if (!isRecord(value) || value.version !== BLUEPRINT_SHARE_VERSION || !isRecord(value.blueprint)) return null;
  const meta = value.blueprint;
  if (meta.schema !== BLUEPRINT_SCHEMA || meta.slug !== trust.slug) return null;
  const title = cleanText(meta.title, 90);
  const description = cleanText(meta.description, 320);
  if (!title || !description) return null;

  const share = isRecord(value.share) ? value.share : {};
  const capabilities = isRecord(value.capabilities) ? value.capabilities : {};
  const handoff = isRecord(value.handoff) ? value.handoff : {};
  const handle = typeof meta.creator_handle === "string" ? meta.creator_handle.replace(/^@/, "") : "";

  const steps = isRecord(share.workflow) && Array.isArray(share.workflow.steps)
    ? share.workflow.steps.filter(isRecord).flatMap((step) => {
        const kind = STEP_KINDS.find((known) => known === step.kind);
        const label = cleanText(step.label, 80);
        return kind && label ? [{ kind, label }] : [];
      }).slice(0, 12)
    : [];

  // A replay is shown only when the hosted app states it was redacted; anything else is dropped whole.
  const replay = isRecord(share.replay) && share.replay.redacted === true && Array.isArray(share.replay.lines)
    ? share.replay.lines.filter(isRecord).flatMap((line) => {
        const role = REPLAY_ROLES.find((known) => known === line.role);
        const text = cleanText(line.text, 400);
        return role && text ? [{ role, name: cleanText(line.name, 40), text }] : [];
      }).slice(0, 12)
    : [];

  return {
    slug: trust.slug,
    title,
    description,
    creator: HANDLE.test(handle) ? handle : null,
    tags: textList(meta.tags, 6, 32),
    families: textList(meta.included_families, 8, 32).filter((family) => FAMILY.test(family)),
    requires: {
      packages: textList(meta.required_packages, 12, 64),
      mcpServers: textList(meta.required_mcp_servers, 12, 64),
      devboxTools: textList(meta.required_devbox_tools, 12, 64),
    },
    locale: share.locale === "en" || share.locale === "vi" ? share.locale : null,
    updatedAt: isoDate(share.updated_at),
    ogImage: imageUrl(share.og_image_url, trust.imageHosts),
    steps,
    replay,
    remixUrl: capabilities.remix === true ? appUrl(handoff.remix_url, trust.appOrigin) : null,
    tryUrl: capabilities.try_it === true ? appUrl(handoff.try_it_url, trust.appOrigin) : null,
  };
}
