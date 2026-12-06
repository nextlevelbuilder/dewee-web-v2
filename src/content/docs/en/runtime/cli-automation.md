---
title: "CLI commands for workflows and schedules"
description: "Look up Dewee CLI syntax and flags for listing workflows, checking a workflow file, inspecting schedules and reading the execution history of a scheduled job."
section: runtime
order: 6
updated: 2026-12-01
---

List a page of schedules to find a job, then use its ID or name with `cron runs` to inspect its history. To check a workflow definition before applying it, use `workflows validate`.

```bash
dewee cron list --limit 10 --json
```

Syntax source: the stable `v3.67.0` command manifest at commit `028257a34034e5b6107b0e6e1e0a960e84a27609`. Gateway permissions and enabled features determine which commands you can use.

See the [CLI guide](/docs/runtime/cli) for connection options and exit codes. Append `--help` to any command for individual flag descriptions.

## dewee workflows list

`dewee workflows list [flags]`

Flags: `--json` · `-o, --output <string>` · `-q, --query <string>`

Manifest output formats: `table`, `json`.

## dewee workflows show

`dewee workflows show <id_or_slug> [flags]`

Flags: `--json` · `-o, --output <string>`

Manifest output formats: `table`, `json`.

## dewee workflows validate

`dewee workflows validate -f <file.json> [flags]`

Flags: `-f, --file <string>` · `--json` · `-o, --output <string>`

Manifest output formats: `table`, `json`.

## dewee workflows runs list

`dewee workflows runs list [flags]`

Flags: `--json` · `-o, --output <string>` · `-s, --status <string>` · `-w, --workflow <string>`

Manifest output formats: `table`, `json`.

## dewee cron list

`dewee cron list [flags]`

Flags: `--all` · `--cursor <string>` · `--json` · `--limit <int>`

Use `--json` for JSON output.

## dewee cron get

`dewee cron get <job-id-or-name> [flags]`

Flags: `--json`

Use `--json` for JSON output.

## dewee cron runs

`dewee cron runs <job-id-or-name> [flags]`

Flags: `--json` · `--limit <int>` · `--offset <int>`

Use `--json` for JSON output.
