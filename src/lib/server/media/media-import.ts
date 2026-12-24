/**
 * Stores a file from a link while holding at most one part of it in memory. R2 needs either a known
 * length or a multipart upload for data that arrives in pieces, and the remote content-length cannot
 * be trusted, so: one buffer the size of the image limit; a file that fits it is stored with a single
 * put, and a longer one (only a video may be) goes up as equal multipart parts from the same buffer.
 */
import { badRequest } from "../api/api-errors";
import { checkType, MAX_IMAGE_BYTES, maxBytesFor, SNIFF_BYTES, tooLargeFor } from "./media-types";
import { newObject, recordUpload, type MediaEnv, type MediaOrigin, type MediaResult } from "./media-store";
import { openDownload } from "./source-url";

/** At least R2's 5 MiB minimum part size; equal to the image limit so images never need multipart. */
export const PART_BYTES = MAX_IMAGE_BYTES;

export async function importMedia(
  env: MediaEnv,
  input: { sourceUrl: string; contentType: string | null; filename?: string | null },
  actor: string,
): Promise<MediaResult> {
  const download = await openDownload(input.sourceUrl, env);
  // Both ends of a redirect: the host the caller named and the one that sent the file.
  const hosts = new Set([new URL(input.sourceUrl).hostname, download.url.hostname]);
  const origin: MediaOrigin = { actor, filename: input.filename, sourceHost: [...hosts].join(" > ") };
  const part = new Uint8Array(PART_BYTES);
  const parts: R2UploadedPart[] = [];
  let upload: R2MultipartUpload | undefined;
  let key = "";
  let type: string | undefined;
  let filled = 0;
  let size = 0;
  /** Decides the type from the first bytes and applies its limit to what has arrived so far. */
  const identify = () => {
    type ??= checkType(part.subarray(0, Math.min(filled, SNIFF_BYTES)), input.contentType);
    if (size > maxBytesFor(type)) throw tooLargeFor(type);
    return type;
  };
  try {
    for await (const chunk of download.chunks) {
      size += chunk.length;
      for (let at = 0; at < chunk.length; ) {
        // A full buffer is sent only once more data is known to follow, so no part is ever empty.
        if (filled === PART_BYTES) {
          if (!upload) {
            const object = newObject(identify(), origin);
            key = object.key;
            upload = await env.MEDIA.createMultipartUpload(key, object.options);
          }
          parts.push(await upload.uploadPart(parts.length + 1, part));
          filled = 0;
        }
        const take = Math.min(PART_BYTES - filled, chunk.length - at);
        part.set(chunk.subarray(at, at + take), filled);
        filled += take;
        at += take;
      }
      // Refuse a web page or an oversized image without downloading the rest of it.
      if (type || filled >= SNIFF_BYTES) identify();
    }
    if (size === 0) throw badRequest("The link returned an empty file.");
    if (upload) {
      parts.push(await upload.uploadPart(parts.length + 1, part.subarray(0, filled)));
      await upload.complete(parts);
      upload = undefined;
    } else {
      const object = newObject(identify(), origin);
      key = object.key;
      await env.MEDIA.put(key, part.subarray(0, filled), object.options);
    }
  } catch (err) {
    await upload?.abort().catch(() => {});
    throw err;
  } finally {
    download.close();
  }
  return recordUpload(env, key, type as string, size, origin);
}
