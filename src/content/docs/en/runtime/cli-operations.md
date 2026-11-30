---
title: "CLI commands for runtime operations"
description: "Look up released CLI flags for runtime health, pairing requests, channel broadcasts and issuing complimentary access to a list of recipients."
section: runtime
order: 9
updated: 2026-11-26
---

Choose a command for the operation you need. Runtime health requires master scope. Complimentary access requires a super admin. Use the CLI guide for the preview and confirmation steps before issuing a grant.

```bash
dewee admin access-grants bulk-issue --help
```

Syntax source: the stable `v3.65.0` command manifest at commit `6082fd662660bbb50f6a534768b2d3b05cc5baf4`. Gateway permissions and enabled features determine which commands you can use.

See the [CLI guide](/docs/runtime/cli) for connection options and exit codes. Append `--help` to any command for individual flag descriptions.

## dewee ops status

`dewee ops status [flags]`

Flags: `-o, --output <string>`

Manifest output formats: `table`, `json`.

## dewee admin cells list

`dewee admin cells list [flags]`

Flags: `--admin-url <string>` · `--cell <string>` · `--json` · `-o, --output <string>` · `--token-file <string>`

Use `--json` for JSON output.

## dewee pairing list

`dewee pairing list [flags]`

## dewee broadcast targets

`dewee broadcast targets [flags]`

Flags: `--agent <string>` · `-o, --output <string>`

Manifest output formats: `table`, `json`.

## dewee broadcast get

`dewee broadcast get <broadcast-id> [flags]`

Flags: `-o, --output <string>`

Manifest output formats: `table`, `json`.

## dewee admin access-grants bulk-issue

`dewee admin access-grants bulk-issue [flags]`

Flags: `--admin-url <string>` · `--campaign <string>` · `--claim-window-days <int>` · `--csv <string>` · `--days <int>` · `--dry-run` · `--emails-file <string>` · `--idempotency-key <string>` · `--max-rounds <int>` · `--mode <string>` · `--notify` · `-o, --output <string>` · `--reason <string>` · `--seats <int>` · `--start-policy <string>` · `--token-file <string>` · `--until-done` · `--yes`
