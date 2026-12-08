---
title: Workspace MCP
description: Connect ChatGPT or Claude to your Dewee workspace, choose what the app can do, review requests in the approval inbox and disconnect apps when access should end.
section: api
order: 5
updated: 2026-12-04
---

Workspace MCP lets an AI app manage one workspace with **your** Dewee identity. To list your schedules or edit a workflow draft, use the **Workspace MCP** card. To call tools exported by one agent, use the separate [Agent MCP connection](/docs/api/webhooks-and-mcp). To give a Dewee agent tools from an external server, see <a id="1--4-managing-external-mcp-servers" href="/docs/console/tools-mcp-and-hooks">Tools, MCP and hooks</a>. <span id="3-internal-claude-cli-bridge">The internal bridge and platform administration service are outside the client setup.</span>

To choose between Workspace MCP and Agent MCP, see [MCP in Dewee](/docs/api/mcp-overview). Every tool and its access level is listed in the [tool catalog](/docs/api/workspace-mcp-tools). Look up inputs for common reads in the [Workspace MCP read reference](/docs/api/workspace-mcp-reads).

## Before you start

The hosted endpoint is available for eligible workspaces on Dewee Cloud. Select a workspace connected to a runtime where you have permission to manage API access. Eligibility makes the sign-in available. You choose the app and its access during consent.

For a self-hosted deployment, Workspace MCP is **off by default**. It requires PostgreSQL, a configured public resource origin and OAuth issuer, and the workspace endpoint, OAuth and read switches. Lite lacks the OAuth grant registry. When the workspace allowlist is omitted, eligible existing and new workspaces can connect for reads. An explicit list restricts access to its entries, and an explicitly empty list serves none. Writes require the relevant configuration or privileged switch and either a listed workspace or `default_write` with the list omitted. See [runtime environment variables](/docs/runtime/environment-variables).

## Connect a client

1. In the Dewee console, select your workspace. Open **Administration → API Keys & Docs → Connect an MCP client → Workspace MCP**. Copy the connection URL. On Cloud it is `https://console.dewee.sh/mcp/workspace`, and the OAuth issuer is `https://console.dewee.sh`.
2. In ChatGPT, add a custom connector/app with that URL and OAuth. In Claude Desktop or claude.ai, add the URL as a custom connector. Start the connection in the AI app, sign in to Dewee, and check the selected workspace.
3. Choose the smallest access that covers the task. **Read** (`workspace.read`) allows reads. **Configuration** (`workspace.configure`) allows configuration changes. **Privileged operations** (`workspace.privileged`) allows eligible execution or governance actions. **Platform management** (`workspace.operator`) additionally requires a current platform owner, the platform workspace and enabled operator access. A workspace owner on an ordinary workspace stays within that workspace.
4. Choose automatic renewal separately, approve, and return to the AI app. For an existing connection that needs more access, authorize the new scopes and refresh its tools. An existing read grant keeps its original scope.

### ChatGPT

Use OAuth for the custom connector and refresh tools after changing scopes. ChatGPT connects over the internet, so the resource must be publicly reachable.

Other remote HTTP clients must support a Client ID Metadata Document or a pre-registered client ID and an accepted redirect URI. Dynamic client registration is unavailable here.

### Cursor

A client using a private `cursor://` redirect cannot complete this sign-in. An MCP API key works only with the separate Agent MCP endpoint.

### Claude Code

Use the URL shown in the card, then select the server in `/mcp` to authenticate:

```bash
claude mcp add --transport http dewee-workspace https://console.dewee.sh/mcp/workspace
```

### VS Code

VS Code reads `.vscode/mcp.json`. Add an entry under `servers` with `type` set to `http` and `url` set to the copied workspace URL. Start the server and sign in when prompted.

### Gemini CLI

Gemini CLI reads `mcpServers` in `~/.gemini/settings.json`. Set the server's `httpUrl` to the copied URL, then run `/mcp auth dewee-workspace` if you named it `dewee-workspace`.

## What the client can see

After sign-in, request `tools/list`. Each tool reports its name, purpose and input schema for this connection. Availability depends on the deployment, current role, OAuth scopes and access to the object. Even owners can only open their own personal conversations, task lists and connected browsers through this endpoint.

| Task | How to use the tool |
|---|---|
| Find a schedule | `cron_list` returns `jobs`, `hasMore` and a `nextCursor` when there is another page. It defaults to 20 jobs and accepts a `limit` of 1–100. While `hasMore` is true, pass the returned cursor as `cursor` with the same filters, including `includeDisabled`. Omit the cursor to restart and see newly added jobs. An empty or invalid cursor is rejected. |
| Edit a workflow draft | Read the current draft with `workflows_get`. For `workflows_update`, supply its `id`, the edited `draft` and the full `updated_at` as `expected_version`. A stale version returns `VERSION_CONFLICT`. Reload and reconcile before submitting again. The default policy requires approval for this update. Saving the draft and publishing it are separate actions. See [Workflows](/docs/concepts/workflows). |
| Manage group writers | `channels_writers_read` supports `groups`, `list` and `test`. `channels_writers_write` supports `add` and `remove`. Use the `instance_id` and the returned `group_id`. Both tools request approval under the default policy. See [Channels and contacts](/docs/console/channels-and-contacts). |
| Manage a connected browser | List or rename your own browsers, inspect active grants, or request revocation. To share a tab with an agent, use the extension. See [Chrome extension](/docs/integrations/chrome-extension). |

In beta from Gateway v3.68.0-beta.4, two agent tools change. The [tool catalog](/docs/api/workspace-mcp-tools) follows the stable release, so it does not list them yet.

- `agents_credential_policy_get` reads an agent's credential request policy: whether one is set, its targets, whether the `request_credentials` tool is on and the MCP chat switches. It never returns a credential value. The caller must be a workspace owner or admin, and the call asks for approval unless direct execution is on.
- `agents_update` accepts `human_handoff_config` to replace the agent's Human Handoff routes. An enabled config needs at least one route, and each route must point to a conversation the agent has already joined on one of its enabled channels. A disabled config is accepted even if its conversations are gone, but its routes must still be well formed. It cannot be combined with `other_config`.

Reading or changing Credential access, and changing Credential requests, the credential request policy or the MCP chat switches, are never offered here, because only a person acting as themselves may change them. See [Settings only a person can change](/docs/console/agents#settings-only-a-person-can-change).

## Change a schedule

Read the job ID and its `updatedAtMs`. Call `cron_toggle` with `jobId`, the desired `enabled` value and, to guard against a concurrent edit, `expected_version` as a string. Follow the approval response if the gateway requests confirmation.

For example, to pause a job, use `{"jobId":"<job-id>","enabled":false,"expected_version":"<updatedAtMs>"}` with the values you just read. If there is a version conflict, inspect the latest schedule before deciding whether to pause it.

## Approvals and retries

When a call returns a pending `approval_id`, open its `decision_url` in the signed-in console. Check the operation, object and proposed change. For an ordinary workspace approval, another owner or admin decides. If you are the only owner or admin, you decide your own ordinary request in the console inbox. An API key, chat message or email reply cannot make that decision.

Call `approval_status` with your `approval_id` to check its operation and state. While pending, the reply includes a next step and the inbox link when configured. Pending and approved requests show their expiry. If approved, repeat the original call with identical arguments and the returned `approval_id` to run it once. A denied, expired or consumed approval cannot authorize another execution. If your role changes or a second approver joins while your sole-approver request is pending, request a new decision without the old ID.

The gateway setting `tools.mcp.workspace.direct_execution` (`GOCLAW_MCP_WORKSPACE_DIRECT_EXECUTION`) controls when a human decision is needed:

| Mode or policy | What happens |
|---|---|
| `off` (default) | Operations marked for approval open a case. Operations without that requirement run directly. |
| `shadow` | The same approvals apply. Traces or logs record which calls could have run directly. |
| `on` and `direct_when_authorized` | With sufficient consent, role and scope, the operation runs immediately. A plan-first operation still requires its matching `plan_hash`. An eligible member or operator can request a one-call escalation for certain admin operations. Another owner or admin decides. Viewers cannot escalate. |
| `mandatory_control` | The human decision is required in every mode, including for backups and personal browser revocation. No approval supplies missing OAuth consent, scope or workspace access. |

Platform writes and sensitive reads require exact hosted confirmation. The personal writes `sessions_patch`, `session_tasks_ensure`, `session_tasks_update`, `session_tasks_items_add`, `session_tasks_items_update`, `native_task_update` and `browser_devices_rename` run directly on the owner's own records. A live platform owner can confirm their own platform request when that policy is enabled.

Use the same `idempotency_key` when retrying the same action if its schema supports it. For an already completed, approved `sessions_patch`, the identical arguments, key and approval can return the original result even after token refresh. Current access and session ownership are checked again. A changed action or deleted session cannot recover that result. For other operations, check their own retry contract before resubmitting a write.

In direct mode, a tool may still list `approval_id` so clients can finish an earlier request. Inspect the current schema and the server’s reply. Workspace operation traces record the execution path, including direct execution, planning and approval. For recognized refusals, the MCP and API-key HTTP routes return a safe hint and correlation ID.

## Disconnect a client

In **Connected apps** on the workspace's MCP tab, check **Read only**, **Read and write** or **Platform management** for each connection. With automatic renewal, the app must refresh at least once every 30 days and reconnect after 90 days at most. The end date shown is the renewal ceiling. Without renewal, access lasts about five minutes before sign-in is required again. Select **Disconnect** to revoke the grant. The next request is refused. The CLI can also [list and revoke OAuth grants](/docs/api/webhooks-and-mcp#review-and-revoke-connected-apps).

## Errors and limits

| What you see | What to do |
|---|---|
| Unsupported app before consent | Check the client's registration and redirect URI. For a URL-based client, the OAuth issuer must permit its metadata host. An empty metadata host allowlist refuses these clients even when the Workspace MCP switches are on. |
| No workspace or platform consent required | Open or create an eligible workspace with permission to manage API access. For a platform workspace, restart authorization from the AI app and select platform access as its current owner. |
| Missing tools or a refused operation | Refresh tools after reauthorization. Read the error code and `hint`, check your current permissions, then give support the `correlation_id` if needed. Customer trace detail may include a bounded `reason_code` for the refusal. |
| `401` or workspace access denied | Reconnect from your client. Confirm that the selected workspace is active, enabled and still available to your account. Tokens issued for Agent MCP cannot be used here. |
| `429` or `503` | For a rate limit, wait for `Retry-After`. If the OAuth verifier is temporarily unavailable, retry when the service recovers. |
