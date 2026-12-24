/**
 * Writes to the R2 bucket MEDIA (served at cdn.dewee.sh, and at /media/<key> by the worker).
 * Keys are `media/<yyyy>/<mm>/<uuid>.<ext>`.
 */
import { auditStatement } from "../auth/audit-log";
import { MEDIA_TYPES } from "./media-types";

export type MediaEnv = Pick<Env, "MEDIA" | "DB" | "CDN_URL" | "SITE_URL">;
export type MediaResult = { key: string; url: string; fallback_url: string; content_type: string; size: number };
export type MediaOrigin = { actor: string; filename?: string | null; sourceHost?: string };

export function mediaKey(ext: string, at: Date, id: string = crypto.randomUUID()): string {
  const yyyy = at.getUTCFullYear();
  const mm = String(at.getUTCMonth() + 1).padStart(2, "0");
  return `media/${yyyy}/${mm}/${id}.${ext}`;
}

const safeName = (filename: string | null | undefined) => (filename ?? "").replace(/[^\w.\- ]+/g, "").slice(0, 120);

/** The key and R2 metadata of a new file. Of a source link only the host is kept: the rest may hold a signature. */
export function newObject(type: string, origin: MediaOrigin) {
  const name = safeName(origin.filename);
  return {
    key: mediaKey(MEDIA_TYPES[type], new Date()),
    options: {
      httpMetadata: { contentType: type, cacheControl: "public, max-age=31536000, immutable" },
      customMetadata: { uploadedBy: origin.actor, ...(name ? { originalName: name } : {}), ...(origin.sourceHost ? { sourceHost: origin.sourceHost } : {}) },
    },
  };
}

/** Audits a stored file and describes it to the caller. */
export async function recordUpload(env: MediaEnv, key: string, type: string, size: number, origin: MediaOrigin): Promise<MediaResult> {
  const detail = { type, size, name: safeName(origin.filename) || undefined, source_host: origin.sourceHost };
  await auditStatement(env.DB, origin.actor, "media.upload", key, detail).run();
  const cdn = (env.CDN_URL || "https://cdn.dewee.sh").replace(/\/+$/, "");
  return { key, url: `${cdn}/${key}`, fallback_url: `/media/${key}`, content_type: type, size };
}
