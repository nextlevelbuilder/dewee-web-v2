/**
 * Remote MCP server (Streamable HTTP, stateless, JSON responses). Clients POST JSON-RPC 2.0 with
 * `Authorization: Bearer dwk_…` (API key) or an OAuth access token from /oauth/token; tools are defined in src/lib/server/mcp/mcp-tools.ts.
 * Without credentials it serves the public docs tools (search_docs, fetch_doc); `?login` or a call to
 * any other tool answers 401 so OAuth clients start sign-in (src/lib/server/mcp/anonymous-mcp-access.ts).
 * There is no server-initiated stream, so GET and DELETE answer 405.
 */
import type { APIRoute } from "astro";
import { errorResponse, forbidden, json, unauthorized } from "~/lib/server/api/api-errors";
import { platformEnv } from "~/lib/server/api/platform-env";
import { authenticate } from "~/lib/server/auth/request-auth";
import { siteOrigin } from "~/lib/server/seo/discovery-response";
import { RESOURCE_METADATA_PATH } from "~/lib/server/auth/oauth-store";
import { handlePayload, parseError, SUPPORTED_PROTOCOL_VERSIONS } from "~/lib/server/mcp/json-rpc";
import { MCP_SERVER } from "~/lib/server/mcp/mcp-tools";
import { PUBLIC_DOCS_MCP_SERVER } from "~/lib/server/docs/public-docs-mcp-tools";
import { ANONYMOUS_MAX_BODY_BYTES, callsPrivateTool, isAnonymous, publisherChallenge, wantsSignIn } from "~/lib/server/mcp/anonymous-mcp-access";

export const prerender = false;

/** Base64 media uploads (10 MB) plus the JSON-RPC envelope. */
const MAX_BODY_BYTES = 14_500_000;

const bodyTooLarge = () =>
  json(
    { error: { code: "payload_too_large", message: "The request body is too large. A file sent as base64 is limited to 10 MB; send a larger video (up to 50 MB) with source_url." } },
    { status: 413 },
  );

const noStream = () =>
  json(
    { error: { code: "method_not_allowed", message: "This MCP server answers POST requests with JSON; it does not open a server-sent event stream." } },
    { status: 405, headers: { allow: "POST" } },
  );

export const GET: APIRoute = noStream;
export const DELETE: APIRoute = noStream;

export const POST: APIRoute = async (ctx) => {
  const { request, url } = ctx;
  try {
    // DNS-rebinding protection: browsers send Origin; it must be this site.
    const origin = request.headers.get("origin");
    if (origin && origin !== url.origin) throw forbidden("Cross-origin MCP requests are not allowed.");

    const version = request.headers.get("mcp-protocol-version");
    if (version && !(SUPPORTED_PROTOCOL_VERSIONS as readonly string[]).includes(version)) {
      return json({ error: { code: "bad_request", message: `Unsupported MCP-Protocol-Version ${version}. Supported: ${SUPPORTED_PROTOCOL_VERSIONS.join(", ")}.` } }, { status: 400 });
    }

    const anonymous = isAnonymous(request);
    if (anonymous && wantsSignIn(url)) throw unauthorized("Sign in to use the dewee.sh content tools.");
    const principal = anonymous
      ? null
      : await authenticate({ request, cookies: ctx.cookies, locals: ctx.locals, clientAddress: ctx.clientAddress }, { allowSession: false, allowOAuth: true });

    if (principal) {
      const challenge = publisherChallenge(url, principal.scopes);
      if (challenge) {
        const res = errorResponse(forbidden("Publishing requires posts:read and posts:write. Authorize both or use /mcp for read-only access."));
        res.headers.set("www-authenticate", `Bearer realm="dewee.sh", resource_metadata="${siteOrigin(platformEnv(), url)}${RESOURCE_METADATA_PATH}"${challenge}`);
        return res;
      }
    }

    const maxBytes = anonymous ? ANONYMOUS_MAX_BODY_BYTES : MAX_BODY_BYTES;
    if (Number(request.headers.get("content-length") ?? "0") > maxBytes) {
      return bodyTooLarge();
    }
    const text = await request.text();
    if (text.length > maxBytes) return bodyTooLarge();

    let payload: unknown;
    try {
      payload = JSON.parse(text);
    } catch {
      return json(parseError(), { status: 400 });
    }

    let result;
    if (principal) {
      result = await handlePayload(MCP_SERVER, payload, { env: platformEnv(), principal });
    } else {
      if (callsPrivateTool(payload)) throw unauthorized("Sign in to use this tool.");
      result = await handlePayload(PUBLIC_DOCS_MCP_SERVER, payload, { env: platformEnv() });
    }
    if (result === null) return new Response(null, { status: 202, headers: { "cache-control": "no-store" } });
    return json(result);
  } catch (err) {
    const res = errorResponse(err);
    // RFC 9728: point OAuth clients (Claude, ChatGPT) at the protected resource metadata.
    if (res.status === 401) res.headers.set("www-authenticate", `Bearer realm="dewee.sh", resource_metadata="${siteOrigin(platformEnv(), url)}${RESOURCE_METADATA_PATH}"${publisherChallenge(url)}`);
    return res;
  }
};
