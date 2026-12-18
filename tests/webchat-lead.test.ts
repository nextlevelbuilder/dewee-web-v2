import { describe, expect, it, vi } from "vitest";
import { chatLeadMail, chatLeadSchema, handleChatLead } from "../src/lib/server/webchat/webchat-lead";

const ok = { email: "An@Acme.io", name: "An", phone: "+84 90 123 4567", company: "Acme", useCase: "Support bot", consent: true, locale: "vi" };

function env() {
  const run = vi.fn().mockResolvedValue({});
  const bind = vi.fn(() => ({ run }));
  const kv = new Map<string, string>();
  return {
    run, bind,
    env: {
      ENVIRONMENT: "development",
      DB: { prepare: vi.fn(() => ({ bind })) },
      KV: { get: async (k: string) => kv.get(k) ?? null, put: async (k: string, v: string) => void kv.set(k, v) },
    } as unknown as Env,
  };
}
const post = (body: unknown, origin = "https://dewee.sh") =>
  new Request("https://dewee.sh/api/chat/lead", { method: "POST", headers: { origin, "content-type": "application/json" }, body: JSON.stringify(body) });

describe("chat lead schema", () => {
  it("needs one contact (email, phone or Zalo) and explicit consent", () => {
    const { email: _e, phone: _p, ...noContact } = ok;
    expect(chatLeadSchema.safeParse({ ...noContact, zalo: "0901 234 567" }).success).toBe(true);
    expect(chatLeadSchema.safeParse({ ...noContact, phone: "+84 90 123 4567" }).success).toBe(true);
    expect(chatLeadSchema.safeParse(noContact).success).toBe(false);
    // Blank fields count as not given, so a stray space never rejects an otherwise good lead.
    expect(chatLeadSchema.safeParse({ ...noContact, phone: "   ", zalo: "0901234567" }).success).toBe(true);
    expect(chatLeadSchema.safeParse({ ...noContact, email: "  ", phone: " " }).success).toBe(false);
    expect(chatLeadSchema.safeParse(ok).success).toBe(true);
    expect(chatLeadSchema.safeParse({ ...ok, consent: false }).success).toBe(false);
    expect(chatLeadSchema.safeParse({ ...ok, email: "nope" }).success).toBe(false);
    expect(chatLeadSchema.safeParse({ ...ok, extra: 1 }).success).toBe(false);
  });
});

describe("handleChatLead", () => {
  it("stores a consented lead as kind 'chat'", async () => {
    const t = env();
    const res = await handleChatLead(post(ok), t.env);
    expect(res.status).toBe(200);
    expect(t.bind).toHaveBeenCalledWith("an@acme.io", "An", "Acme", "vi", expect.stringContaining('"consent":true'));
  });
  it("refuses other origins and missing consent", async () => {
    const t = env();
    expect((await handleChatLead(post(ok, "https://evil.example"), t.env)).status).toBe(403);
    expect((await handleChatLead(post({ ...ok, consent: undefined }), t.env)).status).toBe(400);
    expect(t.run).not.toHaveBeenCalled();
  });
  it("tells the agent when no contact was given, and stores a Zalo-only lead", async () => {
    const t = env();
    const { email: _e, phone: _p, ...noContact } = ok;
    const missing = await handleChatLead(post(noContact), t.env);
    expect(missing.status).toBe(400);
    expect(await missing.json()).toEqual({ ok: false, error: "contact_required" });
    expect((await handleChatLead(post({ ...noContact, zalo: "0901234567" }), t.env)).status).toBe(200);
    expect(t.bind).toHaveBeenCalledWith(null, "An", "Acme", "vi", expect.stringContaining('"zalo":"0901234567"'));
  });
  it("rate-limits per IP", async () => {
    const t = env();
    for (let i = 0; i < 5; i++) await handleChatLead(post(ok), t.env);
    expect((await handleChatLead(post(ok), t.env)).status).toBe(429);
  });
});

describe("chatLeadMail", () => {
  it("labels non-production mail, skips empty fields, escapes HTML and replies to the visitor's email", () => {
    const m = chatLeadMail("staging", "An", "an@acme.io", { Email: "an@acme.io", Zalo: undefined, "Use case": "<b>bot</b>" });
    expect(m.to).toEqual(["hi@nextlevelbuilder.io"]);
    expect(m.subject).toBe("[staging] Chat lead: An");
    expect(m.replyTo).toBe("an@acme.io");
    expect(m.text).toBe("Email: an@acme.io\nUse case: <b>bot</b>");
    expect(m.html).toContain("&lt;b&gt;bot&lt;/b&gt;");
    expect(chatLeadMail("production", "0901", undefined, {}).replyTo).toBeUndefined();
  });
});
