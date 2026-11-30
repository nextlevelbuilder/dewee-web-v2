/** Redirect without caching or forwarding the current URL (which can carry OAuth state). */
export function privateRedirect(location: string): Response {
  return new Response(null, { status: 303, headers: { location, "cache-control": "no-store", "referrer-policy": "no-referrer" } });
}
