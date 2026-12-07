/**
 * The authoritative program offer, read from the hosted app's `GET /api/public/programs`.
 *
 * The website used to hand-copy every tier, cap and threshold from the dewee repo, and to decide for itself
 * whether a program was open. Both drifted: a policy change there had to be copied here by hand, and a page could
 * advertise an Apply button the hosted route would answer with 404. This module reads the offer instead, so the
 * numbers and the capabilities on the page are the ones the hosted app enforces.
 *
 * It fails closed. Anything it cannot read or cannot trust — no origin configured, a timeout, a non-200, a body
 * that is not the documented shape, a schema version it does not know — is reported as `unavailable`, and the page
 * falls back to its static copy with no call to action. A wrong number or a dead Apply link is worse than none.
 */

/** The contract version this module understands. A newer version may have changed what the fields mean. */
export const PROGRAM_OFFER_VERSION = 2;
const CACHE_KEY = "programs:offer:v2";
/** Matches the endpoint's own `public, max-age=60`: short enough that turning a capability off takes effect quickly. */
const CACHE_TTL_SECONDS = 60;
const FETCH_TIMEOUT_MS = 3000;

export interface ProgramCapabilities {
  [key: string]: boolean;
}

export interface OfferTier {
  key: string;
  locked: boolean;
  capBps: number | null;
  qualification: { customers: number; points?: number } | null;
  maintenance: { customers: number; points?: number } | null;
}

export interface OfferProgram {
  status: "available" | "unavailable";
  termsVersion?: string;
  policyVersion?: number;
  defaultSplit?: { buyerDiscountBps: number; commissionBps: number };
  tiers?: OfferTier[];
  capabilities?: ProgramCapabilities;
  handoff?: { path: string; url: string | null };
  progression?: {
    policyVersion: number;
    floorPoints: number;
    floorWindowDays: number;
    floorGraceDays: number;
    firstWindowDays: number;
    maxLeaveDays: number;
  } | null;
}

export interface ProgramOffer {
  /** False when nothing could be read; the page then uses its static copy and offers no call to action. */
  available: boolean;
  /** Why it is unavailable, for the log only. Never shown to a visitor. */
  reason: string;
  asOf: string | null;
  advocates: OfferProgram;
  builders: OfferProgram;
}

const unavailable = (reason: string): ProgramOffer => ({
  available: false,
  reason,
  asOf: null,
  advocates: { status: "unavailable" },
  builders: { status: "unavailable" },
});

const isRecord = (value: unknown): value is Record<string, unknown> => Boolean(value) && typeof value === "object" && !Array.isArray(value);

/** Only the fields the pages read, each checked, so a malformed body can never reach a template. */
function parseProgram(value: unknown): OfferProgram {
  if (!isRecord(value)) return { status: "unavailable" };
  if (value.status !== "available") return { status: "unavailable" };
  const capabilities: ProgramCapabilities = {};
  if (isRecord(value.capabilities)) {
    for (const [key, flag] of Object.entries(value.capabilities)) {
      if (typeof flag === "boolean") capabilities[key] = flag;
    }
  }
  const tiers = Array.isArray(value.tiers)
    ? value.tiers.filter(isRecord).map((tier): OfferTier => ({
        key: typeof tier.key === "string" ? tier.key : "",
        locked: tier.locked === true,
        capBps: typeof tier.capBps === "number" ? tier.capBps : null,
        qualification: isRecord(tier.qualification) ? { customers: Number(tier.qualification.customers ?? 0), ...(typeof tier.qualification.points === "number" ? { points: tier.qualification.points } : {}) } : null,
        maintenance: isRecord(tier.maintenance) ? { customers: Number(tier.maintenance.customers ?? 0), ...(typeof tier.maintenance.points === "number" ? { points: tier.maintenance.points } : {}) } : null,
      }))
    : undefined;
  const split = isRecord(value.defaultSplit)
    ? { buyerDiscountBps: Number(value.defaultSplit.buyerDiscountBps ?? 0), commissionBps: Number(value.defaultSplit.commissionBps ?? 0) }
    : undefined;
  const handoff = isRecord(value.handoff)
    ? { path: typeof value.handoff.path === "string" ? value.handoff.path : "", url: typeof value.handoff.url === "string" ? value.handoff.url : null }
    : undefined;
  const rawProgression = isRecord(value.progression) ? value.progression : null;
  const progression = rawProgression
    ? {
        policyVersion: Number(rawProgression.policyVersion ?? 0),
        floorPoints: Number(rawProgression.floorPoints ?? 0),
        floorWindowDays: Number(rawProgression.floorWindowDays ?? 0),
        floorGraceDays: Number(rawProgression.floorGraceDays ?? 0),
        firstWindowDays: Number(rawProgression.firstWindowDays ?? 0),
        maxLeaveDays: Number(rawProgression.maxLeaveDays ?? 0),
      }
    : null;
  return {
    status: "available",
    ...(typeof value.termsVersion === "string" ? { termsVersion: value.termsVersion } : {}),
    ...(typeof value.policyVersion === "number" ? { policyVersion: value.policyVersion } : {}),
    ...(split ? { defaultSplit: split } : {}),
    ...(tiers ? { tiers } : {}),
    capabilities,
    ...(handoff ? { handoff } : {}),
    progression,
  };
}

/** Validates a parsed body. Returns null when it is not a document this module can trust. */
export function parseProgramOffer(value: unknown): ProgramOffer | null {
  if (!isRecord(value) || value.version !== PROGRAM_OFFER_VERSION || !isRecord(value.programs)) return null;
  return {
    available: true,
    reason: "ok",
    asOf: typeof value.asOf === "string" ? value.asOf : null,
    advocates: parseProgram(value.programs.advocates),
    builders: parseProgram(value.programs.builders),
  };
}

interface OfferEnv {
  DEWEE_PROGRAMS_ORIGIN?: string;
  KV?: KVNamespace;
}

/**
 * Reads the offer, at most once per `CACHE_TTL_SECONDS` per edge location. Never throws: a failure is an
 * unavailable offer, so a page render cannot break because the hosted app is slow or down.
 */
export async function loadProgramOffer(env: OfferEnv, fetchImpl: typeof fetch = fetch): Promise<ProgramOffer> {
  const origin = (env.DEWEE_PROGRAMS_ORIGIN ?? "").trim().replace(/\/+$/, "");
  if (!origin) return unavailable("no_origin_configured");

  const cached = await env.KV?.get(CACHE_KEY, "json").catch(() => null);
  const fromCache = parseProgramOffer(cached);
  if (fromCache) return fromCache;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetchImpl(`${origin}/api/public/programs`, {
      signal: controller.signal,
      headers: { accept: "application/json" },
      // The endpoint is public and CORS-enabled for the website origins; this is a server-side read of it.
      cf: { cacheTtl: CACHE_TTL_SECONDS },
    } as RequestInit);
    if (!response.ok) return unavailable(`http_${response.status}`);
    // Cache the document as the hosted app sent it, not the projection: a cached copy is re-validated by the same
    // parser, so a shape this module has since stopped trusting is rejected rather than served from the cache.
    const body: unknown = await response.json();
    const offer = parseProgramOffer(body);
    if (!offer) return unavailable("unrecognized_document");
    await env.KV?.put(CACHE_KEY, JSON.stringify(body), { expirationTtl: CACHE_TTL_SECONDS }).catch(() => undefined);
    return offer;
  } catch (error) {
    return unavailable(error instanceof Error ? error.name : "fetch_failed");
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Whether a visitor may be sent to a hosted route that starts something. True only when the offer says that
 * capability is released and names an absolute URL to hand off to; the hosted route still checks its own flags when
 * it is opened, so a stale page cannot complete a flow that has been switched off.
 */
function canHandOff(program: OfferProgram, capability: string): boolean {
  return program.status === "available" && program.capabilities?.[capability] === true && Boolean(program.handoff?.url);
}

/** Whether the hosted Builders application route is open. */
export function canApply(program: OfferProgram): boolean {
  return canHandOff(program, "applications");
}

/** Whether the hosted Advocates sign-up route is open. */
export function canEnroll(program: OfferProgram): boolean {
  return canHandOff(program, "enrollment");
}

/**
 * The tiers the offer published, or null when it published none. A locked tier is listed so the page can say it is
 * not open yet; its numbers are never offered.
 */
export function offerTiers(program: OfferProgram): OfferTier[] | null {
  if (program.status !== "available" || !program.tiers?.length) return null;
  return program.tiers;
}

/** The contribution rules, from the offer when it published them. Null means the page keeps its static copy. */
export function offerProgression(program: OfferProgram) {
  return program.status === "available" ? program.progression ?? null : null;
}
