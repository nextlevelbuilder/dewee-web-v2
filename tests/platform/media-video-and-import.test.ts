import type { APIContext } from "astro";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { validateBlocks } from "../../src/lib/blocks/registry";
import { temporaryMediaWarnings } from "../../src/lib/blocks/temporary-media";
import { createApiKey } from "../../src/lib/server/auth/api-key-store";
import { PART_BYTES } from "../../src/lib/server/media/media-import";
import { mediaJsonBody, sniffMediaType, uploadFromJson, uploadMedia } from "../../src/lib/server/media/media-upload";
import { parseRange, serveMedia } from "../../src/lib/server/media/serve-media";
import { checkSourceUrl, FETCH_TIMEOUT_MS } from "../../src/lib/server/media/source-url";
import { handleMessage } from "../../src/lib/server/mcp/json-rpc";
import { MCP_SERVER, type McpCtx } from "../../src/lib/server/mcp/mcp-tools";
import { openApiDocument } from "../../src/lib/server/api/openapi-spec";
import { sqliteD1 } from "../helpers/sqlite-d1";
import { memoryR2 } from "../helpers/memory-r2";

const bindings = vi.hoisted(() => ({}) as Record<string, unknown>);
vi.mock("cloudflare:workers", () => ({ env: bindings }));
const { handleV1 } = await import("../../src/lib/server/api/v1-router");

const MB = 1024 * 1024;
const text = (s: string) => new TextEncoder().encode(s);
const ftyp = (brand: string) => text(`\0\0\0\x18ftyp${brand}\0\0\0\0isomavc1`);
const ebml = (docType: string) => new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 0x80 | (7 + docType.length), 0x42, 0x86, 0x81, 0x01, 0x42, 0x82, 0x80 | docType.length, ...text(docType)]);
const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
const mp4 = ftyp("isom");
const webm = ebml("webm");
/** A file of `size` bytes that starts like `head`; the rest counts up so reordered parts show. */
function sized(head: Uint8Array, size: number) {
  const out = new Uint8Array(size);
  for (let i = 0; i < size; i += 4096) out[i] = (i / 4096) % 251;
  out.set(head);
  return out;
}
const base64 = (bytes: Uint8Array) => Buffer.from(bytes).toString("base64");
const same = (a: Uint8Array, b: Uint8Array) => Buffer.from(a).equals(Buffer.from(b));

function setup() {
  const { d1, raw } = sqliteD1();
  const r2 = memoryR2();
  const env = { DB: d1, MEDIA: r2.bucket, CDN_URL: "https://cdn.dewee.sh", SITE_URL: "https://dewee.sh" };
  Object.assign(bindings, env);
  const audit = () => raw.prepare("SELECT target, detail FROM audit_log WHERE action = 'media.upload'").all() as { target: string; detail: string }[];
  return { d1, raw, env: env as unknown as Env, r2, audit };
}

/** A body delivered in chunks; `pulled()` is how much the reader has taken. */
function chunked(bytes: Uint8Array, chunk = MB) {
  let at = 0;
  let cancelled = false;
  const stream = new ReadableStream<Uint8Array>(
    {
      pull(c) {
        if (at >= bytes.length) return c.close();
        c.enqueue(bytes.slice(at, at + chunk));
        at += chunk;
      },
      cancel() {
        cancelled = true;
      },
    },
    { highWaterMark: 0 },
  );
  return { stream, pulled: () => at, cancelled: () => cancelled };
}

/** Stubs fetch with a map of URL to response and records what was requested. */
function host(routes: Record<string, () => Response>) {
  const requests: { url: string; init: RequestInit }[] = [];
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    requests.push({ url, init });
    const route = routes[url];
    if (!route) throw new Error(`unreachable ${url}`);
    return route();
  });
  return requests;
}
const file = (bytes: Uint8Array, headers: Record<string, string> = {}) => () => new Response(chunked(bytes).stream, { headers });
const redirect = (location: string) => () => new Response("moved", { status: 302, headers: { location } });
const LINK = "https://files.example.com/a/clip?signature=SECRETSIG";
const fromLink = (t: ReturnType<typeof setup>, url = LINK, extra: Record<string, string> = {}) => uploadFromJson(t.env, { source_url: url, ...extra }, "key:test");

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("video types come from the bytes", () => {
  it("accepts the MP4 video brands and WebM", () => {
    for (const brand of ["isom", "iso2", "iso4", "iso5", "iso6", "mp41", "mp42", "avc1", "M4V ", "dash"]) expect(sniffMediaType(ftyp(brand)), brand).toBe("video/mp4");
    expect(sniffMediaType(webm)).toBe("video/webm");
  });

  it("refuses other ftyp brands and Matroska, and keeps AVIF an image", () => {
    expect(sniffMediaType(ftyp("avif"))).toBe("image/avif");
    expect(sniffMediaType(ftyp("avis"))).toBe("image/avif");
    for (const brand of ["heic", "qt  ", "M4A ", "mif1"]) expect(sniffMediaType(ftyp(brand)), brand).toBeNull();
    expect(sniffMediaType(ebml("matroska"))).toBeNull();
    expect(sniffMediaType(webm.subarray(0, 4))).toBeNull();
    // "webm" outside the EBML header does not make a file WebM.
    expect(sniffMediaType(new Uint8Array([...ebml("matroska"), ...webm.subarray(9)]))).toBeNull();
  });

  it("stores both, and refuses a declared type that does not match", async () => {
    const t = setup();
    for (const [bytes, type, ext] of [[mp4, "video/mp4", "mp4"], [webm, "video/webm", "webm"]] as const) {
      const stored = await uploadMedia(t.env, { bytes, contentType: type }, "key:test");
      expect(stored).toMatchObject({ content_type: type, size: bytes.length });
      expect(stored.key.endsWith(`.${ext}`)).toBe(true);
      expect(t.r2.objects.get(stored.key)?.httpMetadata.contentType).toBe(type);
    }
    await expect(uploadMedia(t.env, { bytes: mp4, contentType: "video/webm" }, "a")).rejects.toThrow(/is video\/mp4 but was declared as video\/webm/);
    await expect(uploadMedia(t.env, { bytes: png, contentType: "video/mp4" }, "a")).rejects.toThrow(/declared/);
  });

  it("applies 10 MB to images and 25 MB to video bytes", async () => {
    const t = setup();
    await expect(uploadMedia(t.env, { bytes: sized(png, 10 * MB), contentType: null }, "a")).resolves.toMatchObject({ size: 10 * MB });
    await expect(uploadMedia(t.env, { bytes: sized(png, 10 * MB + 1), contentType: null }, "a")).rejects.toThrow("Images are limited to 10 MB.");
    await expect(uploadMedia(t.env, { bytes: sized(mp4, 25 * MB), contentType: null }, "a")).resolves.toMatchObject({ size: 25 * MB });
    await expect(uploadMedia(t.env, { bytes: sized(mp4, 25 * MB + 1), contentType: null }, "a")).rejects.toThrow(/25 MB as the raw request body.*source_url/);
  });

  it("stops base64 at 10 MB for video too, and says what to do instead", async () => {
    const t = setup();
    await expect(uploadFromJson(t.env, { data_base64: base64(sized(mp4, 10 * MB)) }, "a")).resolves.toMatchObject({ size: 10 * MB });
    expect(() => uploadFromJson(t.env, { data_base64: base64(sized(mp4, 10 * MB + 1)) }, "a")).toThrow(/base64 are limited to 10 MB.*source_url/);
  });

  it("takes exactly one of data_base64 and source_url", () => {
    expect(mediaJsonBody.safeParse({ data_base64: "AAAA" }).success).toBe(true);
    expect(mediaJsonBody.safeParse({ source_url: LINK }).success).toBe(true);
    for (const body of [{}, { filename: "a.mp4" }, { data_base64: "AAAA", source_url: LINK }]) {
      const result = mediaJsonBody.safeParse(body);
      expect(result.success).toBe(false);
      expect(result.error?.issues[0].message).toBe("Send exactly one of data_base64 or source_url.");
    }
  });
});

describe("source_url rules", () => {
  const env = { SITE_URL: "https://staging.example-site.com", CDN_URL: "https://files.example-cdn.com" };

  it("takes a public https link, also with the default port written out", () => {
    expect(checkSourceUrl("https://notdewee.sh/a.mp4", env).hostname).toBe("notdewee.sh");
    expect(checkSourceUrl("https://files.example.com:443/a.mp4", env).href).toBe("https://files.example.com/a.mp4");
  });

  it.each([
    ["http://files.example.com/a", /Only https/],
    ["ftp://files.example.com/a", /Only https/],
    ["not a url", /valid URL/],
    ["https://files.example.com:8443/a", /port/],
    ["https://user:pw@files.example.com/a", /password/],
    ["https://user@files.example.com/a", /password/],
    ["https://127.0.0.1/a", /IP address/],
    ["https://127.1/a", /IP address/],
    ["https://0x7f000001/a", /IP address/],
    ["https://[::1]/a", /IP address/],
    ["https://localhost/a", /local or internal/],
    ["https://localhost./a", /local or internal/],
    ["https://api.localhost/a", /local or internal/],
    ["https://printer.local/a", /local or internal/],
    ["https://db.internal./a", /local or internal/],
    ["https://intranet/a", /local or internal/],
    ["https://dewee.sh/media/a.png?x=1", /already stored here. Use https:\/\/dewee.sh\/media\/a.png as it is/],
    ["https://files.example-cdn.com/media/a.png", /already stored here/],
    ["https://staging.example-site.com/a.png", /itself cannot be imported/],
    ["https://dewee.sh/vi/blog", /itself cannot be imported/],
    ["https://staging.dewee.sh/media/a.png", /itself cannot be imported/],
    ["https://app.dewee.sh/a.png", /itself cannot be imported/],
    ["https://API.dewee.sh./a.png", /itself cannot be imported/],
  ])("refuses %s", (url, why) => {
    expect(() => checkSourceUrl(url, env)).toThrow(why);
  });
});

describe("importing from a link", () => {
  it("stores a video, sends nothing of the caller's and keeps only the host", async () => {
    const t = setup();
    const requests = host({ [LINK]: file(mp4, { "content-type": "text/html" }) });
    const stored = await fromLink(t);
    expect(stored).toMatchObject({ content_type: "video/mp4", size: mp4.length });
    expect(requests).toHaveLength(1);
    expect(requests[0].init.redirect).toBe("manual");
    expect(requests[0].init.headers).toEqual({ "user-agent": "dewee-web (+https://dewee.sh)" });
    expect(requests[0].init.method).toBeUndefined();
    const object = t.r2.objects.get(stored.key)!;
    expect(object.customMetadata).toEqual({ uploadedBy: "key:test", sourceHost: "files.example.com" });
    expect(JSON.parse(t.audit()[0].detail)).toEqual({ type: "video/mp4", size: mp4.length, source_host: "files.example.com" });
    expect(JSON.stringify([t.audit(), object.customMetadata, stored])).not.toContain("SECRETSIG");

    const widget = validateBlocks([{ id: "v", type: "Video", props: { title: "Demo", sources: [{ src: stored.url, type: stored.content_type }] } }], { context: "post" });
    expect(widget.ok).toBe(true);
  });

  it("refuses HTML and SVG whatever the host says, without reading the rest", async () => {
    const t = setup();
    for (const head of ["<!doctype html><p>private page</p>", '<svg xmlns="http://www.w3.org/2000/svg">']) {
      const body = chunked(sized(text(head), 20 * MB), 64 * 1024);
      host({ [LINK]: () => new Response(body.stream, { headers: { "content-type": "video/mp4" } }) });
      const error = await fromLink(t).then(() => null, (e: Error) => e);
      expect(error?.message).toMatch(/files are accepted/);
      expect(error?.message).not.toContain("private page");
      expect(body.pulled()).toBeLessThan(MB);
      expect(body.cancelled()).toBe(true);
    }
    expect(t.r2.objects.size).toBe(0);
  });

  it("refuses a declared type that does not match the download", async () => {
    const t = setup();
    host({ [LINK]: file(mp4) });
    await expect(fromLink(t, LINK, { content_type: "video/webm" })).rejects.toThrow(/declared/);
  });

  it("follows up to three redirects, checking every hop", async () => {
    const t = setup();
    const requests = host({
      [LINK]: redirect("/two"),
      "https://files.example.com/two": redirect("https://other.example.com/three"),
      "https://other.example.com/three": redirect("https://cdn.example.net/x"),
      "https://cdn.example.net/x": file(mp4),
    });
    const stored = await fromLink(t);
    expect(requests).toHaveLength(4);
    expect(t.r2.objects.get(stored.key)?.customMetadata.sourceHost).toBe("files.example.com > cdn.example.net");

    for (const target of ["https://db.internal/a", "http://files.example.com/a", "https://10.0.0.1/a", "https://cdn.dewee.sh/a.mp4"]) {
      const seen = host({ [LINK]: redirect(target) });
      await expect(fromLink(t), target).rejects.toThrow(/https|IP address|internal|itself cannot/);
      expect(seen).toHaveLength(1);
    }
  });

  it("gives up on a redirect loop after three hops", async () => {
    const t = setup();
    const requests = host({ [LINK]: redirect(LINK) });
    await expect(fromLink(t)).rejects.toThrow(/more than 3 times/);
    expect(requests).toHaveLength(4);
  });

  it("reports a failing host by status only", async () => {
    const t = setup();
    host({ [LINK]: () => new Response("secret body", { status: 403, headers: { "x-secret": "h" } }) });
    const error = await fromLink(t).then(() => null, (e: Error) => e);
    expect(error?.message).toBe("The host answered HTTP 403 for that link. Check that it is public and still works, then retry.");
    host({});
    await expect(fromLink(t)).rejects.toThrow(/could not be downloaded/);
    await expect(fromLink(t)).rejects.not.toThrow(/SECRETSIG/);
    host({ [LINK]: () => new Response(chunked(new Uint8Array()).stream) });
    await expect(fromLink(t)).rejects.toThrow(/empty file/);
  });

  it("stores a large video as equal multipart parts holding one part at a time", async () => {
    const t = setup();
    for (const size of [PART_BYTES, PART_BYTES + 1, 2 * PART_BYTES, 25 * MB, 50 * MB]) {
      const bytes = sized(mp4, size);
      host({ [LINK]: () => new Response(chunked(bytes, 3 * MB + 7).stream) });
      const stored = await fromLink(t);
      expect(stored.size).toBe(size);
      expect(same(t.r2.objects.get(stored.key)!.bytes, bytes), String(size)).toBe(true);
      expect(t.r2.objects.get(stored.key)?.httpMetadata.contentType).toBe("video/mp4");
      const parts = t.r2.partSizes.get(stored.key);
      if (size <= PART_BYTES) expect(parts).toBeUndefined();
      else {
        expect(parts!.slice(0, -1).every((p) => p === PART_BYTES)).toBe(true);
        expect(parts!.at(-1)).toBeGreaterThan(0);
      }
    }
  });

  it("removes the parts when the storage cannot join them", async () => {
    const t = setup();
    const create = t.r2.bucket.createMultipartUpload.bind(t.r2.bucket);
    t.r2.bucket.createMultipartUpload = async (key, options) => Object.assign(await create(key, options), { complete: () => Promise.reject(new Error("R2 is down")) });
    host({ [LINK]: file(sized(mp4, PART_BYTES + 5)) });
    await expect(fromLink(t)).rejects.toThrow("R2 is down");
    expect([t.r2.aborted.length, t.r2.objects.size, t.audit().length]).toEqual([1, 0, 0]);
  });

  it("counts what arrives, not what content-length claims, and stops at the limit", async () => {
    const t = setup();
    const lying = { "content-length": "12" };
    for (const [head, limit, why] of [[png, 10 * MB, /Images are limited to 10 MB/], [mp4, 50 * MB, /Videos are limited to 50 MB/]] as const) {
      const body = chunked(sized(head, limit + 20 * MB));
      host({ [LINK]: () => new Response(body.stream, { headers: lying }) });
      await expect(fromLink(t)).rejects.toThrow(why);
      expect(body.pulled()).toBeLessThanOrEqual(limit + MB);
      expect(body.cancelled()).toBe(true);
    }
    expect(t.r2.objects.size).toBe(0);
    expect(t.r2.aborted).toHaveLength(1);
    expect(t.audit()).toHaveLength(0);
  });

  it("takes an image at the limit and refuses one byte more", async () => {
    const t = setup();
    host({ [LINK]: file(sized(png, 10 * MB)) });
    await expect(fromLink(t)).resolves.toMatchObject({ size: 10 * MB });
    host({ [LINK]: file(sized(png, 10 * MB + 1)) });
    await expect(fromLink(t)).rejects.toThrow(/Images are limited to 10 MB/);
    host({ [LINK]: file(sized(mp4, 50 * MB + 1)) });
    await expect(fromLink(t)).rejects.toThrow(/Videos are limited to 50 MB/);
  });

  it("gives up after 20 seconds, whether the host never answers or stops sending", async () => {
    vi.useFakeTimers();
    const t = setup();
    const stalls = [() => new Promise<Response>(() => {}), async () => new Response(new ReadableStream({ start: (c) => c.enqueue(sized(mp4, 8192)) }))];
    for (const stall of stalls) {
      vi.stubGlobal("fetch", stall);
      let settled = "";
      const done = fromLink(t).then(() => (settled = "stored"), (e: Error) => (settled = e.message));
      await vi.advanceTimersByTimeAsync(FETCH_TIMEOUT_MS - 1);
      expect(settled).toBe("");
      await vi.advanceTimersByTimeAsync(1);
      await done;
      expect(settled).toMatch(/did not finish within 20 seconds/);
    }
  });
});

describe("REST and MCP", () => {
  async function api(t: ReturnType<typeof setup>, path: string, body: BodyInit | undefined, headers: Record<string, string>) {
    const key = await createApiKey(t.d1, { name: "k", scopes: ["media:write"], ownerEmail: "hi@nextlevelbuilder.io", expiresAt: null });
    const request = new Request(`https://dewee.sh/api/v1${path}`, { method: "POST", headers: { authorization: `Bearer ${key.key}`, ...headers }, body, duplex: "half" } as RequestInit);
    const res = await handleV1({ request, url: new URL(request.url), cookies: { get: () => undefined }, locals: {}, clientAddress: "203.0.113.1" } as unknown as APIContext);
    return { status: res.status, replayed: res.headers.get("idempotency-replayed"), body: (await res.json()) as { data?: { key: string; size: number; content_type: string }; error?: { message: string } } };
  }

  it("takes a raw video up to 25 MB and names the limit beyond it", async () => {
    const t = setup();
    const bytes = sized(mp4, 25 * MB);
    const ok = await api(t, "/media?filename=a.mp4", bytes, { "content-type": "video/mp4" });
    expect(ok.status).toBe(201);
    expect(same(t.r2.objects.get(ok.body.data!.key)!.bytes, bytes)).toBe(true);
    for (const headers of [{}, { "content-length": "5" }] as Record<string, string>[]) {
      const over = await api(t, "/media", chunked(sized(mp4, 25 * MB + 1)).stream, { "content-type": "video/mp4", ...headers });
      expect(over.status).toBe(413);
      expect(over.body.error?.message).toMatch(/limited to 25 MB for a video and 10 MB for an image.*source_url/);
      const odd = sized(mp4, 3 * MB + 7);
      const stored = await api(t, "/media", chunked(odd, 100_000).stream, { "content-type": "video/mp4", ...headers });
      expect(same(t.r2.objects.get(stored.body.data!.key)!.bytes, odd)).toBe(true);
    }
    const image = await api(t, "/media", sized(png, 10 * MB + 1), { "content-type": "image/png" });
    expect(image.status).toBe(413);
    expect(image.body.error?.message).toMatch(/Images are limited to 10 MB.*then retry/);
  });

  it("names the base64 limit when a JSON body is too large", async () => {
    const t = setup();
    const over = await api(t, "/media", JSON.stringify({ data_base64: "A".repeat(14 * MB) }), { "content-type": "application/json" });
    expect(over.status).toBe(413);
    expect(over.body.error?.message).toMatch(/base64 are limited to 10 MB/);
  });

  it("replays a raw upload with the same Idempotency-Key and refuses another file under it", async () => {
    const t = setup();
    const key = await createApiKey(t.d1, { name: "k", scopes: ["media:write"], ownerEmail: "hi@nextlevelbuilder.io", expiresAt: null });
    const send = async (body: Uint8Array) => {
      const request = new Request("https://dewee.sh/api/v1/media", { method: "POST", headers: { authorization: `Bearer ${key.key}`, "content-type": "video/mp4", "idempotency-key": "once" }, body: body as BodyInit });
      const res = await handleV1({ request, url: new URL(request.url), cookies: { get: () => undefined }, locals: {}, clientAddress: "203.0.113.1" } as unknown as APIContext);
      return { status: res.status, replayed: res.headers.get("idempotency-replayed") };
    };
    expect(await send(mp4)).toEqual({ status: 201, replayed: null });
    expect(await send(mp4)).toEqual({ status: 201, replayed: "true" });
    expect((await send(sized(mp4, 64))).status).toBe(422);
    expect(t.r2.objects.size).toBe(1);
  });

  it("compares the whole file under an Idempotency-Key, not only its start", async () => {
    const t = setup();
    const key = await createApiKey(t.d1, { name: "k", scopes: ["media:write"], ownerEmail: "hi@nextlevelbuilder.io", expiresAt: null });
    const first = sized(mp4, 20_000);
    const second = first.slice();
    second[19_999] ^= 1;
    const statuses = [];
    for (const body of [first, second]) {
      const request = new Request("https://dewee.sh/api/v1/media", { method: "POST", headers: { authorization: `Bearer ${key.key}`, "content-type": "video/mp4", "idempotency-key": "once" }, body: body as BodyInit });
      statuses.push((await handleV1({ request, url: new URL(request.url), cookies: { get: () => undefined }, locals: {}, clientAddress: "203.0.113.1" } as unknown as APIContext)).status);
    }
    expect(statuses).toEqual([201, 422]);
  });

  it("warns about temporary media when only blocks are checked", async () => {
    const t = setup();
    const blocks = [{ id: "v", type: "Video", props: { title: "Demo", sources: [{ src: "https://media.zernio.com/temp/a.mp4", type: "video/mp4" }] } }];
    const res = await api(t, "/blocks/validate", JSON.stringify({ blocks, context: "post" }), { "content-type": "application/json" });
    expect((res.body.data as unknown as { warnings: string[] }).warnings).toHaveLength(1);
  });

  it("imports by source_url over JSON and refuses both or neither", async () => {
    const t = setup();
    host({ [LINK]: file(webm) });
    const ok = await api(t, "/media", JSON.stringify({ source_url: LINK }), { "content-type": "application/json" });
    expect(ok.status).toBe(201);
    expect(ok.body.data?.content_type).toBe("video/webm");
    for (const body of [{}, { source_url: LINK, data_base64: base64(webm) }]) {
      expect((await api(t, "/media", JSON.stringify(body), { "content-type": "application/json" })).status).toBe(422);
    }
  });

  it("offers source_url on the MCP tool under media:write only", async () => {
    const t = setup();
    host({ [LINK]: file(mp4) });
    const call = async (scopes: string[], args: unknown) => {
      const ctx = { env: t.env, principal: { scopes, actor: "key:test" } } as unknown as McpCtx;
      return ((await handleMessage(MCP_SERVER, { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "upload_media", arguments: args } }, ctx)) as { result: { isError?: boolean; structuredContent: Record<string, unknown> } }).result;
    };
    expect((await call(["media:write"], { source_url: LINK })).structuredContent).toMatchObject({ content_type: "video/mp4" });
    expect((await call(["media:write"], {})).isError).toBe(true);
    expect((await call(["posts:write"], { source_url: LINK })).isError).toBe(true);
  });

  it("lists the video types and source_url in the OpenAPI contract", () => {
    const doc = openApiDocument("https://dewee.sh") as any;
    const content = doc.paths["/media"].post.requestBody.content;
    expect(Object.keys(content)).toEqual(expect.arrayContaining(["video/mp4", "video/webm", "image/png"]));
    expect(Object.keys(content["application/json"].schema.properties)).toContain("source_url");
    expect(doc.components.schemas.Page.properties.warnings.type).toBe("array");
  });
});

describe("serving /media", () => {
  async function stored(bytes: Uint8Array, type: string, ext: string) {
    const t = setup();
    const key = `media/2026/09/0b7a3a52-1111-4222-8333-444455556666.${ext}`;
    await t.r2.bucket.put(key, bytes, { httpMetadata: { contentType: type } });
    const get = (headers: Record<string, string> = {}, method = "GET", path = key) => serveMedia(new Request(`https://dewee.sh/media/${path}`, { method, headers }), t.env, path);
    return { key, get };
  }
  const bytes = text("0123456789");
  const body = async (res: Response) => new TextDecoder().decode(await res.arrayBuffer());

  it("serves the whole file with its type, and HEAD without a body", async () => {
    for (const [type, ext] of [["video/mp4", "mp4"], ["video/webm", "webm"], ["image/png", "png"]] as const) {
      const { get } = await stored(bytes, type, ext);
      const res = await get();
      expect([res.status, res.headers.get("content-type"), res.headers.get("accept-ranges")]).toEqual([200, type, "bytes"]);
      expect(res.headers.get("cache-control")).toContain("immutable");
      expect(await body(res)).toBe("0123456789");
      const head = await get({ range: "bytes=0-1" }, "HEAD");
      expect([head.status, head.headers.get("content-length"), await body(head)]).toEqual([200, "10", ""]);
    }
  });

  it.each([
    ["bytes=2-4", "234", "bytes 2-4/10"],
    ["bytes=7-", "789", "bytes 7-9/10"],
    ["bytes=-3", "789", "bytes 7-9/10"],
    ["bytes=8-99", "89", "bytes 8-9/10"],
  ])("answers %s with 206", async (range, part, contentRange) => {
    const { get } = await stored(bytes, "video/mp4", "mp4");
    const res = await get({ range });
    expect([res.status, res.headers.get("content-range"), res.headers.get("content-length")]).toEqual([206, contentRange, String(part.length)]);
    expect(await body(res)).toBe(part);
  });

  it("answers 416 past the end and ignores ranges it does not serve", async () => {
    const { get } = await stored(bytes, "video/mp4", "mp4");
    for (const range of ["bytes=10-", "bytes=20-30", "bytes=-0"]) {
      const res = await get({ range });
      expect([res.status, res.headers.get("content-range"), res.headers.get("cache-control")], range).toEqual([416, "bytes */10", "no-store"]);
    }
    for (const range of ["bytes=0-1,4-5", "items=0-1", "bytes=5-2", "bytes=-"]) expect((await get({ range })).status, range).toBe(200);
    expect((await get({ range: "bytes=0-1", "if-range": '"old"' })).status).toBe(200);
    const etag = (await get()).headers.get("etag")!;
    expect((await get({ range: "bytes=0-1", "if-range": etag })).status).toBe(206);
    expect((await get({ range: "bytes=0-1", "if-none-match": etag })).status).toBe(304);
    expect(parseRange("bytes=0-0", 0)).toBe("unsatisfiable");
  });

  it("keeps conditional requests and missing keys", async () => {
    const { get, key } = await stored(bytes, "image/png", "png");
    const etag = (await get()).headers.get("etag")!;
    expect((await get({ "if-none-match": etag })).status).toBe(304);
    expect((await get({}, "GET", "media/nope.png")).status).toBe(404);
    expect((await get({ range: "bytes=0-1" }, "GET", "media/nope.png")).status).toBe(404);
    expect((await get({}, "GET", `../${key}`)).status).toBe(404);
  });
});

describe("temporary media warnings", () => {
  const temp = (name: string) => `https://media.zernio.com/temp/${name}?sig=abc`;
  const video = (src: string) => ({ id: "v", type: "Video", props: { title: "Demo", sources: [{ src, type: "video/mp4" }] } });

  it("finds covers, Markdown images and widgets, once per link, without the query", () => {
    const [warning, ...more] = temporaryMediaWarnings({
      cover: temp("cover.png"),
      body_md: `![shot](${temp("shot.png")})\n\n![again](${temp("cover.png")})`,
      blocks: [video(temp("clip.mp4")), { type: "Markdown", props: { text: `![m](${temp("inner.png")})` } }],
    });
    expect(more).toEqual([]);
    expect(warning).toContain("4 media links are temporary");
    expect(warning).toContain("first: media.zernio.com/…/cover.png");
    expect(warning).toContain("upload_media with source_url");
    expect(warning).not.toContain("sig=");
  });

  it("stays quiet for stored media, plain links, code samples and other paths", () => {
    expect(
      temporaryMediaWarnings({
        cover: "https://cdn.dewee.sh/media/a.png",
        body_md: `[a link](${temp("a.png")})\n\n\`![x](${temp("b.png")})\`\n\n![ok](https://media.zernio.com/kept/c.png)`,
        blocks: [{ type: "CodeBlock", props: { code: temp("d.png") } }],
      }),
    ).toEqual([]);
  });

  it("covers the share image, and stays quiet instead of failing on text that cannot be parsed", () => {
    expect(temporaryMediaWarnings({ seo: { ogImage: temp("og.png") } })).toHaveLength(1);
    expect(temporaryMediaWarnings({ body_md: ">".repeat(20_000) })).toEqual([]);
    expect(temporaryMediaWarnings({ body_md: `${">".repeat(20_000)} ![x](${temp("a.png")})` })).toEqual([]);
  });

  it("is returned by create_post, update_post and validate_post, and never blocks the write", async () => {
    const t = setup();
    const call = async (name: string, args: unknown) => {
      const ctx = { env: t.env, principal: { scopes: ["posts:write", "pages:write"], actor: "key:test" } } as unknown as McpCtx;
      const res = (await handleMessage(MCP_SERVER, { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }, ctx)) as { result: { isError?: boolean; structuredContent: { warnings?: string[]; valid?: boolean; id?: string } } };
      expect(res.result.isError, name).toBeUndefined();
      return res.result.structuredContent;
    };
    const content = { title: "Clip", body_md: "::widget{id=\"v\"}", blocks: [video(temp("clip.mp4"))] };
    const dry = await call("validate_post", { content });
    expect([dry.valid, dry.warnings?.length]).toEqual([true, 1]);
    const created = await call("create_post", content);
    expect(created.warnings).toHaveLength(1);
    expect((await call("update_post", { id: created.id, title: "Renamed" })).warnings).toHaveLength(1);
    expect((await call("validate_post", { id: created.id, content: { title: "x" } })).warnings).toHaveLength(1);

    const fixed = await call("update_post", { id: created.id, blocks: [video("https://cdn.dewee.sh/media/a.mp4")] });
    expect(fixed).not.toHaveProperty("warnings");
    expect(await call("validate_post", { id: created.id, content: { title: "x" } })).not.toHaveProperty("warnings");
    expect(await call("create_page", { title: "Page", cover: temp("p.png") })).not.toHaveProperty("warnings");
  });
});
