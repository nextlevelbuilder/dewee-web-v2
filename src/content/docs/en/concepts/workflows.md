---
title: Workflows
description: How dewee workflows run a fixed graph of steps the same way every time, how drafts are published and versioned, and which limits and retries apply to each run.
section: concepts
order: 7
updated: 2026-11-30
---

A workflow is a fixed graph of steps that dewee runs the same way every time. Use one when a process must not skip a step, such as checking an order before replying or reviewing a post before it goes out. The model only works inside bounded nodes, and the graph decides what happens next. Workflows are in beta.

## How a workflow is built

A workflow is a directed acyclic graph (DAG) of nodes and edges, owned by one tenant. Its definition declares an input schema, an output schema, the nodes, the edges between them, and optional triggers. There are 15 node types:

| Family | Nodes | What they do |
|---|---|---|
| Control | `start`, `end`, `condition`, `transform`, `compare`, `approval` | Take inputs, return outputs, branch, reshape data, compare values and pause for a human |
| Capability | `agent`, `task_create` | Run one bounded model turn, or create a task |
| Knowledge and data | `vault_search`, `kg_query`, `storage_read`, `storage_write` | Query the knowledge vault and graph, read and write tenant storage |
| Delivery and tools | `deliver`, `deliver_multi`, `mcp_tool` | Send to one or several channels, call an MCP tool |

- **`agent`** runs a single model turn that must return JSON matching its `output_schema`. It times out after 120 seconds by default.
- **`condition`** evaluates a CEL expression and has exactly two outgoing edges, `true` and `false`.
- **`approval`** pauses the run in `waiting_approval` until a person decides, for up to 3,600 seconds by default.
- **`mcp_tool`** stays off until an operator adds the server and tool to the tenant's workflow MCP allowlist.

Only the deterministic nodes `condition`, `transform` and `compare` can write to the run's state. A model node cannot, so it cannot flip a check such as "verified" on its own.

## Drafts, publishing and versions

You edit a draft, validate it and dry-run it. A dry run mocks every node that would change something, and its traces are tagged `dry_run`. Publishing turns the draft into an immutable, numbered version, and runs always use a published version. You can roll back to an earlier one.

At publish time, dewee saves the authoring agent's tool permissions with the version. Later changes to that agent cannot widen what a published version is allowed to do.

A tenant admin or owner can publish directly. Anyone else, including an agent, creates a publish request instead. Only a human admin who is not the requester can approve it, and only while the draft still matches the one that was submitted. If the draft changed in between, the approval is rejected.

To avoid overwriting a concurrent edit, read the workflow's `updated_at` and pass it to `dewee workflows apply -f workflow.json --expected-version <updated_at>`. Workspace MCP `workflows_update` uses `expected_version`, WebSocket `workflows.update` uses `expectedVersion`, and HTTP `PUT /v1/workflows/{id}` uses `expected_version`. Preserve the full timestamp precision; equivalent timezone offsets represent the same instant. PostgreSQL stores microsecond precision. A stale value returns `VERSION_CONFLICT` (HTTP 409): reload and reconcile edits before submitting again. Omitting the precondition preserves unconditional updates; a conditional CLI update does not create a missing workflow.

The conditional CLI checks contract version 2 on its update connection and refuses an older or unknown gateway before mutation. Existing authorization and MCP approval requirements remain in force.

SQLite upgrades normalize historical workflow metadata to fixed-width UTC timestamps so date filters and fractional-second ordering remain reliable. This does not enable the Lite workflow engine or change API response shapes. Back up before upgrading; rollback uses the pre-upgrade database backup and a compatible binary, as described in [Install and run](/docs/runtime/install-and-run#backups-and-restores).

## Runs and triggers

| Status | Meaning |
|---|---|
| `queued` | Waiting for a worker |
| `running` | Executing nodes |
| `waiting_approval` | Paused at an `approval` node |
| `succeeded`, `failed`, `cancelled` | Finished |

A run starts from one of four triggers:

- **manual**, from the console, CLI or API. Manual runs work even when the workflow is disabled.
- **cron**, from a schedule whose payload kind is `workflow_run`.
- **agent_tool**, when an agent calls the `workflow` tool.
- **channel_event**, when an inbound channel message matches one of the definition's `channel_inbound` triggers. Each trigger names a channel and a CEL match expression.

Every trigger except manual needs the workflow to be enabled.

## Limits and retries

| Limit | Value |
|---|---|
| Nodes per workflow | 100 |
| Edges per workflow | 200 |
| Definition size | 256 KiB |
| Triggers per workflow | 3 |
| Workflow started by another workflow | Up to 3 levels deep; a workflow cannot start itself |

A failed node gets 3 attempts by default (`settings.max_attempts_default`, or `max_attempts` on the node). The wait starts at 1 second and doubles up to 60 seconds. Only timeouts, provider errors and transient errors are retried. Before a node sends a message, writes to storage or creates a task, dewee saves an idempotency key, so a retry or a restart does not repeat the side effect. A failed run can also be retried from a chosen node.

## What workflows do not do

- There is no exec or script node. Workflows use dewee's own nodes and allowed MCP tools.
- There are no loops and no parallel fan-out. The only branching is through `condition`.
- Public inbound webhooks cannot start a run.
- The Lite edition can create and edit workflows but does not run them.

## Bind a workflow to an agent

As a workspace admin, set the agent when creating a workflow with `dewee workflows create <slug> <name> --agent <id-or-key>`. Change it with `dewee workflows set-agent <workflow> <agent>` or remove the binding with `dewee workflows set-agent <workflow> --clear`. Workflows created through an agent's workflow tool automatically use that agent.

The HTTP create and update endpoints (`POST /v1/workflows`, `PUT /v1/workflows/{id}`) accept `agent_id`. Send just the binding to update it without editing the draft. Omit the field to preserve it, or send null or an empty string to clear it. WebSocket exposes `workflows.create` and `workflows.update`, and Workspace MCP exposes `workflows_create` and `workflows_update`. Session-limited callers also need management access to the agent. A foreign-workspace agent and a missing agent produce the same refusal.

Run details record the triggering agent, or the bound agent at enqueue time when no agent triggered the run. Later changes leave queued runs with their recorded agent. Run traces appear under that agent. A `task_create` node needs a live agent and triggering user, or it fails with `task_scope_missing`. An `mcp_tool` node can use only the tools the run's agent is granted.

## Agents, tracing and the CLI

Agents work with workflows through the `workflow` tool. Its actions are `list`, `get`, `draft`, `update_draft`, `validate`, `dry_run`, `request_publish`, `run`, `runs` and `run_status`. There is no publish action: an agent can draft a workflow from a plain-language request, but a person approves it.

Each run creates one trace tagged `workflow`, with a `workflow_node` span for every node attempt and the model calls of each `agent` node beneath it. Stored node inputs and outputs are redacted previews.

```bash
dewee workflows validate -f order-check.json
dewee workflows apply -f order-check.json
dewee workflows publish order-check --yes
dewee workflows trigger order-check --input order_id=A-1042
dewee workflows runs tail <run-id>
dewee workflows runs retry <run-id> --from-node <node-id>
```

Add `-o json` to any command for machine-readable output.

## Development preview — recover a run waiting after approval

The changes below require a build containing [the workspace policy changes](https://github.com/nextlevelbuilder/dewee/commit/0d479031fde67ce5cf3e6b924980f386c12858c9). They are absent from v3.65.0 and v3.66.0-beta.1. If the approval has already been granted but the run stays on the approval step, ask the Gateway operator to enable `workflow_approval_recovery` (`DEWEE_WORKFLOW_APPROVAL_RECOVERY_ENABLED=1`) if it is off, then restart the Gateway. A workspace admin can inspect the run and use `dewee workflows runs recover-approval <run-id>`. Use the original run ID and check the resulting run status before doing anything else. Recovery does not repeat an external write when its previous outcome is unknown. If an approval expired or the decision is missing, inspect the failed run before starting a replacement. A tenant archive is a separate recovery path. Before using replace mode, read [tenant backup and restore](/docs/concepts/multi-tenancy). Replace removes existing tenant data and requires explicit confirmation.

## Related

- [Schedules and workflows in the console](/docs/console/schedules-and-workflows): the canvas, versions and run history.
- [Schedules and heartbeat](/docs/concepts/schedules-and-heartbeat): starting a workflow from a cron job.
- [Tracing and observability](/docs/concepts/tracing): reading a run's spans.
- [Tools and permissions](/docs/concepts/tools-and-permissions): the permissions a published version keeps.
- [CLI reference](/docs/runtime/cli): all `dewee workflows` commands.
