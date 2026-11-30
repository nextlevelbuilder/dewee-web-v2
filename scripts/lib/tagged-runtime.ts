import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { parseClaimed } from "./stable-release.ts";

export function taggedRuntime(checkout: string) {
  const git = (...args: string[]) => execFileSync("git", ["-C", checkout, ...args], { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
  const { version, date } = parseClaimed(readFileSync(new URL("../../src/content/facts.ts", import.meta.url), "utf8"));
  const tag = "v" + version;
  const commit = git("rev-parse", "--verify", "refs/tags/" + tag + "^{commit}").trim();
  const read = (file: string) => git("show", commit + ":" + file);
  return { git, read, date, tag, commit };
}
