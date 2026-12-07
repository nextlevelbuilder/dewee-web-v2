import { describe, expect, it } from "vitest";
import { LIVE_DEMOS, LIVE_DEMO_UI, HOME_LIVE_DEMOS, liveDemoBySlug, liveDemoStrings } from "~/content/live-demos";
import { useCaseBySlug } from "~/content/use-cases";
import { loadWebchatConfig, offersAgent, parseWebchatConfig } from "~/lib/webchat-config";

/** GET /api/dewee/config as the backend answers today: the advisor alone. */
const ADVISOR_ONLY = {
  agents: [{ id: "dewee-web-advisor", name: "Dewee sales/support advisor" }],
  defaultAgent: "dewee-web-advisor",
  allowAgentSwitch: false,
  allowClientCredentials: false,
  turnstileSiteKey: "0x0000000000000000000000",
  refreshWithoutTurnstile: true,
  maxMessageLength: 2000,
  version: "0.4.2",
};
/** The same backend once an operator adds the sandbox agents to the integration. */
const WITH_SANDBOXES = {
  ...ADVISOR_ONLY,
  agents: [...ADVISOR_ONLY.agents, { id: "demo-team-coworker", name: "Team coworker" }, { id: "demo-creative-production" }],
  allowAgentSwitch: true,
};

const answering = (status: number, body: unknown): typeof fetch =>
  (async () => new Response(typeof body === "string" ? body : JSON.stringify(body), { status })) as unknown as typeof fetch;

describe("webchat config", () => {
  it("keeps the agents the backend lists", () => {
    expect(parseWebchatConfig(ADVISOR_ONLY)).toEqual({ agents: [{ id: "dewee-web-advisor", name: "Dewee sales/support advisor" }], defaultAgent: "dewee-web-advisor" });
    expect(parseWebchatConfig(WITH_SANDBOXES)?.agents.map((a) => a.id)).toEqual(["dewee-web-advisor", "demo-team-coworker", "demo-creative-production"]);
  });

  it("rejects bodies that are not a config and drops malformed agents", () => {
    for (const body of [null, undefined, "ok", 7, [], {}, { agents: "all" }]) expect(parseWebchatConfig(body)).toBeNull();
    expect(parseWebchatConfig({ agents: [null, 3, {}, { id: "" }, { id: 9 }, { id: "a", name: 1 }], defaultAgent: 4 })).toEqual({ agents: [{ id: "a" }], defaultAgent: undefined });
  });

  it("asks the chat backend and fails closed", async () => {
    const seen: string[] = [];
    const spy = (async (url: string) => { seen.push(url); return new Response(JSON.stringify(ADVISOR_ONLY)); }) as unknown as typeof fetch;
    expect((await loadWebchatConfig(spy))?.defaultAgent).toBe("dewee-web-advisor");
    expect(seen).toEqual(["/api/dewee/config"]);

    expect(await loadWebchatConfig(answering(404, "Not found"))).toBeNull();
    expect(await loadWebchatConfig(answering(200, "<html>"))).toBeNull();
    expect(await loadWebchatConfig((async () => { throw new TypeError("network"); }) as unknown as typeof fetch)).toBeNull();
  });
});

describe("live demo gate", () => {
  it("offers no demo against today's backend", () => {
    const config = parseWebchatConfig(ADVISOR_ONLY);
    for (const demo of LIVE_DEMOS) expect(offersAgent(config, demo.agent)).toBe(false);
  });

  it("offers each demo once its agent is listed", () => {
    const config = parseWebchatConfig(WITH_SANDBOXES);
    for (const demo of LIVE_DEMOS) expect(offersAgent(config, demo.agent)).toBe(true);
  });

  it("offers nothing without a config or with an empty agent list", () => {
    expect(offersAgent(null, LIVE_DEMOS[0].agent)).toBe(false);
    expect(offersAgent({ agents: [] }, LIVE_DEMOS[0].agent)).toBe(false);
  });

  it("never uses the advisor as a sandbox", () => {
    for (const demo of LIVE_DEMOS) expect(demo.agent).not.toBe(ADVISOR_ONLY.defaultAgent);
  });
});

describe("live demo content", () => {
  const filled = (value: unknown): boolean =>
    typeof value === "string" ? value.trim().length > 0 : Array.isArray(value) ? value.length > 0 && value.every(filled) : false;

  it("belongs to real use cases, one demo each", () => {
    expect(LIVE_DEMOS.length).toBeGreaterThan(0);
    for (const demo of LIVE_DEMOS) expect(useCaseBySlug(demo.slug), demo.slug).toBeDefined();
    expect(new Set(LIVE_DEMOS.map((d) => d.slug)).size).toBe(LIVE_DEMOS.length);
    expect(new Set(LIVE_DEMOS.map((d) => d.agent)).size).toBe(LIVE_DEMOS.length);
    expect(liveDemoBySlug("task-chasing")).toBeUndefined();
  });

  it("uses agent keys the chat backend can accept", () => {
    for (const demo of LIVE_DEMOS) expect(demo.agent).toMatch(/^[a-z][a-z0-9-]{1,62}$/);
  });

  it("is written in both languages with matching shapes", () => {
    for (const demo of LIVE_DEMOS) {
      for (const field of [demo.title, demo.greeting, demo.placeholder, demo.suggestions]) {
        expect(filled(field.en), demo.slug).toBe(true);
        expect(filled(field.vi), demo.slug).toBe(true);
      }
      expect(demo.suggestions.vi).toHaveLength(demo.suggestions.en.length);
    }
    for (const copy of [LIVE_DEMO_UI, HOME_LIVE_DEMOS]) {
      expect(Object.keys(copy.vi)).toEqual(Object.keys(copy.en));
      for (const locale of ["en", "vi"] as const) expect(Object.values(copy[locale]).every(filled)).toBe(true);
    }
  });

  it("keeps Vietnamese copy in Vietnamese", () => {
    const vi = [...Object.values(LIVE_DEMO_UI.vi), ...Object.values(HOME_LIVE_DEMOS.vi), ...LIVE_DEMOS.flatMap((d) => [d.title.vi, d.greeting.vi, d.placeholder.vi, ...d.suggestions.vi])];
    for (const text of vi) expect(text, text).toMatch(/[ăâđêôơưàáảãạèéẻẽẹìíỉĩịòóỏõọùúủũụỳýỷỹỵấầẩẫậắằẳẵặếềểễệốồổỗộớờởỡợứừửữự]/i);
  });

  it("stays plain: no exclamation marks in headings, no hype", () => {
    for (const locale of ["en", "vi"] as const) {
      expect(HOME_LIVE_DEMOS[locale].title).not.toContain("!");
      const all = [...Object.values(LIVE_DEMO_UI[locale]), ...Object.values(HOME_LIVE_DEMOS[locale])].join(" ");
      expect(all).not.toMatch(/revolutionary|seamless|unlock|game-chang|supercharge/i);
    }
  });

  it("labels the sandbox as live and fallible, and warns about private data", () => {
    expect(LIVE_DEMO_UI.en.caption).toMatch(/live sandbox/i);
    expect(LIVE_DEMO_UI.en.caption).toMatch(/can be wrong/i);
    expect(LIVE_DEMO_UI.vi.caption).toMatch(/có thể sai/);
    expect(LIVE_DEMO_UI.en.intro).toMatch(/passwords/i);
    expect(LIVE_DEMO_UI.vi.intro).toMatch(/mật khẩu/);
  });

  it("hands the island one language's strings and the agent key", () => {
    const demo = LIVE_DEMOS[0];
    const vi = liveDemoStrings(demo, "vi");
    expect(vi).toMatchObject({ agent: demo.agent, title: demo.title.vi, greeting: demo.greeting.vi, suggestions: demo.suggestions.vi, start: LIVE_DEMO_UI.vi.start });
    expect(liveDemoStrings(demo, "en").intro).toBe(LIVE_DEMO_UI.en.intro);
  });
});
