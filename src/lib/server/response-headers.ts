/** Baseline hardening for every worker response. Static files get the same set via public/_headers. */
export function withSecurityHeaders(response: Response, env: Env): Response {
  if (response.status === 101 || (response as Response & { webSocket?: unknown }).webSocket) return response;
  const res = new Response(response.body, response);
  const h = res.headers;
  h.set("x-content-type-options", "nosniff");
  // Keep private redirects and forms from disclosing OAuth query parameters.
  const policy = h.get("referrer-policy");
  if (!policy || !["no-referrer", "origin", "strict-origin", "same-origin"].includes(policy)) {
    h.set("referrer-policy", "strict-origin-when-cross-origin");
  }
  h.set("permissions-policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
  if (!h.has("x-frame-options")) h.set("x-frame-options", "SAMEORIGIN");
  h.set("strict-transport-security", "max-age=31536000");
  if (env.ENVIRONMENT !== "production") h.set("x-robots-tag", "noindex, nofollow");
  return res;
}
