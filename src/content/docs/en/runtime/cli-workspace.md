---
title: "CLI commands for workspace discovery"
description: "Find the commands available in your installed Dewee CLI and look up the released syntax, arguments and flags for listing agents, teams, sessions and skills."
section: runtime
order: 5
updated: 2026-12-01
---

Start with the local command manifest. The example prints the entry for listing sessions, including the flags your installed CLI accepts. To inspect live workspace data, use a credential with access to that workspace.

```bash
dewee meta commands --command "sessions list" -o json
```

Syntax source: the stable `v3.67.0` command manifest at commit `028257a34034e5b6107b0e6e1e0a960e84a27609`. Gateway permissions and enabled features determine which commands you can use.

See the [CLI guide](/docs/runtime/cli) for connection options and exit codes. Append `--help` to any command for individual flag descriptions.

## dewee version

`dewee version [flags]`

Flags: `--check-server` · `-o, --output <string>`

Manifest output formats: `table`, `json`.

## dewee meta commands

`dewee meta commands [flags]`

Flags: `--command <string>` · `-o, --output <string>` · `--prefix <string>` · `--read-only`

Manifest output formats: `table`, `json`.

## dewee agent list

`dewee agent list [flags]`

Flags: `--json` · `-o, --output <string>` · `--type <string>`

Manifest output formats: `table`, `json`.

## dewee agent get

`dewee agent get <agent-id-or-key> [flags]`

Flags: `--json` · `-o, --output <string>`

Manifest output formats: `table`, `json`.

## dewee teams list

`dewee teams list [flags]`

Flags: `-o, --output <string>`

Manifest output formats: `table`, `json`.

## dewee teams get

`dewee teams get <team-id-or-name> [flags]`

Flags: `-o, --output <string>`

Manifest output formats: `table`, `json`.

## dewee sessions list

`dewee sessions list [flags]`

Flags: `--agent <string>` · `--json`

Use `--json` for JSON output.

## dewee sessions get

`dewee sessions get <session-key> [flags]`

Flags: `--json`

Use `--json` for JSON output.

## dewee skills list

`dewee skills list [flags]`

Flags: `--agent <string>` · `--json`

Use `--json` for JSON output.

## dewee skills show

`dewee skills show [name] [flags]`

## dewee rooms list

`dewee rooms list [flags]`

Flags: `--json` · `--limit <int>` · `--offset <int>` · `-o, --output <string>` · `--status <string>`

Manifest output formats: `table`, `json`.

## dewee devbox list

`dewee devbox list [flags]`

Flags: `--json`

Use `--json` for JSON output.

## dewee mcp list

`dewee mcp list [flags]`

Flags: `--json`

Use `--json` for JSON output.

## dewee product info

`dewee product info [flags]`

Flags: `-o, --output <string>`

Manifest output formats: `table`, `json`.

## dewee providers models list

`dewee providers models list --type <provider-type> [flags]`

Flags: `--json` · `-o, --output <string>` · `--type <string>`

Manifest output formats: `table`, `json`.

## dewee providers retirements

`dewee providers retirements [flags]`

Flags: `--json` · `-o, --output <string>`

Manifest output formats: `table`, `json`.

## dewee router status

`dewee router status [flags]`

Flags: `--direct` · `--json` · `-o, --output <string>` · `--project-id <string>`

Manifest output formats: `table`, `json`.
