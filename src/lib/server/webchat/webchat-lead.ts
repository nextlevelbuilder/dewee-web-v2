/**
 * Leads captured by the website chat agent (POST /api/chat/lead).
 *
 * The agent cannot write to our database: it asks the page to run the `capture_lead` page action,
 * the widget shows the visitor exactly what will be sent and asks them to confirm, and only then
 * the page posts here. So every stored chat lead is something the visitor approved, and consent
 * is required. Rows land in the same `leads` table (kind 'chat') the admin, the API (`leads:read`)
 * and the daily digest already read, so sales has one place to look. Like contact-form leads, each
 * one is also posted to Discord and emailed to the team inbox, whichever of the two is configured.
 */
import { z } from "zod";
import { EMAIL_RE, notifyTeam } from "../notify";
import { TEAM_INBOX } from "../lead-mail";
import { escapeHtml, sendResendEmail } from "../resend-mailer";
import { parseJsonObject, rateLimitKey, readCount, sameHost, writeCount, RATE_LIMIT } from "../leads";

const MAX_BODY_BYTES = 8 * 1024;
const line = (max: number) => z.string().trim().max(max).optional().transform((v) => v || undefined);

const PHONE = /^[+()0-9 .-]{6,40}$/;
/** Trimmed first, so blank or whitespace-only input counts as not given rather than invalid. */
const optionalMatch = (max: number, re: RegExp) =>
  z.preprocess((v) => (typeof v === "string" ? v.trim() || undefined : v), z.string().max(max).regex(re).optional());

/**
 * A lead needs one way to reach the visitor: email, phone or Zalo. Many Vietnamese visitors would
 * rather leave a phone or Zalo number than an email, and a lead without email is still worth a call.
 */
export const chatLeadSchema = z.object({
  email: z.preprocess((v) => (typeof v === "string" ? v.trim().toLowerCase() || undefined : v), z.string().max(254).regex(EMAIL_RE).optional()),
  name: line(120),
  phone: optionalMatch(40, PHONE),
  zalo: optionalMatch(40, PHONE),
  company: line(160),
  useCase: line(1000),
  teamSize: line(40),
  plan: line(40),
  consent: z.literal(true),
  locale: z.enum(["en", "vi"]).default("en"),
  page: z.string().max(200).regex(/^\/(?!\/)[^\s]*$/).optional(),
  conversationId: z.string().max(120).regex(/^[A-Za-z0-9:_-]+$/).optional(),
}).strict().refine((l) => l.email || l.phone || l.zalo, { message: "contact_required" });

export type ChatLead = z.infer<typeof chatLeadSchema>;

type Reply = { ok: true } | { ok: false; error: string };
const json = (body: Reply, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

/** What goes in `leads.payload`: everything except the columns `leads` already has. */
export function chatLeadPayload(lead: ChatLead) {
  return { via: "webchat", phone: lead.phone, zalo: lead.zalo, useCase: lead.useCase, teamSize: lead.teamSize, plan: lead.plan, page: lead.page, conversationId: lead.conversationId, consent: true, consentAt: new Date().toISOString() };
}

export async function handleChatLead(request: Request, env: Env, ctx?: { waitUntil(p: Promise<unknown>): void }): Promise<Response> {
  if (request.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);
  // Only our own pages post here; a browser always sends Origin on a cross-site POST.
  const origin = request.headers.get("origin");
  if (!origin || !sameHost(origin, request.url)) return json({ ok: false, error: "forbidden_origin" }, 403);
  if ((request.headers.get("content-type") ?? "").split(";")[0].trim() !== "application/json") return json({ ok: false, error: "unsupported_media_type" }, 415);
  const body = await request.text();
  if (body.length > MAX_BODY_BYTES) return json({ ok: false, error: "payload_too_large" }, 413);

  const parsed = chatLeadSchema.safeParse(parseJsonObject(body) ?? {});
  if (!parsed.success) {
    // The agent reads this error, so a missing contact gets its own code it can act on.
    const noContact = parsed.error.issues.some((i) => i.message === "contact_required");
    return json({ ok: false, error: noContact ? "contact_required" : "invalid" }, 400);
  }
  const lead = parsed.data;

  // Shares the contact form's per-IP budget so the chat is not a side door around it.
  const key = await rateLimitKey(request);
  const attempts = await readCount(env.KV, key);
  if (attempts >= RATE_LIMIT.max) return json({ ok: false, error: "rate_limited" }, 429);
  await writeCount(env.KV, key, attempts + 1);

  try {
    await env.DB.prepare("INSERT INTO leads (kind, email, name, company, locale, source, payload) VALUES ('chat', ?1, ?2, ?3, ?4, 'webchat', ?5)")
      .bind(lead.email ?? null, lead.name ?? null, lead.company ?? null, lead.locale, JSON.stringify(chatLeadPayload(lead)))
      .run();
  } catch (err) {
    console.error("chat lead insert failed", err instanceof Error ? err.message : err);
    return json({ ok: false, error: "server_error" }, 500);
  }

  const who = [lead.name, lead.company].filter(Boolean).join(" · ") || lead.email || lead.phone || lead.zalo || "visitor";
  const fields = {
    Email: lead.email, Name: lead.name, Phone: lead.phone, Zalo: lead.zalo, Company: lead.company, "Use case": lead.useCase,
    "Team size": lead.teamSize, Plan: lead.plan, Page: lead.page, Locale: lead.locale,
  };
  const warn = (what: string) => (err: unknown) => console.warn(`chat lead ${what} failed`, err instanceof Error ? err.message : err);
  const notify = Promise.all([
    notifyTeam(env, `Chat lead: ${who}`, fields).catch(warn("notify")),
    env.RESEND_API_KEY ? sendResendEmail(env, chatLeadMail(env.ENVIRONMENT, who, lead.email, fields)).catch(warn("mail")) : undefined,
  ]);
  if (ctx) ctx.waitUntil(notify); else await notify;
  return json({ ok: true }, 200);
}

/** The team-inbox copy of a chat lead; replies go straight to the visitor when they left an email. */
export function chatLeadMail(environment: string | undefined, who: string, email: string | undefined, fields: Record<string, string | undefined>) {
  const prefix = environment && environment !== "production" ? `[${environment}] ` : "";
  const rows = Object.entries(fields).filter((e): e is [string, string] => Boolean(e[1]));
  return {
    to: [TEAM_INBOX],
    ...(email ? { replyTo: email } : {}),
    subject: `${prefix}Chat lead: ${who}`.slice(0, 200),
    text: rows.map(([k, v]) => `${k}: ${v}`).join("\n"),
    html: `<table cellpadding="6" style="border-collapse:collapse;font:14px/1.5 system-ui,sans-serif">${rows
      .map(([k, v]) => `<tr><th align="left" valign="top">${escapeHtml(k)}</th><td style="white-space:pre-wrap">${escapeHtml(v)}</td></tr>`)
      .join("")}</table>`,
  };
}
