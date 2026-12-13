/**
 * `/r/<code>` and `/vi/r/<code>` on dewee.sh: a short, shareable address for a Dewee Advocates referral link.
 *
 * The website keeps no referral engine. It checks only that the code could be a referral code (the
 * dewee repo's alphabet: twelve characters with no 0/O or 1/I/L, separators and case forgiven) and sends
 * the visitor to the hosted link at app.dewee.sh, which records the click, decides whether the link is
 * live and, when it is not, still lands on the link's destination (pricing by default) without a
 * discount; the hosted checkout always shows the real price before anyone pays. The
 * optional destination is passed on only from the hosted allowlist; anything else is dropped, so the
 * address can never become an open redirect. `/vi/r/` adds `lang=vi`, so pricing opens in Vietnamese.
 * A code that cannot exist lands on the program page, in the
 * visitor's language, with a notice. Outside production (`appUrl` null) no visitor is forwarded to the
 * production app: every link lands on the program page with a notice that links do not work there.
 * Nothing is cached or indexed, and no referrer leaves the site.
 */
const CODE = /^[2-9A-HJKMNP-Z]{12}$/;
const ROUTE = /^\/(?:(vi)\/)?r\/([^/]{1,40})\/?$/;
/** Destinations the hosted `/r/:code` route accepts (apps/dewee-app/src/pages/r/[code].ts). */
const DESTINATIONS = new Set(["pricing", "license", "app"]);

export function normalizeReferralCode(raw: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    return null;
  }
  const code = decoded.trim().toUpperCase().replace(/[\s-]/g, "");
  return CODE.test(code) ? code : null;
}

/** The program page with a notice: where a link that cannot be followed lands, in the visitor's language. */
export function referralProgramPath(locale: "en" | "vi", notice: "invalid" | "unavailable"): string {
  return `${locale === "vi" ? "/vi" : ""}/referral?link=${notice}#how-it-works`;
}

export function referralLinkRedirect(url: URL, appUrl: string | null): Response | null {
  const match = ROUTE.exec(url.pathname);
  if (!match) return null;
  const locale = match[1] === "vi" ? "vi" : "en";
  const code = normalizeReferralCode(match[2]);
  const programPage = (notice: "invalid" | "unavailable") => referralProgramPath(locale, notice);
  let location: string;
  if (code && !appUrl) {
    location = programPage("unavailable");
  } else if (code && appUrl) {
    const target = new URL(`/r/${code}`, appUrl);
    const to = url.searchParams.get("to");
    if (to && DESTINATIONS.has(to)) target.searchParams.set("to", to);
    if (locale === "vi") target.searchParams.set("lang", "vi");
    location = target.toString();
  } else {
    location = programPage("invalid");
  }
  return new Response(null, {
    status: 302,
    headers: { location, "cache-control": "no-store", "referrer-policy": "no-referrer", "x-robots-tag": "noindex, nofollow" },
  });
}
