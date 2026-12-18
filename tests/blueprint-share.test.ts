/**
 * The remix page at /r/<slug>: which addresses are blueprint slugs (and which stay referral links), what counts
 * as a share document the page may render, and that every failure degrades to today's behaviour rather than to
 * a guess. The fixtures are the proposed `GET /api/public/blueprints[/<slug>]` documents.
 */
import { describe, expect, it, vi } from "vitest";
import { blueprintRoute, blueprintSlug, loadBlueprintShare, retryAfterSeconds } from "../src/lib/server/blueprint-share";
import { parseBlueprintShare } from "../src/lib/server/blueprint-share-parse";
import { listBlueprintPages, pagesFromBlueprintList } from "../src/lib/server/blueprint-list";
import { referralLinkRedirect } from "../src/lib/server/referral-link-redirect";
import shareFixture from "./fixtures/blueprint-share.v1.json";
import listFixture from "./fixtures/blueprint-list.v1.json";

const APP = "https://app.dewee.sh";
const TRUST = { slug: "outlier-radar", appOrigin: APP, imageHosts: ["app.dewee.sh", "cdn.dewee.sh"] };
const clone = () => structuredClone(shareFixture) as Record<string, any>;
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

function env(overrides: Record<string, unknown> = {}) {
  const store = new Map<string, string>();
  return {
    DEWEE_BLUEPRINTS_ORIGIN: APP,
    CDN_URL: "https://cdn.dewee.sh",
    KV: {
      get: vi.fn(async (key: string, type?: string) => {
        const raw = store.get(key);
        return raw === undefined ? null : type === "json" ? JSON.parse(raw) : raw;
      }),
      put: vi.fn(async (key: string, value: string) => { store.set(key, value); }),
    },
    ...overrides,
  } as unknown as { DEWEE_BLUEPRINTS_ORIGIN?: string; CDN_URL?: string; KV?: KVNamespace };
}

describe("blueprint addresses", () => {
  it("accepts lower-case slugs of 3 to 64 characters", () => {
    for (const slug of ["outlier-radar", "abc", "team-coworker-2", "a".repeat(64)]) expect(blueprintSlug(slug), slug).toBe(slug);
    for (const slug of ["", "ab", "Outlier-Radar", "-radar", "radar-", "a--b", "radar_1", "radar.md", "a".repeat(65), "O0I1L", "%E0%A4%A"]) expect(blueprintSlug(slug), slug).toBeNull();
  });

  it("leaves anything that reads as a referral code to the referral link", () => {
    // Twelve characters of the referral alphabet once hyphens are dropped: the hosted link keeps the address.
    for (const slug of ["researchteam", "abcd-2345-wxyz", "research-team"]) {
      expect(blueprintSlug(slug), slug).toBeNull();
      expect(blueprintRoute(`/r/${slug}`), slug).toBeNull();
      expect(referralLinkRedirect(new URL(`/r/${slug}`, "https://dewee.sh"), APP)!.headers.get("location")).toMatch(/^https:\/\/app\.dewee\.sh\/r\/[A-Z2-9]{12}$/);
    }
  });

  it("matches /r/<slug> in both languages and its Markdown twin, and nothing else", () => {
    expect(blueprintRoute("/r/outlier-radar")).toEqual({ locale: "en", slug: "outlier-radar", twin: false });
    expect(blueprintRoute("/vi/r/outlier-radar/")).toEqual({ locale: "vi", slug: "outlier-radar", twin: false });
    expect(blueprintRoute("/vi/r/outlier-radar.md")).toEqual({ locale: "vi", slug: "outlier-radar", twin: true });
    for (const path of ["/r", "/r/", "/referral", "/r/outlier-radar/extra", "/en/r/outlier-radar", "/docs/r/outlier-radar", "/r/ABCD2345WXYZ", "/r/ABCD2345WXYZ.md", "/r/O0I1L"]) {
      expect(blueprintRoute(path), path).toBeNull();
    }
  });
});

describe("share document", () => {
  it("reads the golden fixture", () => {
    const share = parseBlueprintShare(shareFixture, TRUST)!;
    expect(share).toMatchObject({
      slug: "outlier-radar",
      title: "Outlier Radar for a YouTube channel",
      creator: "fixture-creator",
      tags: ["youtube", "research", "creator"],
      families: ["agents", "teams", "workflows", "skills"],
      requires: { packages: ["yt-dlp", "ffmpeg"], mcpServers: ["zernio"], devboxTools: ["multix-cli"] },
      locale: "en",
      updatedAt: "2026-12-05T09:30:00.000Z",
      ogImage: "https://cdn.dewee.sh/blueprints/outlier-radar/card.png",
      remixUrl: "https://app.dewee.sh/blueprints/remix/outlier-radar",
      tryUrl: null,
    });
    expect(share.steps.map((s) => s.kind)).toEqual(["trigger", "agent", "tool", "approval", "output"]);
    expect(share.replay.map((l) => l.role)).toEqual(["agent", "tool", "user", "approval"]);
  });

  it("rejects a document it cannot trust", () => {
    const wrongVersion = { ...clone(), version: 2 };
    const wrongSchema = clone(); wrongSchema.blueprint.schema = "dewee.blueprint.v2";
    const otherSlug = clone(); otherSlug.blueprint.slug = "something-else";
    const untitled = clone(); untitled.blueprint.title = "   ";
    for (const doc of [null, "text", [], {}, wrongVersion, wrongSchema, otherSlug, untitled]) expect(parseBlueprintShare(doc, TRUST)).toBeNull();
  });

  it("offers the copy only when remix is open and the route is on the hosted app", () => {
    const closed = clone(); closed.capabilities.remix = false;
    expect(parseBlueprintShare(closed, TRUST)!.remixUrl).toBeNull();
    for (const url of ["https://evil.example/blueprints/remix/outlier-radar", "//evil.example", "javascript:alert(1)", "http://app.dewee.sh/x", "https://app.dewee.sh.evil.example/x", 42, null]) {
      const doc = clone(); doc.handoff.remix_url = url;
      expect(parseBlueprintShare(doc, TRUST)!.remixUrl, String(url)).toBeNull();
    }
    const tryIt = clone(); tryIt.capabilities.try_it = true; tryIt.handoff.try_it_url = "https://app.dewee.sh/try/outlier-radar";
    expect(parseBlueprintShare(tryIt, TRUST)!.tryUrl).toBe("https://app.dewee.sh/try/outlier-radar");
  });

  it("drops a replay that does not state it was redacted", () => {
    for (const redacted of [false, "true", undefined]) {
      const doc = clone(); doc.share.replay.redacted = redacted;
      expect(parseBlueprintShare(doc, TRUST)!.replay).toEqual([]);
    }
  });

  it("accepts a social card only from an allow-listed host", () => {
    for (const url of ["https://evil.example/card.png", "http://cdn.dewee.sh/card.png", "https://cdn.dewee.sh/card.svg", "data:image/png;base64,AAAA"]) {
      const doc = clone(); doc.share.og_image_url = url;
      expect(parseBlueprintShare(doc, TRUST)!.ogImage, url).toBeNull();
    }
  });

  it("treats creator text as bounded plain text", () => {
    const doc = clone();
    doc.blueprint.title = `  Radar\u202e \n<script>alert(1)</script> ${"x".repeat(200)}`;
    doc.blueprint.creator_handle = "@not a handle";
    doc.blueprint.tags = ["one", "one", 7, "", ...Array.from({ length: 20 }, (_, i) => `tag-${i}`)];
    doc.blueprint.included_families = ["agents", "Not A Family", "<b>"];
    doc.share.workflow.steps = [{ kind: "exploit", label: "x" }, { kind: "agent", label: "" }, ...Array.from({ length: 30 }, () => ({ kind: "agent", label: "step" }))];
    const share = parseBlueprintShare(doc, TRUST)!;
    expect(share.title.length).toBeLessThanOrEqual(90);
    expect(share.title).not.toMatch(/[\u202e\n]/);
    // Markup survives only as text; the page prints it escaped, never as HTML.
    expect(share.title.startsWith("Radar <script>alert(1)</script>")).toBe(true);
    expect(share.creator).toBeNull();
    expect(share.tags).toHaveLength(6);
    expect(share.tags.slice(0, 2)).toEqual(["one", "tag-0"]);
    expect(share.families).toEqual(["agents"]);
    expect(share.steps).toHaveLength(12);
  });

  it("carries only the minimum when the share shows nothing optional", () => {
    const doc = clone(); delete doc.share; delete doc.capabilities; delete doc.handoff; delete doc.blueprint.creator_handle;
    expect(parseBlueprintShare(doc, TRUST)).toMatchObject({ creator: null, steps: [], replay: [], ogImage: null, remixUrl: null, tryUrl: null, locale: null, updatedAt: null });
  });
});

describe("loading a share", () => {
  it("is not found without an origin, so /r/<slug> behaves as before blueprints existed", async () => {
    const fetchImpl = vi.fn();
    expect(await loadBlueprintShare(env({ DEWEE_BLUEPRINTS_ORIGIN: undefined }), "outlier-radar", fetchImpl as unknown as typeof fetch)).toEqual({ status: "not_found", reason: "no_origin_configured" });
    expect(await loadBlueprintShare(env(), "ABCD2345WXYZ", fetchImpl as unknown as typeof fetch)).toEqual({ status: "not_found", reason: "invalid_slug" });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("is not found when the hosted app has no such route or blueprint (today's gateway)", async () => {
    const notFound = vi.fn(async () => new Response("Not found", { status: 404 }));
    expect(await loadBlueprintShare(env(), "outlier-radar", notFound as unknown as typeof fetch)).toEqual({ status: "not_found", reason: "http_404" });
    const html = vi.fn(async () => new Response("<!doctype html>", { status: 200, headers: { "content-type": "text/html" } }));
    expect(await loadBlueprintShare(env(), "outlier-radar", html as unknown as typeof fetch)).toEqual({ status: "not_found", reason: "not_json" });
    const redirect = vi.fn(async () => new Response(null, { status: 302, headers: { location: "/login" } }));
    expect((await loadBlueprintShare(env(), "outlier-radar", redirect as unknown as typeof fetch)).status).toBe("not_found");
  });

  it("is unavailable, not missing, when the hosted app fails or answers a shape it does not know", async () => {
    const down = vi.fn(async () => new Response("oops", { status: 503 }));
    expect(await loadBlueprintShare(env(), "outlier-radar", down as unknown as typeof fetch)).toEqual({ status: "unavailable", reason: "http_503" });
    const newer = vi.fn(async () => json({ ...clone(), version: 2 }));
    expect(await loadBlueprintShare(env(), "outlier-radar", newer as unknown as typeof fetch)).toEqual({ status: "unavailable", reason: "unrecognized_document" });
    const broken = vi.fn(async () => { throw new TypeError("network"); });
    expect((await loadBlueprintShare(env(), "outlier-radar", broken as unknown as typeof fetch)).status).toBe("unavailable");
  });

  it("is unavailable, never not found, when the hosted app rate-limits or refuses the read", async () => {
    const limited = vi.fn(async () => new Response("slow down", { status: 429, headers: { "retry-after": "17" } }));
    expect(await loadBlueprintShare(env(), "outlier-radar", limited as unknown as typeof fetch)).toEqual({ status: "unavailable", reason: "http_429", retryAfterSeconds: 17 });
    const limitedNoHeader = vi.fn(async () => new Response("slow down", { status: 429 }));
    expect(await loadBlueprintShare(env(), "outlier-radar", limitedNoHeader as unknown as typeof fetch)).toEqual({ status: "unavailable", reason: "http_429" });
    const down = vi.fn(async () => new Response("down", { status: 503, headers: { "retry-after": "45" } }));
    expect(await loadBlueprintShare(env(), "outlier-radar", down as unknown as typeof fetch)).toEqual({ status: "unavailable", reason: "http_503", retryAfterSeconds: 45 });
    const forbidden = vi.fn(async () => new Response("no", { status: 403 }));
    expect(await loadBlueprintShare(env(), "outlier-radar", forbidden as unknown as typeof fetch)).toEqual({ status: "unavailable", reason: "http_403" });
  });

  it("reads retry-after as bounded seconds or an HTTP date", () => {
    const now = Date.parse("2026-12-18T12:00:00Z");
    expect(retryAfterSeconds("17", now)).toBe(17);
    expect(retryAfterSeconds("0", now)).toBe(1);
    expect(retryAfterSeconds("99999", now)).toBe(300);
    expect(retryAfterSeconds("Fri, 18 Dec 2026 12:00:45 GMT", now)).toBe(45);
    expect(retryAfterSeconds("Fri, 18 Dec 2026 11:00:00 GMT", now)).toBe(1);
    expect(retryAfterSeconds("Friday, 18-Dec-26 12:00:30 GMT", now)).toBe(30);
    expect(retryAfterSeconds("Fri Dec 18 12:00:20 2026", now)).toBeGreaterThanOrEqual(1);
    for (const bad of [null, "", "soon", "-5", "1.5"]) expect(retryAfterSeconds(bad, now)).toBeUndefined();
  });

  it("reads the share from the hosted app and then from the cache", async () => {
    const e = env();
    const fetchImpl = vi.fn(async (_url: string) => json(shareFixture));
    const first = await loadBlueprintShare(e, "outlier-radar", fetchImpl as unknown as typeof fetch);
    expect(first.status).toBe("ok");
    expect(fetchImpl.mock.calls[0][0]).toBe("https://app.dewee.sh/api/public/blueprints/outlier-radar");
    const second = await loadBlueprintShare(e, "outlier-radar", fetchImpl as unknown as typeof fetch);
    expect(second).toEqual(first);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });
});

describe("listed blueprints", () => {
  it("lists each blueprint in both languages with hreflang pairs and a Markdown twin", () => {
    const pages = pagesFromBlueprintList(listFixture)!;
    expect(pages.map((p) => p.path)).toEqual(["/r/outlier-radar", "/vi/r/outlier-radar", "/r/team-coworker", "/vi/r/team-coworker"]);
    expect(pages[1]).toMatchObject({ locale: "vi", section: "pages", twin: "/vi/r/outlier-radar.md", lastmod: "2026-12-05T09:30:00Z" });
    expect(pages[0].alternates).toEqual([
      { hreflang: "en", path: "/r/outlier-radar" },
      { hreflang: "vi", path: "/vi/r/outlier-radar" },
      { hreflang: "x-default", path: "/r/outlier-radar" },
    ]);
  });

  it("skips entries that are not blueprint addresses and never guesses a list", async () => {
    const doc = { version: 1, blueprints: [{ slug: "researchteam", title: "Reads as a referral code" }, { slug: "ok-one" }, { slug: "ok-two", title: "Two" }, { slug: "ok-two", title: "Again" }] };
    expect(pagesFromBlueprintList(doc)!.map((p) => p.path)).toEqual(["/r/ok-two", "/vi/r/ok-two"]);
    expect(pagesFromBlueprintList({ version: 2, blueprints: [] })).toBeNull();
    const notFound = vi.fn(async () => new Response("Not found", { status: 404 }));
    expect(await listBlueprintPages(env(), notFound as unknown as typeof fetch)).toEqual([]);
    expect(await listBlueprintPages(env({ DEWEE_BLUEPRINTS_ORIGIN: "" }), notFound as unknown as typeof fetch)).toEqual([]);
    expect(await listBlueprintPages(env(), (async () => json(listFixture)) as unknown as typeof fetch)).toHaveLength(4);
  });
});
