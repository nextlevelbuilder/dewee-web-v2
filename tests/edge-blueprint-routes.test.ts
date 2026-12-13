/**
 * `/r/` at the edge: referral codes are still answered by the worker, blueprint slugs go on to the remix page,
 * and the Markdown twin of a remix page is rendered from that page instead of being taken for a referral link.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { handleEdge } from "../src/lib/server/edge-routes";

const env = (overrides: Record<string, unknown> = {}) =>
  ({
    ENVIRONMENT: "production",
    SITE_URL: "https://dewee.sh",
    ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) },
    ...overrides,
  }) as unknown as Env;
const ctx = {} as ExecutionContext;
const edge = (path: string, render = vi.fn(async (_request: Request) => new Response("unused"))) =>
  handleEdge(new Request(`https://dewee.sh${path}`), env(), ctx, render).then((response) => ({ response, render }));

afterEach(() => vi.unstubAllGlobals());

describe("/r/ at the edge", () => {
  it("still sends a referral code to the hosted link", async () => {
    const { response, render } = await edge("/vi/r/abcd-2345-wxyz?to=license");
    expect(response?.status).toBe(302);
    expect(response?.headers.get("location")).toBe("https://app.dewee.sh/r/ABCD2345WXYZ?to=license&lang=vi");
    expect(render).not.toHaveBeenCalled();
  });

  it("still lands an address that is neither a code nor a slug on the program page", async () => {
    const { response } = await edge("/r/O0I1L");
    expect(response?.headers.get("location")).toBe("/referral?link=invalid#how-it-works");
  });

  it("lets a blueprint slug through to the remix page", async () => {
    for (const path of ["/r/outlier-radar", "/vi/r/outlier-radar"]) expect((await edge(path)).response, path).toBeNull();
  });

  it("renders the Markdown twin of a remix page from the page itself", async () => {
    vi.stubGlobal("caches", { default: { match: async () => undefined, put: async () => undefined } });
    const render = vi.fn(async (request: Request) => {
      expect(new URL(request.url).pathname).toBe("/vi/r/outlier-radar");
      return new Response("<html><body><main><h1>Outlier Radar</h1><p>Shared blueprint.</p></main></body></html>", { headers: { "content-type": "text/html; charset=utf-8" } });
    });
    const { response } = await edge("/vi/r/outlier-radar.md", render);
    expect(response?.status).toBe(200);
    expect(response?.headers.get("content-type")).toContain("text/markdown");
    expect(response?.headers.get("link")).toBe('<https://dewee.sh/vi/r/outlier-radar>; rel="canonical"');
    expect(await response?.text()).toContain("# Outlier Radar");
  });

  it("answers 404 for the twin of an address with no remix page behind it", async () => {
    vi.stubGlobal("caches", { default: { match: async () => undefined, put: async () => undefined } });
    const render = vi.fn(async (_request: Request) => new Response(null, { status: 302, headers: { location: "/referral?link=invalid#how-it-works" } }));
    const { response } = await edge("/r/outlier-radar.md", render);
    expect(response?.status).toBe(404);
  });
});
