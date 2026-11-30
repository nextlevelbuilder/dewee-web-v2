---
title: "Workspace MCP read reference"
description: "Look up released Workspace MCP read tools, their permission scopes and input fields for product information, provider models, router status, traces and usage."
section: api
order: 6
updated: 2026-11-26
---

[Connect Workspace MCP](/docs/api/workspace-mcp) and call `tools/list` for the available tools and complete schemas on your connection. Workspace permissions and server settings determine which calls can run.

Source for the tools below: `v3.65.0`, commit `6082fd662660bbb50f6a534768b2d3b05cc5baf4`.

## product_info

Required permission: `customer.observability.read`.

Pass an empty object `{}`.

## providers_type_models

Required permission: `customer.provider.manage`.

| Field | Type | Required |
|---|---|---|
| `type` | `string` | Yes |

## providers_model_retirements

Required permission: `customer.provider.manage`.

Pass an empty object `{}`.

## router_status

Required permission: `customer.workspace_settings.manage`.

| Field | Type | Required |
|---|---|---|
| `approval_id` | `string` | No |

This tool requires human approval. Omit `approval_id` on the first call, wait for an authorized person to approve it, then repeat the same call with the original arguments and the returned `approval_id`.

## traces_list

Required permission: `customer.traces.read`.

| Field | Type | Required |
|---|---|---|
| `limit` | `integer` | No |
| `offset` | `integer` | No |
| `status` | `running`, `completed`, `error`, `cancelled` | No |
| `agent_id` | `string` | No |
| `user_id` | `string` | No |
| `session_key` | `string` | No |
| `from` | `string` | No |
| `to` | `string` | No |

## usage_runs

Required permission: `customer.observability.read`.

| Field | Type | Required |
|---|---|---|
| `from` | `string` | No |
| `to` | `string` | No |
| `agent_id` | `string` | No |
| `provider` | `string` | No |
| `model` | `string` | No |
| `route_id` | `string` | No |
| `channel` | `string` | No |
| `outcome` | `pending`, `success`, `failure`, `unknown` | No |
| `group_by` | `agent`, `provider`, `model`, `route`, `cohort` | No |
| `limit` | `integer` | No |
| `include_runs` | `boolean` | No |

This tool reads workspace-wide data. When run measurement is disabled, the tool can remain discoverable and return `FEATURE_DISABLED` on invocation.
