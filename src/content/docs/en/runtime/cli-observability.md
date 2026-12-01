---
title: "CLI commands for traces and usage"
description: "Find the syntax and filters to list Dewee traces, inspect the timeline of an agent run and read usage totals or individual records through the command line."
section: runtime
order: 8
updated: 2026-12-01
---

List recent traces, then pass a returned trace ID to `traces timeline` to follow events in order. Use `usage summary` for totals and `usage list` for records.

```bash
dewee traces list --limit 5 -o json
```

Syntax source: the stable `v3.67.0` command manifest at commit `028257a34034e5b6107b0e6e1e0a960e84a27609`. Gateway permissions and enabled features determine which commands you can use.

See the [CLI guide](/docs/runtime/cli) for connection options and exit codes. Append `--help` to any command for individual flag descriptions.

## dewee traces list

`dewee traces list [flags]`

Flags: `--agent <string>` · `--agent-id <string>` · `--channel <string>` · `--channel-query <string>` · `--evaluator-model <string>` · `--evaluator-version <string>` · `--from <string>` · `--has-tool-calls <string>` · `--include-background` · `--limit <int>` · `--max-input-tokens <int>` · `--max-output-tokens <int>` · `--max-tool-calls <int>` · `--min-input-tokens <int>` · `--min-output-tokens <int>` · `--min-tool-calls <int>` · `--offset <int>` · `-o, --output <string>` · `--parent-trace-id <string>` · `-q, --query <string>` · `--run-id <string>` · `--semantic-decision <string>` · `--semantic-min-confidence <float64>` · `--semantic-status <string>` · `--semantic-value <string>` · `--session <string>` · `--since <string>` · `--status <string>` · `--tag <string>` · `--task-id <string>` · `--task-type <string>` · `--team-id <string>` · `--to <string>` · `--tool <string>` · `--until <string>` · `--user <string>`

Manifest output formats: `table`, `json`.

## dewee traces get

`dewee traces get <trace-id> [flags]`

Flags: `-o, --output <string>`

Manifest output formats: `table`, `json`.

## dewee traces timeline

`dewee traces timeline <trace-id> [flags]`

Flags: `--limit <int>` · `--offset <int>` · `-o, --output <string>`

Manifest output formats: `table`, `json`.

## dewee usage summary

`dewee usage summary [flags]`

Flags: `--agent-id <string>` · `--channel <string>` · `--from <string>` · `--model <string>` · `-o, --output <string>` · `--period <string>` · `--provider <string>` · `--screenshot-file <string>` · `--screenshot-theme <string>` · `--screenshot-width <string>` · `--since <string>` · `--to <string>` · `--until <string>`

Manifest output formats: `text`, `json`, `yaml`, `raw`.

## dewee usage list

`dewee usage list [flags]`

Flags: `--agent-id <string>` · `--channel <string>` · `--from <string>` · `--group-by <string>` · `--model <string>` · `-o, --output <string>` · `--provider <string>` · `--screenshot-file <string>` · `--screenshot-theme <string>` · `--screenshot-width <string>` · `--since <string>` · `--to <string>` · `--until <string>`

Manifest output formats: `text`, `json`, `yaml`, `raw`.

## dewee usage runs

`dewee usage runs [flags]`

Flags: `--agent-id <string>` · `--channel <string>` · `--from <string>` · `--group-by <string>` · `--include-runs` · `--limit <int>` · `--model <string>` · `--outcome <string>` · `-o, --output <string>` · `--provider <string>` · `--route-id <string>` · `--screenshot-file <string>` · `--screenshot-theme <string>` · `--screenshot-width <string>` · `--since <string>` · `--to <string>` · `--until <string>`

Manifest output formats: `text`, `json`, `yaml`, `raw`.

## dewee reflex health

`dewee reflex health [flags]`

Flags: `--json`

Use `--json` for JSON output.
