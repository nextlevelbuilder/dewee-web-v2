---
title: "CLI commands for memory, vault and files"
description: "Look up Dewee CLI syntax and flags for searching agent memory, reading vault documents, exploring the knowledge graph and listing files in your workspace."
section: runtime
order: 7
updated: 2026-11-26
---

Use `memory` for an agent’s stored memories, `vault` for documents and `kg` for entities in the knowledge graph. The example shows the memory search options on your machine.

```bash
dewee memory search --help
```

Syntax source: the stable `v3.65.0` command manifest at commit `6082fd662660bbb50f6a534768b2d3b05cc5baf4`. Gateway permissions and enabled features determine which commands you can use.

See the [CLI guide](/docs/runtime/cli) for connection options and exit codes. Append `--help` to any command for individual flag descriptions.

## dewee memory list

`dewee memory list --agent <agent-id-or-key> [flags]`

Flags: `--agent <string>` · `--json` · `-o, --output <string>` · `--user <string>`

Use `--json` for JSON output.

## dewee memory search

`dewee memory search --agent <agent-id-or-key> --query <query> [flags]`

Flags: `--agent <string>` · `--json` · `--limit <int>` · `--min-score <float64>` · `-o, --output <string>` · `-q, --query <string>` · `--user <string>`

Use `--json` for JSON output.

## dewee vault list

`dewee vault list [flags]`

Flags: `--agent <string>` · `--json` · `--limit <int>` · `--offset <int>` · `-o, --output <string>` · `--scope <string>` · `--team <string>` · `--type <string>`

Use `--json` for JSON output.

## dewee vault get

`dewee vault get <doc-id> [flags]`

Flags: `--agent <string>` · `--json` · `-o, --output <string>`

Use `--json` for JSON output.

## dewee vault search

`dewee vault search --query <query> [flags]`

Flags: `--agent <string>` · `--json` · `--limit <int>` · `-o, --output <string>` · `--query <string>` · `--scope <string>` · `--team <string>` · `--types <string>`

Use `--json` for JSON output.

## dewee kg entities

`dewee kg entities --agent <agent> [flags]`

Flags: `--agent <string>` · `--json` · `--limit <int>` · `--offset <int>` · `-o, --output <string>` · `-q, --query <string>` · `--type <string>` · `--user <string>`

Use `--json` for JSON output.

## dewee kg stats

`dewee kg stats --agent <agent> [flags]`

Flags: `--agent <string>` · `--json` · `-o, --output <string>` · `--user <string>`

Use `--json` for JSON output.

## dewee files list

`dewee files list [flags]`

Flags: `--depth <int>` · `--json` · `-o, --output <string>` · `--path <string>`

Use `--json` for JSON output.
