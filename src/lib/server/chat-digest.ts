/**
 * The daily website-chat digest for Discord: the chat leads of the last 24 hours, composed from
 * rows already in D1. Each lead is also posted the moment it arrives; the digest is the morning
 * list that nobody has to scroll for. Conversations themselves live in the dewee console, not here.
 * Pure, so it is tested without a database; the scheduled run lives in chat-digest-run.
 */

export type DigestLead = { email: string | null; name: string | null; payload: string; created_at: string };
export type DigestData = { since: string; leads: DigestLead[] };
export type Digest = { title: string; lines: Record<string, string> };

const MAX_LEADS = 10;

/** "Website chat digest · 2026-10-08", dated in Vietnam time (the team's morning). */
export function digestTitle(now: Date): string {
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  return `Website chat digest · ${day}`;
}

export function composeDigest(data: DigestData, now: Date): Digest {
  const title = digestTitle(now);
  if (!data.leads.length) return { title, lines: { "New leads": "No chat leads in the last 24 hours." } };
  return { title, lines: { "New leads": `${data.leads.length}`, Leads: leadLines(data.leads) } };
}

type LeadPayload = { phone?: string; zalo?: string; useCase?: string; need?: string; teamSize?: string };

function leadLines(leads: DigestLead[]): string {
  const lines = leads.slice(0, MAX_LEADS).map((l) => {
    const p = parsePayload(l.payload);
    const contact = l.email ?? p.phone ?? (p.zalo ? `Zalo ${p.zalo}` : "?");
    const need = p.useCase ?? p.need; // `need` is what leads from the retired chat stored
    const parts = [l.name, contact, need && clip(need, 80), p.teamSize].filter(Boolean) as string[];
    return `• ${parts.map(escapeMarkdown).join(" · ")}`;
  });
  if (leads.length > MAX_LEADS) lines.push(`… and ${leads.length - MAX_LEADS} more in /admin`);
  return lines.join("\n");
}

function parsePayload(payload: string): LeadPayload {
  try {
    const v = JSON.parse(payload) as Record<string, unknown>;
    const s = (k: string) => (typeof v[k] === "string" && v[k] ? (v[k] as string) : undefined);
    return { phone: s("phone"), zalo: s("zalo"), useCase: s("useCase"), need: s("need"), teamSize: s("teamSize") };
  } catch {
    return {};
  }
}

const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);

/** Visitor text is shown as text: Discord Markdown characters are escaped. */
export const escapeMarkdown = (text: string) => text.replace(/([\\*_~`|>#[\]()])/g, "\\$1");
