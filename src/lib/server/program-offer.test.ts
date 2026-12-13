import { describe, expect, it, vi } from "vitest";
import { canApply, canEnroll, loadProgramOffer, offerProgression, offerTiers, parseProgramOffer, PROGRAM_OFFER_VERSION } from "./program-offer";

/**
 * The program pages must never advertise an application the hosted app would refuse, and must never show a number
 * the hosted app does not publish. These tests pin both: what counts as a trustworthy document, and that every
 * failure degrades to "unavailable" rather than to a guess.
 */

const available = (overrides: Record<string, unknown> = {}) => ({
  status: "available",
  termsVersion: "2026-11",
  policyVersion: 1,
  capabilities: { portal: true, applications: true, taskBoard: false, licenseCheckout: false, cashPayoutRequests: false, userGrants: false },
  handoff: { path: "/account/contributors", url: "https://app.dewee.sh/account/contributors" },
  tiers: [
    { key: "builder", locked: false, capBps: 2000, qualification: { customers: 0, points: 0 }, maintenance: { customers: 0, points: 0 } },
    { key: "vanguard", locked: true, capBps: null, qualification: null, maintenance: null },
  ],
  progression: { policyVersion: 1, floorPoints: 5, floorWindowDays: 30, floorGraceDays: 14, firstWindowDays: 30, maxLeaveDays: 90 },
  ...overrides,
});

const document = (builders: unknown = available(), advocates: unknown = { status: "unavailable" }) => ({
  version: PROGRAM_OFFER_VERSION,
  asOf: "2026-12-07T00:00:00.000Z",
  programs: { advocates, builders },
});

function env(overrides: Record<string, unknown> = {}) {
  const store = new Map<string, string>();
  return {
    DEWEE_PROGRAMS_ORIGIN: "https://app.dewee.sh",
    KV: {
      // Cloudflare KV parses for us when the caller asks for "json"; the fake has to do the same, or the cache
      // read would see a string and reject it.
      get: vi.fn(async (key: string, type?: string) => {
        const raw = store.get(key);
        if (raw === undefined) return null;
        return type === "json" ? JSON.parse(raw) : raw;
      }),
      put: vi.fn(async (key: string, value: string) => { store.set(key, value); }),
    },
    ...overrides,
  } as unknown as { DEWEE_PROGRAMS_ORIGIN?: string; KV?: KVNamespace };
}

const respond = (body: unknown, status = 200) =>
  vi.fn(async () => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } })) as unknown as typeof fetch;

describe("program offer", () => {
  it("reads the authoritative document and reports the capabilities it publishes", async () => {
    const offer = await loadProgramOffer(env(), respond(document()));
    expect(offer.available).toBe(true);
    expect(offer.asOf).toBe("2026-12-07T00:00:00.000Z");
    expect(offer.builders.status).toBe("available");
    expect(canApply(offer.builders)).toBe(true);
    expect(offerProgression(offer.builders)).toEqual({
      policyVersion: 1, floorPoints: 5, floorWindowDays: 30, floorGraceDays: 14, firstWindowDays: 30, maxLeaveDays: 90,
    });
    // A locked tier is listed but offers no cap.
    expect(offerTiers(offer.builders)?.map((tier) => [tier.key, tier.locked, tier.capBps])).toEqual([
      ["builder", false, 2000],
      ["vanguard", true, null],
    ]);
  });

  it("offers the Advocates sign-up only when the enrolment route is open", async () => {
    // `document` takes builders first, then advocates.
    const advocates = (enrollment: boolean) => ({
      status: "available",
      capabilities: { enrollment },
      handoff: { path: "/referrals", url: "https://app.dewee.sh/referrals" },
    });
    const closed = await loadProgramOffer(env(), respond(document(available(), advocates(false))));
    expect(canEnroll(closed.advocates)).toBe(false);
    const open = await loadProgramOffer(env(), respond(document(available(), advocates(true))));
    expect(canEnroll(open.advocates)).toBe(true);
    // The two programs are gated by different capabilities and must not borrow each other's.
    expect(canApply(open.advocates)).toBe(false);
    expect(canEnroll(open.builders)).toBe(false);
  });

  it("only offers to apply when the application route is open and names an absolute URL", async () => {
    const closed = await loadProgramOffer(env(), respond(document(available({ capabilities: { portal: true, applications: false } }))));
    expect(canApply(closed.builders)).toBe(false);
    // An open application with no absolute handoff URL is still not something to link.
    const relative = await loadProgramOffer(env(), respond(document(available({ handoff: { path: "/account/contributors", url: null } }))));
    expect(canApply(relative.builders)).toBe(false);
    // A program that is not available at all never offers anything.
    expect(canApply({ status: "unavailable" })).toBe(false);
  });

  it("fails closed on every way the read can go wrong", async () => {
    // No origin configured.
    expect((await loadProgramOffer(env({ DEWEE_PROGRAMS_ORIGIN: undefined }), respond(document()))).available).toBe(false);
    // A non-200 answer.
    expect((await loadProgramOffer(env(), respond(document(), 503))).available).toBe(false);
    // A body that is not the documented shape.
    expect((await loadProgramOffer(env(), respond({ nope: true }))).available).toBe(false);
    // A schema version this module does not understand.
    expect((await loadProgramOffer(env(), respond({ ...document(), version: 99 }))).available).toBe(false);
    // A network failure.
    const boom = vi.fn(async () => { throw new Error("network down"); }) as unknown as typeof fetch;
    const failed = await loadProgramOffer(env(), boom);
    expect(failed.available).toBe(false);
    expect(failed.builders.status).toBe("unavailable");
    expect(canApply(failed.builders)).toBe(false);
  });

  it("treats a missing or malformed program as unavailable without throwing", () => {
    expect(parseProgramOffer(null)).toBeNull();
    expect(parseProgramOffer({ version: PROGRAM_OFFER_VERSION })).toBeNull();
    const offer = parseProgramOffer(document({ status: "available", capabilities: "not-an-object", tiers: "nope", handoff: 7 }));
    expect(offer?.builders.status).toBe("available");
    // Nothing untrusted reaches a template: no capabilities, no tiers, no handoff.
    expect(offer?.builders.capabilities).toEqual({});
    expect(offerTiers(offer!.builders)).toBeNull();
    expect(canApply(offer!.builders)).toBe(false);
  });

  it("serves a cached copy without calling the hosted app again", async () => {
    const e = env();
    const first = respond(document());
    await loadProgramOffer(e, first);
    expect(first).toHaveBeenCalledTimes(1);
    const second = respond(document());
    const cached = await loadProgramOffer(e, second);
    expect(second).not.toHaveBeenCalled();
    expect(cached.available).toBe(true);
    expect(canApply(cached.builders)).toBe(true);
  });

  it("never lets a request-derived host into the handoff URL", async () => {
    const offer = await loadProgramOffer(env(), respond(document()));
    // The URL comes from the document, which the hosted app builds from its own configured origin.
    expect(offer.builders.handoff?.url).toBe("https://app.dewee.sh/account/contributors");
  });
});
