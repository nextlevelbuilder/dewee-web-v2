import { parse, postprocess, preprocess } from "micromark";
import { ccpShotProps, ccpShotSrc, type CcpScreenId } from "~/content/ccp-screens";
import type { Locale } from "~/i18n/config";
import { localiseDocHref } from "./doc-link";
import { SHOT_LINE_RE } from "./docs-plain-text";

/** Export the author's Markdown, changing only page destinations and standalone screenshot markers. */
export function markdownForExport(body: string, locale: Locale): string {
  if (locale === "en" && !body.includes("::shot{")) return body;

  const events = postprocess(parse().document().write(preprocess()(body, undefined, true)));
  const parts: string[] = [];
  let cursor = 0;
  let imageDepth = 0;
  for (const [action, token] of events) {
    if (token.type === "image") imageDepth += action === "enter" ? 1 : -1;
    if (action !== "enter") continue;

    const destination = token.type === "definitionDestinationString" ||
      (token.type === "resourceDestinationString" && imageDepth === 0);
    if (!destination && token.type !== "paragraph") continue;

    const start = token.start.offset;
    const end = token.end.offset;
    const raw = body.slice(start, end);
    let replacement: string;
    if (destination) {
      replacement = localiseDocHref(raw, locale);
    } else {
      if (!raw.startsWith("::shot{") || raw.includes("\n")) continue;
      replacement = raw.replace(SHOT_LINE_RE, (_match, id: CcpScreenId) => {
        const shot = ccpShotProps(id, locale);
        return `![${shot.title}: ${shot.caption}](${ccpShotSrc(id, "light")})`;
      });
    }
    if (replacement !== raw) {
      parts.push(body.slice(cursor, start), replacement);
      cursor = end;
    }
  }
  parts.push(body.slice(cursor));
  return parts.join("");
}
