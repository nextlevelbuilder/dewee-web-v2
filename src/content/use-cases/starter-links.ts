import { FLAGSHIPS } from "./flagship";
import { USE_CASES } from "./index";

const scenarios = new Set([...FLAGSHIPS, ...USE_CASES].map(({ slug }) => slug));

/** A scenario selects an editable draft. Never forward request parameters or an instruction to run. */
export function starterHref(appUrl: string, slug: string): string {
  if (!scenarios.has(slug)) throw new Error("Unknown starter scenario");
  const url = new URL("/", appUrl);
  url.searchParams.set("starter", slug);
  return url.href;
}
