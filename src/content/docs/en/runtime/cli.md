---
title: CLI reference
description: "The dewee command line: global flags, how it finds the gateway and your key, output formats, and every command group for agents, skills, workflows and more."
section: runtime
order: 2
updated: 2027-01-02
---

The same `dewee` binary that runs the gateway is also its command-line client. Most commands talk to a running gateway over HTTP or WebSocket, locally or remotely, so an operator can script almost everything the console does. A few maintenance commands work on the database directly and are meant for the host.

## Look up a command

These references cover selected commands from the stable release. Each page identifies its source version and commit.

- [Agents, teams, sessions and skills](/docs/runtime/cli-workspace)
- [Workflows and schedules](/docs/runtime/cli-automation)
- [Memory, vault and files](/docs/runtime/cli-knowledge)
- [Traces and usage](/docs/runtime/cli-observability)
- [Operator health, broadcasts, pairing and complimentary access](/docs/runtime/cli-operations)

Run `dewee meta commands -o json` for the complete command manifest in your installed binary. Before using a different gateway, run `dewee version --check-server -o json` to check the CLI contract version it accepts. Your credential, edition and enabled features determine which operations will succeed.

The [v3.65.0 CLI archive](/archive/cli/v3-65-0) preserves all 989 released command entries, including flags and deep links from the original reference.

### Find a command family

| Command family | Where to start |
|---|---|
| <code id="dewee-admin-access-grants">dewee admin access-grants</code> | See the operator grant procedure below. |
| <code id="dewee-decisions">dewee decisions</code> | See [decision policies](/docs/concepts/decision-layer). |
| <code id="dewee-mcp-connect-config">dewee mcp connect-config</code> | See how to [connect an MCP client](/docs/api/webhooks-and-mcp). |
| <code id="dewee-referral">dewee referral</code> | Use `dewee referral --help` to inspect the referral commands in your installed CLI. |
| <code id="dewee-rooms">dewee rooms</code> | See [team rooms](/docs/concepts/agent-teams). |
| <code id="dewee-router">dewee router</code> | See [Dewee Router status and access](/docs/integrations/dewee-router). |
| <code id="dewee-triggers">dewee triggers</code> | See [events and webhooks](/docs/api/webhooks-and-mcp). |
| <code id="dewee-work-requests">dewee work-requests</code> | Use `dewee work-requests --help` to inspect work request operations. |

### More command families

Append `--help` to a group name to see the commands and options in your installed CLI, for example `dewee fleet --help`.

| Topic | Command groups |
|---|---|
| CLI and runtime | <code id="dewee-cli-credentials">dewee cli-credentials</code>, <code id="dewee-meta">dewee meta</code>, <code id="dewee-product">dewee product</code>, <code id="dewee-version">dewee version</code>, <code id="dewee-selfhost">dewee selfhost</code>, <code id="dewee-rgd">dewee rgd</code> |
| Workspace and agent tools | <code id="dewee-workspace">dewee workspace</code>, <code id="dewee-teams">dewee teams</code>, <code id="dewee-devbox">dewee devbox</code>, <code id="dewee-browser">dewee browser</code>, <code id="dewee-tools">dewee tools</code>, <code id="dewee-identity">dewee identity</code>, <code id="dewee-interactions">dewee interactions</code> |
| Channels and integrations | <code id="dewee-bitrix-portal">dewee bitrix-portal</code>, <code id="dewee-broadcast">dewee broadcast</code>, <code id="dewee-webchat-integrations">dewee webchat-integrations</code> |
| Fleet and operators | <code id="dewee-admin">dewee admin</code>, <code id="dewee-fleet">dewee fleet</code>, <code id="dewee-fleet-worker">dewee fleet-worker</code>, <code id="dewee-ops">dewee ops</code>, <code id="dewee-staff">dewee staff</code>, <code id="dewee-tenant">dewee tenant</code>, <code id="dewee-feature-flags">dewee feature-flags</code> |
| Pricing and routing | <code id="dewee-license">dewee license</code>, <code id="dewee-metrics-sharing">dewee metrics-sharing</code>, <code id="dewee-optimize">dewee optimize</code>, <code id="dewee-pricing">dewee pricing</code>, <code id="dewee-routing">dewee routing</code> |

## Global flags

These flags work with every command, before or after the subcommand.

| Flag | Meaning |
|---|---|
| `--server` | URL of the gateway to talk to |
| `--token` | Bearer token for that gateway: the gateway token or an API key |
| `--tenant` | Tenant ID or slug to act in |
| `--user-id` | User ID recorded for attribution. Default: `system` |
| `--config` | Config file for commands that read it locally |
| `--request-id` | Correlation ID for this invocation's gateway requests |
| `--timeout` | Time limit for a gateway request, for example `30s` |
| `-v`, `--verbose` | Debug logging |

Running `dewee` with no subcommand starts the gateway; there is no separate start command. `dewee version` prints the version and protocol number, and every command describes its own flags in its built-in help.

## Talking to a remote gateway

Set `DEWEE_API_KEY` through your shell's secret manager, then point the CLI at the gateway that issued the key. For example:

```bash
export DEWEE_SERVER=https://dewee.example.com
dewee agent list --json
```

The CLI resolves each value in this order:

- **Server:** `--server`, then `DEWEE_SERVER`, then `GOCLAW_SERVER` or `GOCLAW_GATEWAY_URL`, then the host and port in the local config. The fallback is `http://127.0.0.1:18790`.
- **Key:** `--token`, then `DEWEE_API_KEY`, then `GOCLAW_GATEWAY_TOKEN`, then the local config.
- **Tenant:** `--tenant`, then `DEWEE_TENANT_ID`, then `GOCLAW_TENANT_ID`. It is sent in the `X-GoClaw-Tenant-Id` header.

> [!NOTE]
> As a safety check, the CLI will not send the `DEWEE_API_KEY` from your environment to a `--server` that differs from `DEWEE_SERVER`. Pass `--token` explicitly when you point at a different gateway on purpose.

Create API keys on the console's **API keys** page, or with `dewee api-keys create`. See [Authentication](/docs/api/authentication) for scopes.

## Output formats

In JSON mode, read the success document from standard output. If the command fails, read the final line of standard error for the `dewee.error.v1` envelope. Use `error.code` to choose a recovery action. Exit 2 indicates invalid input, 3 an authentication failure, 4 a permission refusal, 5 a missing resource, 6 a conflict and 7 a transport error or client timeout. Other classified failures, including an incompatible CLI, use exit 1.

There is no global output flag. Most read commands accept `--json` for machine-readable output. `traces`, `usage`, `fleet` and `cli-credentials` use `-o table` or `-o json` instead, and `workflows`, `memory`, `vault`, `kg` and `files` accept both forms. On `backup`, `tenant-backup` and `skills export`, `-o` is the output file path.

```bash
dewee usage summary --period 7d -o json
dewee mcp list --json
```

## Setup and diagnostics

| Command | What it does |
|---|---|
| <code id="dewee-onboard">dewee onboard</code> | First-time setup on the host: database, secrets, migrations, `.env.local` |
| <code id="dewee-setup">dewee setup</code> | Interactive wizard for a provider, model, agent and channel. Needs a running gateway |
| <code id="dewee-workspace-setup">dewee workspace-setup</code> | `next` takes the next turn of the console's guided workspace setup; `--replace-key`, optionally with `--step <id>`, asks for a new key for a stored provider. See [The Overview page](/docs/console/overview#the-overview-page) |
| <code id="dewee-doctor">dewee doctor</code> | Prints the version, config path and database status |
| <code id="dewee-config">dewee config</code> | `show` (secrets redacted), `path`, `validate` |
| <code id="dewee-auth">dewee auth</code> | `status` and `logout` for a ChatGPT account connected through the gateway. `settings-authority` (beta from v3.68.0-beta.4; `-o json` for scripts) shows whether your current credential may change the person-only agent settings and, if not, the cause. It calls `GET /v1/auth/settings-authority` and changes nothing; see [Settings only a person can change](/docs/console/agents#settings-only-a-person-can-change) |

Two `dewee doctor` checks warn about [upcoming removals](/docs/runtime/install-and-run). `gateway.deprecations` reports notices from the running gateway. On a custom build using SQLite, `database.deprecation` warns about the local database. Neither warning makes the command fail.

## Agents and conversations

| Command | Subcommands |
|---|---|
| <code id="dewee-agent">dewee agent</code> | `list`, `get`, `status`, `add`, `update`, `delete`, `chat`; `files` to read and set an agent's context files; `evolution` for suggested improvements; `access` for the agent's shares |
| <code id="dewee-sessions">dewee sessions</code> | `list`, `get`, `history`, `status`, `send`, `rename`, `reset`, `delete` |
| <code id="dewee-contacts">dewee contacts</code> | `list`, `get`, `merge`, `unmerge` |
| <code id="dewee-pairing">dewee pairing</code> | `list`, `approve`, `revoke` for chat-app senders waiting for access |
| <code id="dewee-tasks">dewee tasks</code> | `comments list` and `comments add` on team tasks |

Contact `merge` and `unmerge` accept at most 500 IDs per request, including duplicates. Larger selections return a validation error without partially changing contacts; split them into separate requests and check each result.

Use `dewee contacts merge --contact <id> --contact <id>` to group contacts, or `dewee contacts unmerge --contact <id>` to separate one. For Vault, `dewee vault link batch <doc-id>... -o json` returns the Gateway's array of outgoing links for visible documents in the current tenant. Use full document UUIDs. Split lists longer than 500 before sending them. A refused batch returns no partial output. For links in both directions, use `dewee vault links <doc-id>`.

`dewee agent chat` opens an interactive chat with the agent named by `--name` (default `default`). Add `--message` for a single question and answer, and `--session` to continue a session.

For `dewee agent chat`, caller context resolves in order: explicit `--user-id`, `GOCLAW_GATEWAY_USER_ID`, legacy `GOCLAW_USER_ID`, then `system`. Empty environment values are unset; an explicitly empty flag, whitespace-only selected value or ASCII control characters are rejected before connecting. Surrounding spaces are trimmed. HTTP commands do not use the legacy fallback. This context is not proof of identity or authorization: credential binding, role, tenant and membership checks still apply.

```bash
dewee agent chat --name support-bot --message "Summarise today's open tickets"
```

## Capabilities

| Command | Subcommands |
|---|---|
| <code id="dewee-providers">dewee providers</code> | `list`, `add`, `update`, `delete`, `verify`; `access` for grants and the open/restricted mode |
| <code id="dewee-skills">dewee skills</code> | `list`, `show`, `upload`, `export`, `promote`, `metrics`, `activity`; plus `access`, `grant`, `revoke`, `deps`, `evolve` and `suggestions` |
| <code id="dewee-mcp">dewee mcp</code> | `list`, `get`, `tools`, `test`, `reload`, `connect-config` (`--auth oauth` for a client that signs in with Dewee instead of a key); `access`, `grant`, `revoke`; `oauth` for servers that sign in with OAuth; `authorizations` (`list`, `revoke`) for OAuth grants to Agent MCP and Workspace MCP, see [Webhooks and MCP](/docs/api/webhooks-and-mcp#review-and-revoke-connected-apps). From Gateway v3.68.0: with `mcp_reported_tools` on, `tools <server>` prints the tool list the gateway last saw, without connecting (`-o text\|json\|yaml\|raw`; see [where the tool list comes from](/docs/console/tools-mcp-and-hooks#where-the-tool-list-comes-from)), and `--probe` connects to the server and lists its tools live. With the flag on, `-o json` (or `--json`) prints `{server_id, reported: true, source, reported_at, tool_count, truncated, tools: [{name, description}]}`, or `{server_id, reported: false, reason}` with `not_tested` or `user_credentials`; scripts that expect the older `{"tools": [...]}` should use `--probe --json`. With the flag off, or on an older gateway, `tools` lists live as before and says so on stderr in text output. With `mcp_shared_oauth_confirm` on, `oauth confirm <server>` and `oauth cancel <server>` (asks first; `--force` without a terminal) settle a waiting [server-wide sign-in](/docs/console/tools-mcp-and-hooks#confirm-a-server-wide-sign-in) |
| <code id="dewee-packages">dewee packages</code> | `list`, `get`, `runtimes`, `install`, `remove`, `verify`, `logs`; `approvals` to approve or deny install requests; `access` for grants and the open/restricted mode |
| <code id="dewee-hooks">dewee hooks</code> | `access` only: which agents a hook runs for and who may change it |
| <code id="dewee-channels">dewee channels</code> | `list`, `add`, `delete` |
| <code id="dewee-tts">dewee tts</code>, <code id="dewee-stt">dewee stt</code> | Voice providers and their `config` |

Every `access` group has `list`, `grant`, `set-level`, `revoke` and `activity`, and on providers and packages also `mode get` and `mode set`. Levels, modes and what they enforce are explained in [Access grants](/docs/security/access-grants).

### Channel group writers

`dewee channels writers groups <instance-id>` lists groups and writer counts in sorted order. `list <instance-id> --group <scope>` lists writers (an empty group is `[]` with `-o json`), and `test <instance-id> --group <scope> --user <id>` reports `allowed` and `reason`. Use `add <instance-id> --group <scope> --user <id>`, optionally with `--display-name`, `--username` or `--dry-run`. Use `remove <instance-id> --group <scope> --user <id> --yes`, or `--dry-run` to preview; remove never prompts and requires one of those flags.

Every command accepts `-o json`. Group scope is `group:<channel>:<chatId>`, or `guild:<guildId>:*` on Discord. Add and remove require an admin. Exit codes are 2 for validation, 4 for permission denial, 5 for an unknown instance or missing writer, and 6 when removing the last writer.

## Automation

| Command | Subcommands |
|---|---|
| <code id="dewee-cron">dewee cron</code> | `list`, `get`, `create`, `update`, `toggle`, `run`, `runs`, `status`, `delete` |
| <code id="dewee-workflows">dewee workflows</code> | `list`, `show`, `create`, `validate`, `apply`, `export`, `publish`, `rollback`, `enable`, `disable`, `trigger`, `delete`, `node-types`; `runs` to list, show, tail, cancel or retry runs |
| <code id="dewee-heartbeat">dewee heartbeat</code> | `get`, `set`, `toggle`, `test`, `logs`, `targets` |
| <code id="dewee-reflex">dewee reflex</code> | `status`, `config` (`set`, `set-key`, `reset`), `settings`, `overrides` (`set`, `reset`), `decisions`, `test`, `eval`; see [Decision layer](/docs/concepts/decision-layer) |

Use `workflows create <slug> <name> --agent <id-or-key>` or `workflows set-agent <workflow> <agent>` to bind a workflow. `workflows set-agent <workflow> --clear` unbinds it. See [workflow agent permissions and run behavior](/docs/concepts/workflows).

Workflows can be kept as files and applied from CI:

```bash
dewee workflows validate -f workflow.json
dewee workflows apply -f workflow.json
```

To protect a draft from concurrent edits, use `--expected-version <updated_at>` as described in [Workflows](/docs/concepts/workflows). Older CLI clients remain supported; the conditional update itself requires a compatible gateway.

For a paged schedule list, use `dewee cron list --limit 20 --json`; pass the returned `nextCursor` with `--cursor` to continue, keeping `--all` if it was used. Without paging flags, JSON output remains a complete array. If an older gateway does not provide page metadata, the CLI reports a compatibility error instead of retrying an unbounded request.

## Memory, knowledge and files

| Command | Subcommands |
|---|---|
| <code id="dewee-memory">dewee memory</code> | `list`, `get`, `search`, `chunks`, `put`, `delete`, `index`, `index-all`. Needs `--agent` |
| <code id="dewee-vault">dewee vault</code> | `list`, `get`, `search`, `tree`, `links`, `graph`, `upload`, `rescan`, `link`, `enrichment` |
| <code id="dewee-kg">dewee kg</code> | Knowledge graph: `entities`, `entity`, `traverse`, `stats`, `extract`, `dedup`, `merge` |
| <code id="dewee-files">dewee files</code> | `list`, `get`, `upload`, `delete`, `move`, `size` |

## Observability and administration

| Command | Subcommands |
|---|---|
| <code id="dewee-traces">dewee traces</code> | `list`, `get`, `follow`, `timeline`, `export` |
| <code id="dewee-usage">dewee usage</code> | `summary`, `list`, `timeseries`, `events`, `runs`, `route-choices`, `snapshots` |
| <code id="dewee-activity">dewee activity</code> | `list` |
| <code id="dewee-api-keys">dewee api-keys</code> | `list`, `create`, `revoke` |
| <code id="dewee-settings">dewee settings</code>, <code id="dewee-system-config">dewee system-config</code> | `list`, `get`, `set` (and `reset` for settings) |
| <code id="dewee-import-export">dewee import-export</code> | `preview`, `import` |
| <code id="dewee-workstations">dewee workstations</code> | `list`, `create`, `delete` |

For trace reads and exports, a temporary storage error is not evidence that the trace was deleted; retry after recovery. If a download is interrupted, retry it. `dewee traces export <id>` writes no file when the tree exceeds ten child levels or contains a cycle; export a deeper sub-trace by its own ID. See [Tracing](/docs/concepts/tracing) for error codes and pruned child traces.

## Host maintenance

Platform operators can use `dewee tenant members list|add|remove` with the gateway token and a configured platform owner ID. Other credentials receive `PERMISSION_DENIED` (exit 4). `list` supports `--role`, `--limit` (1–500), `--offset` and `-o json`, returning `{users, total, limit, offset}`. `add` sets the role with `--role` (default `member`) and supports `--dry-run`. `remove` requires `--yes` or `--dry-run`; an absent member returns `NOT_FOUND` (exit 5). A non-platform tenant must retain an owner: add another before removing or demoting its last owner, otherwise the command returns `CONFLICT` (exit 6). Customer workspaces manage their own invitations and roles in the app. Ordinary workspace credentials cannot manage other tenants.

### Complimentary access for operators

A super admin can preview an explicit list of up to 100 addresses from a file containing one per line. Use a fresh idempotency key for each new batch.

```bash
dewee admin access-grants bulk-issue --emails-file recipients.txt --mode shared_saas --days 90 --reason "Partner access" --idempotency-key <batch-key> --dry-run
```

Review each entry. Invalid addresses, duplicates and recipients with an overlapping grant are skipped. To commit, rerun the same CLI request without `--dry-run` and confirm. REST and MCP accept `dryRun: false` and the original `previewDigest` in `confirmDigest`. The result distinguishes `issued`, `already_issued`, `skipped`, `failed` and `not_attempted`. After a timeout or partial result, reuse the same list and key to finish outstanding recipients. Claim emails require `--notify`. Without email, recipients can still [claim a gift using their verified address](/docs/console/support-and-billing). The limit is 10 new bulk commits per operator per hour.

For unattended confirmation or when reading addresses from standard input (`--emails-file -`), pass `--yes`. Blank lines and lines starting with `#` are ignored. The CLI returns `PARTIAL_FAILURE` if any entry failed or was not attempted. A preview mismatch exits 6. Preview the changed request again before committing.

Add `--until-done` to retry entries marked `not_attempted`, up to `--max-rounds` (default 5, maximum 20). Use `--csv <file>` for per-recipient results. The file contains the supplied addresses and omits claim tokens. On REST or MCP, request `resultDetail: "exceptions"` for totals and only the entries that need attention.

The ACP Operations MCP write tools are `ops_access_grants_issue`, `ops_access_grants_bulk_issue`, `ops_access_grants_revoke` and `ops_access_grants_extend`. They require super-admin scope `access_grants:admin` and `DEWEE_ADMIN_ACCESS_GRANT_MCP_WRITES_ENABLED=true`. Bulk issue also requires `DEWEE_ADMIN_ACCESS_GRANT_BULK_ENABLED=true`. A read-only connection cannot discover or invoke these tools. Bulk REST uses `POST /api/access-grants/bulk`. See [released CLI flags](/docs/runtime/cli-operations#dewee-admin-access-grants-bulk-issue).

### Inspect runtime health

With the Gateway token and master scope, run `dewee ops status` for a summary or `dewee ops status -o json` for the structured snapshot. It includes the running version, schema version, uptime, CPU count and load, available memory and disk space, database ping, workspace count, recent runs and failures, and queue backlog. JSON also reports database size when available. A partial response lists measurements the runtime could not collect.

A `503` “not configured” response means the operator needs to configure the runtime's dedicated read-only ops key. See [runtime environment variables](/docs/runtime/environment-variables).

For the admin control plane’s last sample, use `dewee admin cells list --cell <cell-key> -o json` with an admin credential scoped to `ops:read`. Omit `--cell` to list all cells. The equivalent ACP MCP tool is `ops_cells_list` with optional `cellKey`. It shows reachability, admission of new workspaces, alert silence, firing alerts and the last successful snapshot. Check `snapshot.collected_at` when a cell is unreachable. The last probe can be newer. An invalid cell key exits 2. An unknown cell exits 5. MCP clients use the sampled view. The live runtime command requires the Gateway token.

### Data maintenance

Most of these commands run on the gateway host and work on the database and data directory directly. `tenant-transfer` is the exception: it goes through the gateway and needs an owner or admin key.

| Command | What it does |
|---|---|
| <code id="dewee-upgrade">dewee upgrade</code> | Upgrades the schema and data. `--status` and `--dry-run` to check first |
| <code id="dewee-migrate">dewee migrate</code> | `up`, `down`, `version`, `force`, `goto` for recovery |
| <code id="dewee-backup">dewee backup</code> | Full backup of the database and files |
| <code id="dewee-restore">dewee restore</code> | Restores a backup. `--dry-run` to preview, `--force` to apply, `smoke` to test in a scratch database |
| <code id="dewee-tenant-backup">dewee tenant-backup</code>, <code id="dewee-tenant-restore">dewee tenant-restore</code> | The same for a single tenant; check [private-data restore restrictions](/docs/concepts/multi-tenancy) first |
| <code id="dewee-tenant-transfer">dewee tenant-transfer</code> | Previews, copies or moves resources between tenants. In beta; PostgreSQL only |

How to use them safely is covered in [Install and run the gateway](/docs/runtime/install-and-run#backups-and-restores).

For an interrupted `tenant-transfer`, check `dewee tenant-transfer status <operation-id> --json` before retrying if you have the operation ID. A retry with the same `--idempotency-key` reports the recovered failure if the transfer stopped before acquiring its runtime lease; after inspecting the outcome, start a new operation if needed. See [Transfer between tenants](/docs/concepts/multi-tenancy#transfer-between-tenants).
