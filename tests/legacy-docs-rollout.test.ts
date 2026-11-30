import { describe, expect, it } from "vitest";
import { legacyDocsRedirect } from "~/lib/server/legacy-docs-redirect";

const old = "https://docs.dewee.sh";
const site = "https://dewee.sh";
const spec = "/openapi/dewee.openapi.3.1.json";
const read = (path: string, method = "GET") => new Request(old + path, { method });

describe("legacy hostname rollout", () => {
  it.each([undefined, "trial"])("lets a client return to Pages after a trial (%s)", (mode) => {
    const response = legacyDocsRedirect(read("/start/install/?src=old"), site, mode);
    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe(site + "/docs/get-started/self-install?src=old");
    expect(response.headers.get("cache-control")).toBe("no-store");
    for (const path of ["/missing-page", "/pagefind/pagefind.js"]) {
      expect(legacyDocsRedirect(read(path), site, mode).headers.get("cache-control")).toBe("no-store");
    }
  });

  it.each(["trial", "permanent"])("keeps legacy OpenAPI metadata available in %s mode", (mode) => {
    const h = legacyDocsRedirect(read(spec + "?version=3", "HEAD"), site, mode);
    expect(h.status).toBe(302);
    expect(h.body).toBeNull();
    expect(h.headers.get("cache-control")).toBe("no-store");
    expect(h.headers.get("location")).toBe("https://dewee-docs.pages.dev" + spec + "?version=3");
    const g = legacyDocsRedirect(read(spec + "?version=3"), site, mode);
    expect(g.headers.get("location")).toBe(site + "/api-docs/openapi.json?version=3");
    expect(legacyDocsRedirect(read(spec + ".bak", "HEAD"), site, mode).status).toBe(404);
    for (const path of [spec, "/api-docs/proxy/confirm-nonce"]) {
      const write = legacyDocsRedirect(read(path, "POST"), site, mode);
      expect(write.status).toBe(405);
      expect(write.headers.has("location")).toBe(false);
    }
  });
});
