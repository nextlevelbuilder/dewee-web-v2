import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseClaimed } from "./lib/stable-release.ts";
import { cliTopics } from "./lib/public-cli-topics.ts";

const root = fileURLToPath(new URL("../", import.meta.url));
const locales = ["en", "vi"] as const;
type Locale = typeof locales[number];
type Topic = typeof cliTopics[number];
type Flag = { name: string; shorthand: string; type: string };
type Command = {
  path: string;
  usage: string;
  flags: Flag[];
  mutating: boolean;
  destructive: boolean;
  supports_json: boolean;
  output_formats?: string[];
};

function flagSignature(flag: Flag): string {
  if (!/^[a-z][a-z0-9-]*$/.test(flag.name) || !/^[a-zA-Z]?$/.test(flag.shorthand) || !/^[a-zA-Z0-9]+$/.test(flag.type)) {
    throw new Error("Review the new flag syntax before publication");
  }
  const short = flag.shorthand ? `-${flag.shorthand}, ` : "";
  const type = flag.type === "bool" ? "" : ` <${flag.type}>`;
  return `\`${short}--${flag.name}${type}\``;
}

function commandSection(command: Command, locale: Locale): string {
  const vi = locale === "vi";
  const flags = command.flags.map(flagSignature);
  // Use only the release's structured syntax. Descriptions, examples and defaults can contain private operator data.
  if (!command.usage.startsWith(`dewee ${command.path}`) || !/^[a-zA-Z0-9 <>\[\]._-]+$/.test(command.usage) ||
      command.mutating !== (command.path === "admin access-grants bulk-issue") || command.destructive !== false) {
    throw new Error(`Review the changed public command: ${command.path}`);
  }
  const lines = [`## dewee ${command.path}`, "", `\`${command.usage}\``];
  if (flags.length) lines.push("", `${vi ? "Tùy chọn" : "Flags"}: ${flags.join(" · ")}`);
  if (command.output_formats?.length) {
    if (!command.output_formats.every((format) => /^[a-z]+$/.test(format))) throw new Error("Review new output format");
    lines.push("", `${vi ? "Định dạng trong danh mục" : "Manifest output formats"}: ${command.output_formats.map(f => `\`${f}\``).join(", ")}.`);
  } else if (command.supports_json && command.flags.some(f => f.name === "json")) {
    lines.push("", vi ? "Dùng `--json` để đọc kết quả JSON." : "Use `--json` for JSON output.");
  }
  return lines.join("\n");
}

function page(topic: Topic, index: number, locale: Locale, commands: Map<string, Command>, tag: string, commit: string, date: string): string {
  const { title, description, intro } = topic[locale];
  const vi = locale === "vi";
  const guide = vi ? "[Hướng dẫn CLI](/vi/docs/runtime/cli)" : "[CLI guide](/docs/runtime/cli)";
  const source = vi
    ? `Nguồn cú pháp: danh mục lệnh của bản ổn định \`${tag}\`, commit \`${commit}\`. Quyền truy cập và các tính năng đã bật trên gateway quyết định lệnh nào bạn có thể dùng.`
    : `Syntax source: the stable \`${tag}\` command manifest at commit \`${commit}\`. Gateway permissions and enabled features determine which commands you can use.`;
  const sections = topic.paths.map(path => {
    const cmd = commands.get(path);
    if (!cmd) throw new Error(`Missing released command: ${path}`);
    return commandSection(cmd, locale);
  });
  return [
    "---", `title: ${JSON.stringify(title)}`, `description: ${JSON.stringify(description)}`, "section: runtime",
    `order: ${5 + index}`, `updated: ${date}`, "---", "", intro, "", "```bash", topic.example, "```", "",
    source, "", vi ? `Xem cách kết nối và mã thoát trong ${guide}. Thêm \`--help\` sau lệnh để xem ý nghĩa từng tùy chọn.`
      : `See the ${guide} for connection options and exit codes. Append \`--help\` to any command for individual flag descriptions.`, "",
    sections.join("\n\n"), "",
  ].join("\n");
}

const [checkout, mode, ...extra] = process.argv.slice(2);
if (!checkout || checkout.startsWith("-") || (mode && mode !== "--check") || extra.length) {
  throw new Error("Usage: pnpm docs:cli <runtime-checkout> [--check]");
}
const git = (...args: string[]) => execFileSync("git", ["-C", checkout, ...args], { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
const { version, date } = parseClaimed(readFileSync(resolve(root, "src/content/facts.ts"), "utf8"));
const tag = `v${version}`;
const commit = git("rev-parse", "--verify", `refs/tags/${tag}^{commit}`).trim();
const manifest = JSON.parse(git("show", `${commit}:cmd/testdata/command-manifest.golden.json`));
if (manifest.schema !== "dewee.command-manifest.v1" || !Array.isArray(manifest.commands)) throw new Error("Unknown CLI manifest schema");
const commands = new Map<string, Command>(manifest.commands.map((c: Command) => [c.path, c]));
for (const [index, topic] of cliTopics.entries()) {
  for (const locale of locales) {
    const file = resolve(root, "src/content/docs", locale, "runtime", `${topic.slug}.md`);
    const content = page(topic, index, locale, commands, tag, commit, date);
    if (mode === "--check") {
      if (readFileSync(file, "utf8").replaceAll("\r\n", "\n") !== content) throw new Error(`CLI reference drift: ${file}`);
    } else {
      writeFileSync(file, content);
    }
  }
}
console.log(`${mode === "--check" ? "Checked" : "Generated"} ${cliTopics.length * locales.length} CLI pages for ${tag} (${commit}).`);
