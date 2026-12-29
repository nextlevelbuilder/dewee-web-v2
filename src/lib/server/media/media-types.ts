/**
 * Which files the media library stores, how large each may be, and how the type is read from the
 * bytes. A declared type or a file name never decides anything.
 */
import { ApiError, badRequest } from "../api/api-errors";

export const IMAGE_TYPES: Readonly<Record<string, string>> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};
export const VIDEO_TYPES: Readonly<Record<string, string>> = { "video/mp4": "mp4", "video/webm": "webm" };
export const MEDIA_TYPES: Readonly<Record<string, string>> = { ...IMAGE_TYPES, ...VIDEO_TYPES };

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
/** Links only: a linked file is stored as it arrives. */
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
/** A raw request body is held in memory whole, and visitors of the site share that memory. */
export const MAX_RAW_VIDEO_BYTES = 25 * 1024 * 1024;
/** Base64 is held as text and again as bytes, so the Worker's memory sets a lower limit for every type. */
export const MAX_BASE64_BYTES = 10 * 1024 * 1024;

/** Enough of the start of a file to tell every accepted type apart. */
export const SNIFF_BYTES = 4096;

/** `ftyp` major brands that mean an MP4 video. AVIF, HEIC and QuickTime have other brands. */
const MP4_BRANDS = new Set(["isom", "iso2", "iso4", "iso5", "iso6", "mp41", "mp42", "avc1", "M4V ", "dash"]);

const ascii = (bytes: Uint8Array, start: number, end: number) => String.fromCharCode(...bytes.subarray(start, end));

export const tooLarge = (message: string) => new ApiError(413, "payload_too_large", message);
export const imageTooLarge = () => tooLarge("Images are limited to 10 MB. Make the image smaller, for example as WebP, then retry.");
/** The type of a raw body is not known yet when its size is refused. */
export const rawTooLarge = () => tooLarge("The raw request body is limited to 25 MB for a video and 10 MB for an image. Send a video of up to 50 MB with source_url, or make the file smaller, then retry.");
export const videoTooLarge = () => tooLarge("Videos are limited to 50 MB with source_url, 25 MB as the raw request body and 10 MB as base64. Send a link with source_url or compress the video, then retry.");

/** Reads one EBML variable-length integer; `keepMarker` for element ids, which include the length bit. */
function vint(bytes: Uint8Array, at: number, keepMarker: boolean): { value: number; length: number } | null {
  const first = bytes[at];
  if (!first) return null;
  const length = Math.clz32(first) - 23;
  if (at + length > bytes.length) return null;
  let value = keepMarker ? first : first & (0xff >> length);
  for (let i = 1; i < length; i++) value = value * 256 + bytes[at + i];
  return { value, length };
}

/** The DocType of an EBML file ("webm", "matroska", ...), read only from inside the EBML header. */
function ebmlDocType(bytes: Uint8Array): string | null {
  if (!(bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3)) return null;
  const header = vint(bytes, 4, false);
  if (!header) return null;
  let at = 4 + header.length;
  const end = Math.min(bytes.length, at + header.value);
  while (at < end) {
    const id = vint(bytes, at, true);
    const size = id && vint(bytes, at + id.length, false);
    if (!id || !size) return null;
    const data = at + id.length + size.length;
    if (data + size.value > end) return null;
    if (id.value === 0x4282) return ascii(bytes, data, data + Math.min(size.value, 16)).replace(/\0+$/, "");
    at = data + size.value;
  }
  return null;
}

/** Detects the type from magic bytes; null for anything else (including SVG, HTML and Matroska). */
export function sniffMediaType(bytes: Uint8Array): string | null {
  if (bytes.length >= 8 && bytes[0] === 0x89 && ascii(bytes, 1, 4) === "PNG" && bytes[4] === 0x0d && bytes[5] === 0x0a) return "image/png";
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length >= 6 && /^GIF8[79]a$/.test(ascii(bytes, 0, 6))) return "image/gif";
  if (bytes.length >= 12 && ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 12) === "WEBP") return "image/webp";
  if (bytes.length >= 12 && ascii(bytes, 4, 8) === "ftyp") {
    const brand = ascii(bytes, 8, 12);
    if (/^avi[fs]$/.test(brand)) return "image/avif";
    return MP4_BRANDS.has(brand) ? "video/mp4" : null;
  }
  return ebmlDocType(bytes) === "webm" ? "video/webm" : null;
}

/** The type of a file from its first bytes, refused when unknown or not what the caller declared. */
export function checkType(head: Uint8Array, declared: string | null): string {
  const sniffed = sniffMediaType(head);
  if (!sniffed) {
    throw new ApiError(415, "unsupported_media_type", `Only ${Object.keys(MEDIA_TYPES).join(", ")} files are accepted, and this is none of them. A link may have opened a web or sign-in page: use the direct download link.`);
  }
  const type = (declared ?? "").split(";")[0].trim().toLowerCase();
  if (type && type !== "application/octet-stream" && type !== sniffed && !(type === "image/jpg" && sniffed === "image/jpeg")) {
    throw new ApiError(415, "unsupported_media_type", `The file is ${sniffed} but was declared as ${type}.`);
  }
  return sniffed;
}

export const maxBytesFor = (type: string) => (type in VIDEO_TYPES ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES);
export const tooLargeFor = (type: string) => (type in VIDEO_TYPES ? videoTooLarge() : imageTooLarge());

/** Validates the type and size of a file held in memory; returns the canonical content type. */
export function checkUpload(bytes: Uint8Array, declared: string | null): string {
  if (bytes.length === 0) throw badRequest("The upload is empty.");
  const type = checkType(bytes.subarray(0, SNIFF_BYTES), declared);
  if (bytes.length > (type in VIDEO_TYPES ? MAX_RAW_VIDEO_BYTES : MAX_IMAGE_BYTES)) throw tooLargeFor(type);
  return type;
}
