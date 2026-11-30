import { parser } from "@lezer/markdown";
import { ccpShotProps, ccpShotSrc, type CcpScreenId } from "~/content/ccp-screens";
import type { Locale } from "~/i18n/config";
import { localiseDocHref } from "./doc-link";
import { SHOT_LINE_RE } from "./docs-plain-text";

type Range = { from: number; to: number };

/** Match CommonMark reference labels independently of casing and repeated Markdown whitespace. */
function referenceKey(label: string): string {
  return label.trim().replace(/[\t\n\r ]+/g, " ").toLowerCase().toUpperCase();
}

/** Preserve source formatting, including code, images and the spelling of unchanged links. */
export function markdownForExport(body: string, locale: Locale): string {
  if (locale === "en" && !body.includes("::shot{")) return body;

  const edits: (Range & { replacement: string })[] = [];
  const definitions = new Map<string, { url: Range; title: string }>();
  const linkUses = new Map<string, Range[]>();
  const imageUses = new Set<string>();
  const text = (range: Range) => body.slice(range.from, range.to);
  const localise = (url: Range) => {
    const raw = text(url);
    return raw.startsWith("<") ? `<${localiseDocHref(raw.slice(1, -1), locale)}>` : localiseDocHref(raw, locale);
  };

  parser.parse(body).iterate({ enter(ref) {
    const node = ref.node;
    if (node.name === "Paragraph" && text(node).startsWith("::shot{")) {
      const raw = text(node);
      const match = [...raw.matchAll(SHOT_LINE_RE)][0];
      if (match && match[0] === raw) {
        const id = match[1] as CcpScreenId;
        const shot = ccpShotProps(id, locale);
        edits.push({ from: node.from, to: node.to, replacement: `![${shot.title}: ${shot.caption}](${ccpShotSrc(id, "light")})` });
      }
    }
    if (locale === "en") return;
    if (node.name !== "Link" && node.name !== "Image" && node.name !== "LinkReference") return;

    const url = node.getChild("URL");
    const label = node.getChild("LinkLabel");
    if (node.name === "LinkReference") {
      if (url && label) {
        const id = referenceKey(text(label).slice(1, -1));
        const title = node.getChild("LinkTitle");
        if (!definitions.has(id)) definitions.set(id, { url, title: title ? " " + text(title) : "" });
      }
      return false;
    }
    if (url) {
      if (node.name === "Link" && localise(url) !== text(url)) {
        edits.push({ from: url.from, to: url.to, replacement: localise(url) });
      }
    } else {
      const [open, close] = node.getChildren("LinkMark");
      if (!close) return;
      const explicit = label && text(label).slice(1, -1);
      const id = referenceKey(explicit || body.slice(open.to, close.from));
      if (node.name === "Image") imageUses.add(id);
      else {
        const uses = linkUses.get(id) ?? [];
        uses.push({ from: close.to, to: node.to });
        linkUses.set(id, uses);
      }
    }
    if (node.name === "Image") return false;
  } });

  for (const [id, uses] of linkUses) {
    const def = definitions.get(id);
    if (!def) continue;
    const dest = localise(def.url);
    if (dest === text(def.url)) continue;
    if (imageUses.has(id)) {
      // Keep the image's definition intact. Only the links get a localized inline destination.
      for (const use of uses) edits.push({ ...use, replacement: `(${dest}${def.title})` });
    } else {
      edits.push({ from: def.url.from, to: def.url.to, replacement: dest });
    }
  }

  let result = body;
  for (const { from, to, replacement } of edits.sort((a, b) => b.from - a.from)) {
    result = result.slice(0, from) + replacement + result.slice(to);
  }
  return result;
}
