/**
 * GET and HEAD /media/<key> from R2. Video players seek with single byte ranges: a satisfiable one
 * answers 206, one past the end 416, and anything else (several ranges, other units) is ignored.
 */

type Span = { offset: number; length: number };

/** `bytes=a-b`, `bytes=a-` or `bytes=-n` against a file of `size`; null means "serve the whole file". */
export function parseRange(header: string, size: number): Span | "unsatisfiable" | null {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match || (!match[1] && !match[2])) return null;
  if (!match[1]) {
    const suffix = Math.min(Number(match[2]), size);
    return suffix > 0 ? { offset: size - suffix, length: suffix } : "unsatisfiable";
  }
  const first = Number(match[1]);
  const last = match[2] ? Number(match[2]) : Infinity;
  if (last < first) return null;
  if (first >= size) return "unsatisfiable";
  return { offset: first, length: Math.min(last, size - 1) - first + 1 };
}

const notFound = () => new Response("Not found", { status: 404 });

function objectHeaders(object: R2Object, key: string): Headers {
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  headers.set("accept-ranges", "bytes");
  headers.set("cache-control", /[.-][0-9a-f]{8,}\./.test(key) ? "public, max-age=31536000, immutable" : "public, max-age=86400");
  return headers;
}

export async function serveMedia(request: Request, env: Pick<Env, "MEDIA">, key: string): Promise<Response> {
  if (!key || key.includes("..")) return notFound();

  let span: Span | undefined;
  let size = 0;
  const range = request.method === "GET" ? request.headers.get("range") : null;
  if (range) {
    const meta = await env.MEDIA.head(key);
    if (!meta) return notFound();
    size = meta.size;
    const ifRange = request.headers.get("if-range");
    const parsed = !ifRange || ifRange === meta.httpEtag ? parseRange(range, size) : null;
    if (parsed === "unsatisfiable") {
      const headers = objectHeaders(meta, key);
      headers.set("content-range", `bytes */${size}`);
      headers.delete("content-type");
      headers.set("cache-control", "no-store");
      return new Response(null, { status: 416, headers });
    }
    span = parsed ?? undefined;
  }

  const object = await env.MEDIA.get(key, { onlyIf: request.headers, ...(span ? { range: span } : {}) });
  if (!object) return notFound();
  const headers = objectHeaders(object, key);
  if (!("body" in object)) return new Response(null, { status: 304, headers });
  if (request.method === "HEAD") {
    headers.set("content-length", String(object.size));
    await object.body.cancel();
    return new Response(null, { headers });
  }
  if (!span) return new Response(object.body, { headers });
  headers.set("content-range", `bytes ${span.offset}-${span.offset + span.length - 1}/${size}`);
  headers.set("content-length", String(span.length));
  return new Response(object.body, { status: 206, headers });
}
