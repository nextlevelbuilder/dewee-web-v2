/**
 * Media uploads: images up to 10 MB and MP4/WebM videos, as bytes, base64 or a link. The type comes
 * from the file's magic bytes (media-types.ts), a declared type must match it, and SVG is refused
 * because it can carry script.
 */
import { z } from "zod";
import { badRequest } from "../api/api-errors";
import { checkUpload, MAX_BASE64_BYTES, tooLarge } from "./media-types";
import { importMedia } from "./media-import";
import { newObject, recordUpload, type MediaEnv, type MediaResult } from "./media-store";

export * from "./media-types";
export { mediaKey, type MediaEnv, type MediaResult } from "./media-store";

/** JSON form of an upload (MCP and API clients that cannot send raw bytes). */
export const mediaJsonBody = z
  .object({
    data_base64: z.string().min(1).optional().describe("The file bytes, base64 (a data: URL prefix is accepted), up to 10 MB. Send this or source_url."),
    source_url: z.string().min(1).max(2048).optional().describe("A public https:// link to download the file from (images up to 10 MB, videos up to 50 MB). Send this or data_base64."),
    content_type: z.string().max(40).optional().describe("image/png, image/jpeg, image/webp, image/gif, image/avif, video/mp4 or video/webm."),
    filename: z.string().max(120).optional(),
  })
  .strict()
  .refine((body) => (body.data_base64 === undefined) !== (body.source_url === undefined), { message: "Send exactly one of data_base64 or source_url." });

export const base64TooLarge = () => tooLarge("Files sent as base64 are limited to 10 MB. Send a larger video with source_url (up to 50 MB) or as the raw request body (up to 25 MB).");

/** Decodes base64 (optionally a data: URL) with a size check before allocating. */
export function decodeBase64(input: string): Uint8Array<ArrayBuffer> {
  const b64 = input.replace(/^data:[^;,]+;base64,/, "").replace(/\s+/g, "");
  const padding = b64.endsWith("==") ? 2 : b64.endsWith("=") ? 1 : 0;
  if (Math.floor((b64.length * 3) / 4) - padding > MAX_BASE64_BYTES) throw base64TooLarge();
  let bin: string;
  try {
    bin = atob(b64);
  } catch {
    throw badRequest("`data_base64` is not valid base64.");
  }
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export async function uploadMedia(
  env: MediaEnv,
  input: { bytes: Uint8Array; contentType: string | null; filename?: string | null },
  actor: string,
): Promise<MediaResult> {
  const type = checkUpload(input.bytes, input.contentType);
  const origin = { actor, filename: input.filename };
  const object = newObject(type, origin);
  await env.MEDIA.put(object.key, input.bytes, object.options);
  return recordUpload(env, object.key, type, input.bytes.length, origin);
}

/** The JSON form, shared by the MCP tool and REST: decode the bytes or fetch the link. */
export function uploadFromJson(env: MediaEnv, body: z.infer<typeof mediaJsonBody>, actor: string): Promise<MediaResult> {
  const contentType = body.content_type ?? null;
  if (body.source_url !== undefined) return importMedia(env, { sourceUrl: body.source_url, contentType, filename: body.filename }, actor);
  return uploadMedia(env, { bytes: decodeBase64(body.data_base64 ?? ""), contentType, filename: body.filename }, actor);
}
