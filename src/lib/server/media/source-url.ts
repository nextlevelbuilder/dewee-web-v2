/**
 * Downloads a file the caller linked to (`source_url`). Only public https hosts are reached, every
 * redirect hop is checked like the first link, nothing of the caller's is sent, and no error
 * repeats the link, the remote body or its headers. A Worker has no route to private networks, so
 * checking the name is what is left to do here.
 */
import { SITE } from "../../../content/site";
import { ApiError, badRequest } from "../api/api-errors";

export const MAX_REDIRECTS = 3;
export const FETCH_TIMEOUT_MS = 20_000;

const REDIRECTS = new Set([301, 302, 303, 307, 308]);
const PRIVATE_SUFFIXES = [".localhost", ".local", ".internal"];

/** The site and the CDN: a file there is already stored. */
function ownHosts(env: Pick<Env, "SITE_URL" | "CDN_URL">): Set<string> {
  const hosts = new Set(["dewee.sh", "www.dewee.sh", "docs.dewee.sh", "staging.dewee.sh", "cdn.dewee.sh"]);
  for (const url of [SITE.url, env.SITE_URL, env.CDN_URL]) {
    if (url) hosts.add(new URL(url).hostname);
  }
  return hosts;
}

const refused = (why: string) => badRequest(`${why} Use a public https:// link to the file itself.`);

/** Parses one link (the first one or a redirect target) and refuses anything that is not a public https host. */
export function checkSourceUrl(raw: string, env: Pick<Env, "SITE_URL" | "CDN_URL">, base?: URL): URL {
  let url: URL;
  try {
    url = new URL(raw, base);
  } catch {
    throw refused("`source_url` is not a valid URL.");
  }
  if (url.protocol !== "https:") throw refused("Only https:// links can be imported.");
  if (url.port) throw refused("Links with a port number cannot be imported.");
  if (url.username || url.password) throw refused("Links with a user name or password cannot be imported.");
  const host = url.hostname.replace(/\.+$/, "");
  // The URL parser has already turned every spelling of an IPv4 address into four dotted numbers.
  if (host.startsWith("[") || /^\d+(\.\d+){3}$/.test(host)) throw refused("Links to an IP address cannot be imported.");
  if (!host.includes(".") || PRIVATE_SUFFIXES.some((suffix) => host.endsWith(suffix))) throw refused("Links to a local or internal host cannot be imported.");
  if (ownHosts(env).has(host)) throw badRequest("That file is already stored here. Use its address as it is.");
  return url;
}

const unreachable = () => new ApiError(502, "upstream_error", "The link could not be downloaded. Check that it is public and still works, then retry.");
const timedOut = () => new ApiError(504, "upstream_error", `The download did not finish within ${FETCH_TIMEOUT_MS / 1000} seconds. Use a faster host or send the file as the raw request body.`);

export type Download = { url: URL; chunks: AsyncIterable<Uint8Array>; close: () => void };

/**
 * Follows the link to a 200 response and returns its bytes as they arrive. One deadline covers
 * every hop and the whole body. Call `close` when done, whether or not the body was read to the end.
 */
export async function openDownload(sourceUrl: string, env: Pick<Env, "SITE_URL" | "CDN_URL">): Promise<Download> {
  let url = checkSourceUrl(sourceUrl, env);
  const abort = new AbortController();
  const expired = new Promise<never>((_, reject) => abort.signal.addEventListener("abort", () => reject(timedOut())));
  expired.catch(() => {});
  const timer = setTimeout(() => abort.abort(), FETCH_TIMEOUT_MS);
  let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
  const close = () => {
    clearTimeout(timer);
    reader?.cancel().catch(() => {});
  };
  const within = async <T>(work: Promise<T>): Promise<T> => {
    try {
      return await Promise.race([work, expired]);
    } catch (err) {
      if (abort.signal.aborted) throw timedOut();
      throw err instanceof ApiError ? err : unreachable();
    }
  };
  try {
    for (let hops = 0; ; hops++) {
      const response = await within(fetch(url.href, { redirect: "manual", signal: abort.signal }));
      if (REDIRECTS.has(response.status)) {
        response.body?.cancel().catch(() => {});
        const location = response.headers.get("location");
        if (!location) throw unreachable();
        if (hops >= MAX_REDIRECTS) throw refused(`The link redirects more than ${MAX_REDIRECTS} times.`);
        url = checkSourceUrl(location, env, url);
        continue;
      }
      if (response.status !== 200 || !response.body) {
        response.body?.cancel().catch(() => {});
        throw new ApiError(502, "upstream_error", `The host answered HTTP ${response.status} for that link. Check that it is public and still works, then retry.`);
      }
      const body = (reader = response.body.getReader());
      const chunks = (async function* () {
        for (;;) {
          const { done, value } = await within(body.read());
          if (done) return;
          yield value;
        }
      })();
      return { url, chunks, close };
    }
  } catch (err) {
    close();
    throw err;
  }
}
