/**
 * Hosts that delete media after a short time. A post that links to them looks right when it is
 * written and breaks later, so post writes warn (never refuse). Add a host here and nowhere else.
 */
import { marked, type Tokens } from "marked";

export const TEMPORARY_MEDIA_PLACES: readonly { host: string; pathPrefix: string }[] = [{ host: "media.zernio.com", pathPrefix: "/temp/" }];

function temporaryUrl(value: string): URL | null {
  if (!/^https?:\/\/\S+$/i.test(value)) return null;
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/\.+$/, "");
    return TEMPORARY_MEDIA_PLACES.some((p) => p.host === host && url.pathname.startsWith(p.pathPrefix)) ? url : null;
  } catch {
    return null;
  }
}

function markdownImages(markdown: string): string[] {
  const lower = markdown.toLowerCase();
  if (!TEMPORARY_MEDIA_PLACES.some((place) => lower.includes(place.host))) return [];
  const found: string[] = [];
  try {
    marked.walkTokens(marked.lexer(markdown), (token) => {
      if (token.type === "image") found.push((token as Tokens.Image).href);
    });
  } catch {
    // Text nested too deeply to parse. The post is already saved by now: a warning must not fail it.
  }
  return found;
}

/** Every link a block's props use: whole-string URLs and images inside Markdown props. */
function linksIn(value: unknown, key: string, out: string[]): void {
  if (typeof value === "string") {
    // Code samples are shown as text, so a link inside one is never loaded.
    if (key === "code") return;
    const text = value.trim();
    if (temporaryUrl(text)) out.push(text);
    else if (text.includes("![")) out.push(...markdownImages(text));
  } else if (Array.isArray(value)) {
    for (const item of value) linksIn(item, key, out);
  } else if (value && typeof value === "object") {
    for (const [name, item] of Object.entries(value)) linksIn(item, name, out);
  }
}

/** No warning, or one that counts the temporary links and names the first by host and file only. */
export function temporaryMediaWarnings(post: { cover?: string | null; body_md?: string | null; blocks?: unknown; seo?: { ogImage?: string | null } | null }): string[] {
  const links: string[] = [];
  linksIn(post.cover ?? "", "cover", links);
  linksIn(post.seo?.ogImage ?? "", "ogImage", links);
  if (post.body_md) links.push(...markdownImages(post.body_md));
  linksIn(post.blocks ?? [], "blocks", links);
  const temporary = [...new Set(links)].map(temporaryUrl).filter((url) => url !== null);
  const [first] = temporary;
  if (!first) return [];
  const file = first.pathname.split("/").pop()?.slice(-60) ?? "";
  const count = temporary.length === 1 ? "1 media link is temporary" : `${temporary.length} media links are temporary`;
  return [`${count} and the file will be deleted (first: ${first.hostname}/…/${file}). Call upload_media with source_url and use the returned address.`];
}
