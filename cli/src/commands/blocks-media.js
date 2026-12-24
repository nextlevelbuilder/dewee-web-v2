/** `blocks list|schema` and `media upload`. */
import { readFile, stat } from "node:fs/promises";
import { basename, extname } from "node:path";
import { stringFlag } from "../args.js";
import { apiRequest } from "../http.js";
import { info, printJson, printTable } from "../output.js";

const MEDIA_TYPES = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif", ".avif": "image/avif", ".mp4": "video/mp4", ".webm": "video/webm" };
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 25 * 1024 * 1024;
const MEDIA_USAGE = "Usage: dewee-web media upload <file> | --from-url <https link> [--filename name]";

/**
 * @param {{ url: string, apiKey: string | null }} config
 * @param {string[]} args
 * @param {Record<string, string | true>} flags
 */
export async function blocksCommand(config, [action, type], flags) {
  // Block metadata is public, so these work before `auth login` and send no credentials.
  const get = async (/** @type {string} */ path) => {
    let res;
    try {
      res = await fetch(`${config.url}/api/v1${path}`, { headers: { accept: "application/json" } });
    } catch (err) {
      throw new Error(`Could not reach ${config.url}: ${err instanceof Error ? err.message : err}`);
    }
    const body = await res.json().catch(() => null);
    if (!res.ok) throw new Error(body?.error?.message ?? `HTTP ${res.status}`);
    return body;
  };
  if (action === "list") {
    const context = stringFlag(flags, "context");
    if (context !== undefined && context !== "page" && context !== "post") throw new Error("--context must be page or post.");
    const body = await get(context ? `/blocks?context=${context}` : "/blocks");
    if (flags.json) return printJson(body);
    printTable(["type", "used in", "description"], body.data.map((/** @type {any} */ b) => [b.type, (b.contexts ?? ["page"]).join(", "), b.description]), 90);
    return;
  }
  if (action === "schema") {
    if (!type) throw new Error("Usage: dewee-web blocks schema <Type>");
    return printJson((await get(`/blocks/${encodeURIComponent(type)}`)).data);
  }
  throw new Error(`Unknown command "blocks ${action ?? ""}". Use \`blocks list\` or \`blocks schema <Type>\`.`);
}

/**
 * The request for one upload: the file's bytes, or a link the site downloads itself.
 * @param {string | undefined} file
 * @param {Record<string, string | true>} flags
 */
async function mediaRequest(file, flags) {
  const sourceUrl = stringFlag(flags, "from-url");
  const filename = stringFlag(flags, "filename");
  if (Boolean(file) === (sourceUrl !== undefined)) throw new Error(MEDIA_USAGE);
  if (sourceUrl !== undefined) return { path: "/media", options: { json: { source_url: sourceUrl, ...(filename ? { filename } : {}) } } };
  const path = /** @type {string} */ (file);
  const type = MEDIA_TYPES[/** @type {keyof typeof MEDIA_TYPES} */ (extname(path).toLowerCase())];
  if (!type) throw new Error(`Only these files can be uploaded: ${Object.keys(MEDIA_TYPES).join(", ")}.`);
  const limit = type.startsWith("video/") ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
  const size = (await stat(path)).size;
  if (size > limit) throw new Error(`${path} is ${(size / 1048576).toFixed(1)} MB; the limit for ${type.startsWith("video/") ? "videos" : "images"} is ${limit / 1048576} MB.${type.startsWith("video/") ? " A public link can be up to 50 MB: use --from-url." : ""}`);
  const bytes = new Uint8Array(await readFile(path));
  return { path: `/media?filename=${encodeURIComponent(filename ?? basename(path))}`, options: { bytes, contentType: type } };
}

/**
 * @param {{ url: string, apiKey: string | null }} config
 * @param {string[]} args
 * @param {Record<string, string | true>} flags
 */
export async function mediaCommand(config, [action, file], flags) {
  if (action !== "upload") throw new Error(MEDIA_USAGE);
  const { path, options } = await mediaRequest(file, flags);
  const res = await apiRequest(config, "POST", path, options);
  if (flags.json) return printJson(res.data);
  info(`Uploaded ${res.data.data.size} bytes.`);
  process.stdout.write(`${res.data.data.url}\n`);
  info(`Fallback: ${config.url}${res.data.data.fallback_url}`);
}
