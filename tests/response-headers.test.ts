import { describe, expect, it } from "vitest";
import { privateRedirect } from "~/lib/server/auth/private-redirect";
import { withSecurityHeaders } from "~/lib/server/response-headers";

const env = { ENVIRONMENT: "staging" } as Env;

describe("Worker referrer policy", () => {
  it("preserves the private policy on authorization redirects", () => {
    const res = withSecurityHeaders(privateRedirect("/admin/login?next=example"), env);
    expect(res.status).toBe(303);
    expect(res.headers.get("referrer-policy")).toBe("no-referrer");
    expect(res.headers.get("cache-control")).toBe("no-store");
  });

  it.each(["origin", "same-origin", "strict-origin"])("preserves the explicit %s form policy", (policy) => {
    const res = withSecurityHeaders(new Response(null, { headers: { "referrer-policy": policy } }), env);
    expect(res.headers.get("referrer-policy")).toBe(policy);
  });

  it.each([{}, { "referrer-policy": "unsafe-url" }])("applies the public default for missing or unsafe policies", (headers) => {
    const res = withSecurityHeaders(new Response(null, { headers: new Headers(headers as HeadersInit) }), env);
    expect(res.headers.get("referrer-policy")).toBe("strict-origin-when-cross-origin");
  });
});
