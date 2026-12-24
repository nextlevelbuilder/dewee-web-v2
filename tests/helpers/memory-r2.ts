/**
 * An in-memory R2 bucket for tests: put, head, get (with range and If-None-Match) and multipart
 * uploads, with R2's rule that every part but the last has the same size of at least 5 MiB.
 */
type Meta = { httpMetadata?: { contentType?: string }; customMetadata?: Record<string, string> };
type Stored = { bytes: Uint8Array; httpMetadata: { contentType?: string }; customMetadata: Record<string, string>; etag: string };

export function memoryR2() {
  const objects = new Map<string, Stored>();
  const partSizes = new Map<string, number[]>();
  const aborted: string[] = [];
  let version = 0;
  const save = (key: string, bytes: Uint8Array, meta: Meta) => {
    objects.set(key, { bytes, httpMetadata: meta.httpMetadata ?? {}, customMetadata: meta.customMetadata ?? {}, etag: `e${++version}` });
  };
  const describe = (o: Stored) => ({
    size: o.bytes.length,
    httpEtag: `"${o.etag}"`,
    writeHttpMetadata: (h: Headers) => {
      if (o.httpMetadata.contentType) h.set("content-type", o.httpMetadata.contentType);
    },
  });

  const bucket = {
    async put(key: string, value: Uint8Array, meta: Meta) {
      save(key, value.slice(), meta);
    },
    async head(key: string) {
      const o = objects.get(key);
      return o ? describe(o) : null;
    },
    async get(key: string, opts: { onlyIf?: Headers; range?: { offset: number; length: number } } = {}) {
      const o = objects.get(key);
      if (!o) return null;
      if (opts.onlyIf?.get("if-none-match") === `"${o.etag}"`) return describe(o);
      const bytes = opts.range ? o.bytes.slice(opts.range.offset, opts.range.offset + opts.range.length) : o.bytes;
      return { ...describe(o), body: new Response(bytes as BodyInit).body! };
    },
    async createMultipartUpload(key: string, meta: Meta) {
      const parts: Uint8Array[] = [];
      return {
        async uploadPart(partNumber: number, value: Uint8Array) {
          parts[partNumber - 1] = value.slice();
          return { partNumber, etag: `p${partNumber}` };
        },
        async complete() {
          const sizes = parts.map((p) => p.length);
          if (sizes.slice(0, -1).some((s) => s !== sizes[0] || s < 5 * 1024 * 1024)) throw new Error("R2: bad part sizes");
          partSizes.set(key, sizes);
          save(key, new Uint8Array(Buffer.concat(parts)), meta);
        },
        async abort() {
          aborted.push(key);
        },
      };
    },
  };
  return { bucket: bucket as unknown as R2Bucket, objects, partSizes, aborted };
}
