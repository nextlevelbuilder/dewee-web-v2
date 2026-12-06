import { describe, expect, it } from "vitest";
import { normalizeReferralCode, referralLinkRedirect } from "../src/lib/server/referral-link-redirect";

const APP = "https://app.dewee.sh";
const go = (path: string) => referralLinkRedirect(new URL(path, "https://dewee.sh"), APP);

describe("referral link redirect", () => {
  it("sends a well-formed code to the hosted link, keeping an allowlisted destination", () => {
    const res = go("/r/ABCD2345WXYZ?to=license")!;
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe("https://app.dewee.sh/r/ABCD2345WXYZ?to=license");
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(res.headers.get("referrer-policy")).toBe("no-referrer");
    expect(res.headers.get("x-robots-tag")).toContain("noindex");
  });

  it("forgives case and separators, and works under /vi", () => {
    expect(go("/vi/r/abcd-2345-wxyz")!.headers.get("location")).toBe("https://app.dewee.sh/r/ABCD2345WXYZ?lang=vi");
    expect(go("/vi/r/ABCD2345WXYZ?to=license")!.headers.get("location")).toBe("https://app.dewee.sh/r/ABCD2345WXYZ?to=license&lang=vi");
    expect(go("/r/abcd%202345%20wxyz/")!.headers.get("location")).toBe("https://app.dewee.sh/r/ABCD2345WXYZ");
  });

  it("drops a destination outside the hosted allowlist, so it can never redirect elsewhere", () => {
    for (const to of ["https://evil.example", "//evil.example", "pricing@evil", "PRICING"]) {
      expect(go(`/r/ABCD2345WXYZ?to=${encodeURIComponent(to)}`)!.headers.get("location")).toBe("https://app.dewee.sh/r/ABCD2345WXYZ");
    }
  });

  it("lands a code that cannot exist on the program page in the visitor's language", () => {
    expect(go("/r/O0I1L")!.headers.get("location")).toBe("/referral?link=invalid#how-it-works");
    expect(go("/vi/r/ABCD2345WXY0")!.headers.get("location")).toBe("/vi/referral?link=invalid#how-it-works");
    expect(go("/r/%E0%A4%A")!.headers.get("location")).toBe("/referral?link=invalid#how-it-works");
  });

  it("leaves every other path alone", () => {
    for (const path of ["/referral", "/r", "/r/", "/r/ABCD2345WXYZ/extra", "/docs/r/ABCD2345WXYZ", "/en/r/ABCD2345WXYZ"]) {
      expect(go(path)).toBeNull();
    }
  });

  it("never forwards to the production app outside production", () => {
    const res = referralLinkRedirect(new URL("/vi/r/ABCD2345WXYZ?to=license", "https://staging.dewee.sh"), null)!;
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe("/vi/referral?link=unavailable#how-it-works");
    expect(referralLinkRedirect(new URL("/r/O0I1L", "https://staging.dewee.sh"), null)!.headers.get("location")).toBe("/referral?link=invalid#how-it-works");
  });

  it("normalises codes the way the hosted app does", () => {
    expect(normalizeReferralCode(" abcd 2345 wxyz ")).toBe("ABCD2345WXYZ");
    expect(normalizeReferralCode("ABCD2345WXY")).toBeNull();
    expect(normalizeReferralCode("ABCD2345WXYI")).toBeNull();
  });
});
