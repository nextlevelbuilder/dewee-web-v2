---
title: Dewee Router accounts, keys and prepaid credit
description: Link a workspace to a Dewee Router billing account, select a project, manage model keys, inspect usage and top up prepaid credit through the dashboard or CLI.
section: integrations
order: 20
updated: 2026-11-30
---

Dewee Router bills model calls against prepaid account credit. A linked workspace uses one Router billing account and one project. Give applications a project model key (`dwr_sk_…`). An account token (`dwr_at_…`) grants management access and belongs with the account owner.

## Availability

On a database-backed gateway, the operator configures `DEWEE_ROUTER_URL`, `GOCLAW_ENCRYPTION_KEY` and either `ROUTER_OPERATOR_TOKEN` for opening accounts or `DEWEE_ROUTER_TOKEN_LINK_ENABLED=true` for linking an existing account. The two options can coexist. Without a configured integration, `dewee router status --json` reports `configured: false`. Direct CLI access uses your own account token independently of these gateway settings.

## In the dashboard

Open **Router** in the workspace as an owner or admin. Check the linked project, balance and statement. **Usage** shows requests, errors, tokens, cache hits and spend over 24 hours, 7 days or 30 days, with breakdowns by model and UTC day. **Requests** shows individual calls, including request ID, key, latency, status and error code. Filter by key or status to investigate an unexpected charge. Prompts and responses are excluded. If the balance cannot be retrieved, the workspace can still show its link.

## From the CLI

Start with `dewee router status`. Where operator provisioning is enabled, `dewee router link --yes` opens or reconnects the account managed by the gateway. To use an existing account, enable account-token linking and enter the token at the hidden prompt, or pipe it from a secret manager. The flag takes no token value.

```bash
dewee router link --account-token --project-id <project-id> --yes
dewee router status --json
dewee router statement
dewee router usage --period 30d
dewee router calls --status error --limit 50
```

Omit `--project-id` to reuse the previous project for that account or create a project. The gateway stores the token encrypted. Switching from a gateway-provisioned account to another account requires `--replace-account` with `--account-token`. The previous account keeps its credit, projects and active keys, which can still incur charges. `dewee router unlink --yes` disconnects the workspace. Revoke the account token at Router itself when you want to end its access.

## Manage keys and spending

Create a key for each application and store the secret immediately. Creation and rotation reveal it once. Revoke keys when their applications no longer need access.

```bash
dewee router keys create --label ci
dewee router keys list
dewee router keys rotate <key-id> --yes
dewee router keys revoke <key-id> --yes
dewee router project set-cap --spend-cap-micros 25000000 --yes
```

The example sets a monthly cap of 25 credits (one credit is one million micro-credits). `project set-cap` also accepts `--cache-ttl-seconds` to change response caching. Use `dewee router cache purge --yes` to clear cached responses.

## Use Router directly

Load `DEWEE_ROUTER_ACCOUNT_TOKEN` into the CLI environment from your secret manager. With `--direct`, status, statement, usage, calls, projects, keys and the top-up link use Router directly. The default origin is `https://router.dewee.sh`. Set `DEWEE_ROUTER_URL` in the CLI environment to select a different trusted Router. List projects first and supply `--project-id` for direct key commands.

```bash
dewee router projects --direct
dewee router keys list --direct --project-id <project-id>
dewee router usage --direct --project-id <project-id> --period 7d
```

## Top up

`dewee router topup` prints the account's payment page when the operator has set `DEWEE_ROUTER_TOPUP_URL` to its HTTPS URL. In direct mode, set that variable in the CLI environment and run `dewee router topup --direct`. Opening the page does not charge the account.

For hosted checkout through the gateway, `dewee router topup --amount 25` requests a $25 top-up (supported range $5–$1,000). The requester and the second person who approves the request must each be a workspace owner or admin with `billing.manage`. Repeat it with `--approval-id <id>` to get the checkout link. The balance changes after payment confirmation.

## From MCP

Workspace management tools include `router_status`, `router_link`, `router_unlink`, `router_statement`, `router_usage`, `router_calls`, `router_project_write`, `router_cache_purge`, `router_keys_list`, `router_keys_revoke` and `router_topup`, subject to workspace permissions and tool availability. Use the dashboard or CLI to create and rotate keys so the one-time secret goes directly to you. See [Workspace MCP](/docs/api/workspace-mcp).
