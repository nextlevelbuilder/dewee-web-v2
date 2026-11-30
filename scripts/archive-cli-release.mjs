import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { parse } from "node-html-parser";

const [htmlFile, mdFile, mode, ...extra] = process.argv.slice(2);
if (!htmlFile || !mdFile || (mode && mode !== "--check") || extra.length) {
  throw new Error("Usage: node scripts/archive-cli-release.mjs <public-html> <public-markdown> [--check]");
}
const source = {
  release: "v3.65.0",
  commit: "6082fd662660bbb50f6a534768b2d3b05cc5baf4",
  deployment: "https://6a40eb67.dewee-docs.pages.dev",
  htmlSha256: "5887e883c2decb29962fecaa993e8b110c59a5f380976fdcf9e6d5ddc227525c",
  markdownSha256: "2e6f1bbc4e5faedc951e22a6418d1c93432bc0b412ec2ec036e640973308c098",
};
function pinned(file, digest) {
  const bytes = readFileSync(file);
  if (createHash("sha256").update(bytes).digest("hex") !== digest) throw new Error("Unexpected public artifact digest");
  return bytes.toString("utf8");
}
const html = parse(pinned(htmlFile, source.htmlSha256)).querySelector(".sl-markdown-content");
const headings = html.querySelectorAll("h1,h2,h3,h4,h5,h6");
const markdown = pinned(mdFile, source.markdownSha256).replaceAll("\r\n", "\n");
const chunks = markdown.split(/^(#{1,6}) (.+)$/m).slice(1);
const tick = String.fromCharCode(96);
const sections = [];
const ids = new Set();
let command;
let commands = 0;
for (let i = 0; i < chunks.length; i += 3) {
  const [level, rawTitle, body] = chunks.slice(i, i + 3);
  const title = rawTitle.replaceAll(tick, "");
  const h = headings[i / 3];
  if (h.tagName !== "H" + level.length || h.text !== title || !/^[a-z0-9-]+$/.test(h.id) || ids.has(h.id)) throw new Error("HTML/Markdown heading mismatch");
  ids.add(h.id);
  const section = { id: h.id, level: level.length, title };
  if (/^dewee [a-z][a-z0-9 -]*$/.test(title)) {
    command = title;
    commands++;
    const summary = body.trim().split("\n")[0].replaceAll("\\_", "_");
    // Only the single public summary line and syntax are retained. Longer prose,
    // defaults and literal example arguments can contain deployment-specific data.
    if (!summary || summary.length > 200 || /https?:|@|[\u0000-\u001f<>]|[A-Za-z0-9]{40,}/.test(summary)) throw new Error("Review public summary: " + command);
    const usage = body.split(tick.repeat(3) + "bash\n")[1]?.split("\n")[0];
    if (!usage?.startsWith(command) || !/^[a-zA-Z0-9 ().,/<>=:[\]_|-]+$/.test(usage)) throw new Error("Review syntax: " + command);
    section.summary = summary;
    section.usage = usage;
  } else if (title === "Flags" || title === "Global Persistent Flags") {
    const flags = [];
    for (const line of body.split("\n").filter(l => l.startsWith("\\| " + tick))) {
      const [names, type] = line.split(" | ");
      const flagsText = names.slice(3).replaceAll(tick, "");
      const typeText = type?.replaceAll(tick, "");
      if (!/^(-[a-zA-Z], )?--[a-z0-9][a-z0-9-]*$/.test(flagsText) || !/^(bool|int|int64|float64|duration|string|intSlice|float64Slice|stringSlice|stringArray)$/.test(typeText)) throw new Error("Review flag syntax");
      flags.push([flagsText, typeText]);
    }
    if (!flags.length) throw new Error("Missing published flags");
    section.flags = flags;
  } else if (title === "Examples") {
    if (!command) throw new Error("Example has no owning command");
    section.help = command + " --help";
    if (/ (list|get|show|status|version)$/.test(command)) {
      const examples = body.split("\n").filter(line => {
        if (line !== command && !line.startsWith(command + " ")) return false;
        const args = line.slice(command.length).trim();
        return !args || args.split(/\s+/).every(arg => /^(--?[a-z][a-z0-9-]*|<[A-Za-z0-9_-]+>|json|table|yaml|[0-9]{1,2})$/.test(arg));
      });
      if (examples.length) section.examples = examples;
    }
  } else if (!["dewee CLI Reference", "Command Tree Overview", "Commands"].includes(title)) throw new Error("Unreviewed section");
  sections.push(section);
}
if (headings.length !== 2183 || sections.length !== headings.length || commands !== 989) throw new Error("Archive coverage mismatch");
const output = ['{', '  "source": ' + JSON.stringify(source) + ',', '  "sections": [', sections.map(s => "    " + JSON.stringify(s)).join(",\n"), "  ]", "}", ""].join("\n");
const file = new URL("../src/data/cli-archive-v3.65.0.json", import.meta.url);
if (mode === "--check") {
  if (readFileSync(file, "utf8").replaceAll("\r\n", "\n") !== output) throw new Error("Archived CLI data drift");
} else writeFileSync(file, output);
console.log("Verified both public digests, " + commands + " command entries and " + headings.length + " original heading IDs.");
