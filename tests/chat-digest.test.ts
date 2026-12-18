import { afterEach, describe, expect, it, vi } from "vitest";
import { composeDigest, digestTitle } from "../src/lib/server/chat-digest";
import { digestMarker, runDailyDigest } from "../src/lib/server/chat-digest-run";
import { memoryKv, sqliteD1 } from "./helpers/sqlite-d1";

const NOW = new Date("2026-10-08T01:17:00Z");
const SINCE = "2026-10-07T01:17:00.000Z";

const lead = (email: string | null, payload: object, name: string | null = null) =>
  ({ email, name, payload: JSON.stringify(payload), created_at: "2026-10-07T11:00:00.000Z" });

describe("composeDigest", () => {
  it("lists each lead with its contact, need and team size", () => {
    const d = composeDigest({
      since: SINCE,
      leads: [
        lead("lan@acme.vn", { useCase: "Zalo bot for staff", teamSize: "20" }, "Lan"),
        lead(null, { zalo: "0901234567", useCase: "Telegram support" }),
        lead(null, { phone: "+84 90 111 2222", need: "old chat lead" }),
      ],
    }, NOW);
    expect(d.title).toBe("Website chat digest · 2026-10-08");
    expect(d.lines["New leads"]).toBe("3");
    expect(d.lines.Leads.split("\n")).toEqual([
      "• Lan · lan@acme.vn · Zalo bot for staff · 20",
      "• Zalo 0901234567 · Telegram support",
      "• +84 90 111 2222 · old chat lead",
    ]);
  });

  it("says so on a quiet day", () => {
    expect(composeDigest({ since: SINCE, leads: [] }, NOW).lines).toEqual({ "New leads": "No chat leads in the last 24 hours." });
  });

  it("escapes visitor text, limits the list and dates in Vietnam time", () => {
    const many = Array.from({ length: 12 }, (_, i) => lead(`a${i}@x.io`, { useCase: "**bold**" }));
    const lines = composeDigest({ since: SINCE, leads: many }, NOW).lines.Leads.split("\n");
    expect(lines[0]).toBe("• a0@x.io · \\*\\*bold\\*\\*");
    expect(lines.at(-1)).toBe("… and 2 more in /admin");
    expect(digestTitle(new Date("2026-10-07T18:30:00Z"))).toBe("Website chat digest · 2026-10-08");
  });
});

describe("runDailyDigest (once per day)", () => {
  afterEach(() => vi.unstubAllGlobals());

  function setup(status = 204) {
    const { d1 } = sqliteD1();
    const { kv, map } = memoryKv();
    const discord = vi.fn(async (_url: string, _init: RequestInit) => new Response(null, { status }));
    vi.stubGlobal("fetch", discord);
    const env = { DB: d1, KV: kv, DISCORD_WEBHOOK_URL: "https://discord.example/hook", ENVIRONMENT: "production" } as unknown as Env;
    return { env, map, discord };
  }

  it("waits for 01:00 UTC, posts once, then skips the rest of the day", async () => {
    const { env, map, discord } = setup();
    await env.DB.prepare("INSERT INTO leads (kind, email, payload) VALUES ('chat', 'an@acme.io', ?1)").bind(JSON.stringify({ useCase: "Support bot" })).run();
    expect(await runDailyDigest(env, new Date("2026-10-08T00:17:00Z"))).toBe("not-due");
    // Today at 01:17 UTC: the lead recorded just now falls inside its 24-hour window.
    const at = new Date();
    at.setUTCHours(1, 17, 0, 0);
    expect(await runDailyDigest(env, at)).toBe("sent");
    expect(await runDailyDigest(env, new Date(at.getTime() + 3_600_000))).toBe("already-sent");
    expect(discord).toHaveBeenCalledTimes(1);
    expect(map.has(digestMarker(at))).toBe(true);
    const embed = JSON.parse(discord.mock.calls[0][1].body as string).embeds[0];
    expect(embed.title).toMatch(/^Website chat digest/);
    expect(embed.fields).toEqual(expect.arrayContaining([{ name: "Leads", value: "• an@acme.io · Support bot", inline: false }]));
  });

  it("does not mark the day when Discord refuses, so the next hour retries", async () => {
    const { env, map } = setup(500);
    expect(await runDailyDigest(env, NOW)).toBe("failed");
    expect(map.size).toBe(0);
  });

  it("posts nothing outside production", async () => {
    const { env, map, discord } = setup();
    expect(await runDailyDigest({ ...env, ENVIRONMENT: "staging" }, NOW)).toBe("not-production");
    expect(discord).not.toHaveBeenCalled();
    expect(map.size).toBe(0);
  });

  it("does nothing without a webhook", async () => {
    const { env } = setup();
    expect(await runDailyDigest({ ...env, DISCORD_WEBHOOK_URL: undefined }, NOW)).toBe("not-configured");
  });
});
