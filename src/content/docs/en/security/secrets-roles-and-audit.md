---
title: Secrets, roles and audit
description: How dewee stores credentials, who can do what in the console and the runtime, how API keys and chat senders get access, and where to find the audit trail.
section: security
order: 2
updated: 2026-10-14
---

The [Security overview](/docs/security/overview) covers the checks around agents. This page covers the people and the credentials: what is stored and how, which roles exist, and what leaves a record you can review later.

## How secrets are stored

| What | How it is stored |
|---|---|
| Model provider keys, MCP server keys and OAuth tokens, custom tool environment, CLI credentials | AES-256-GCM, when `GOCLAW_ENCRYPTION_KEY` is set |
| Channel credentials, per-user MCP credentials, browser cookies, workstation SSH keys | AES-256-GCM, when `GOCLAW_ENCRYPTION_KEY` is set |
| API keys | SHA-256 hash only; compared in constant time |
| Webhook secrets | A SHA-256 hash to verify callers, plus an encrypted copy to sign outgoing callbacks. Webhooks require the encryption key |

Without the encryption key, the gateway logs a warning at startup and stores the first two rows as plain text. `dewee onboard`, `prepare-env.sh` and the self-hosted Docker setup all generate the key; the plain `docker-compose.yml` leaves it empty, so set it yourself if you use that file directly.

The HTTP API never returns a stored provider key; it shows `***` instead. API keys and webhook secrets are shown once, when you create them. If you lose one, create a new one and revoke the old one.

### When an agent asks you for a credential

An agent you allowed to request credentials never asks you to paste a key into the chat. In the console chat it shows a form; on a chat app it sends a single-use link to a form in the console, which works for 24 hours and only for the person who asked. The value goes straight to encrypted storage, and the agent only learns whether it was saved.

If you ask from a group or a thread, the link is sent to you in a direct message, never to the group; the group only hears that a private message was sent. This works on Telegram, Discord and Slack. If the bot cannot message you privately (for example, you never started a chat with it, or the channel has no direct messages), the request is cancelled and the link revoked, and the agent asks you to continue in a direct chat or in the console. Scheduled and other automatic runs never send a credential link on a chat app.

### Sign in to a personal MCP server from chat

When an agent needs your account for a per-user MCP server, the member who owns the chat session can open the approval card or its private Dewee link. The agent must be allowed to request credentials for that server and have `mcp_user_oauth_requests` enabled. Sign in on the hosted page with your workspace account, then authorize your own account at the provider. Return to the same conversation. The agent refreshes the tools for your identity after authorization. If you cancel, or provider sign-in fails or expires, reopen the card to retry. If the request itself has expired, ask the agent for a fresh request.

For supported external chats the agent also needs `mcp_user_credential_requests`, and the requester must link their workspace account.

A new channel link opens `/credential-requests/open#token=…`. The browser removes the fragment from the address bar and continues to the form. Legacy links and the website-chat handoff can still use a query string. Self-hosted operators should upgrade the customer control plane before or alongside the Gateway. Reopen the original link after upgrading if the old page could not read it. Retain only the path in access logs for this route.

### Grant limited use of a service account

A workspace owner or admin can use **Connections** in the customer console, or **Credentials** in the runtime dashboard, to grant a member or role use of a specific agent's service account. Choose the exact repository or MCP server, allowed operations or tool names, any additional operations requiring approval, and an expiry of up to 30 days. A foreground request uses a matching personal credential first. If that credential fails, reconnect it. Fallback applies only when a suitable personal credential is absent. Scheduled and delegated runs use their own job grants.

Self-hosted operators control visibility, grant changes and runtime use independently with `GOCLAW_CREDENTIAL_FALLBACK_READ_ENABLED`, `GOCLAW_CREDENTIAL_FALLBACK_WRITE_ENABLED` and `GOCLAW_CREDENTIAL_FALLBACK_EFFECT_ENABLED`. All are off by default. A Git push or a changing `gh` operation requires approval from a different administrator on each use.

For example, grant one member a day of fetch access to a single repository:

```bash
dewee cli-credentials fallback-grants create --agent coder --binary git --target github.com/example/project --user <member-id> --operation git.fetch --ttl 24h --yes -o json
```

Inspect the grant with `list` or `get <grant-id>` under the same command group. Revoke it in the console or with `dewee cli-credentials fallback-grants revoke <grant-id> --yes` to prevent further use. The [Gateway OpenAPI reference](/api-docs/openapi.json) documents `/v1/credential-fallback-grants`.

## Workspace roles in the console

The console has three built-in roles and any number of custom ones.

| Role | What it can do |
|---|---|
| Owner | Everything, including billing, licence binding and changes to other owners and admins |
| Admin | Every permission, but cannot change owners or other admins |
| Member | Only what their custom role grants |

A custom role is a set of permission keys, such as `provider.manage`, `agents.manage`, `chat.use`, `observability.read`, `api_keys.manage` or `billing.manage`. A role needs at least one permission, and nobody except an owner can grant a permission they do not hold themselves. Invitations are single-use links that expire after 7 days. Managing members and roles step by step is covered in [Members, roles and API keys](/docs/console/members-roles-and-api-keys).

## Roles in the runtime

The runtime has its own four roles, which decide which API and WebSocket methods a caller may use:

- **Owner**: everything an admin can do, plus tenant management.
- **Admin**: every method, including API keys and system configuration.
- **Operator**: read and write access for day-to-day work, without admin operations.
- **Viewer**: read-only access.

Tenant members are mapped onto these roles: owners and admins become admin, operators and members become operator, and viewers stay viewer. Access to an individual agent is checked separately: the agent must be the default agent, owned by the caller, or shared with them. A predefined agent also counts when an enabled channel lists the caller in its allowed senders. The check covers chatting over the WebSocket and the HTTP chat API, scheduling the agent, and reading or editing it. Shares come in four levels: use, edit, manage and admin. Editing an agent's context files needs ownership or an edit, manage or admin share, because a use share only allows chat. Scheduled jobs are not re-checked when they fire, so disable a job when you revoke the share it relied on. Tenant admins skip the check when chatting and on the agent's WebSocket methods, and so does an API key with no owner, which acts for the whole tenant. Chat in the app follows the same rule, with one exception: every workspace member can chat with the workspace's Super Agent, because it is where a chat starts when no agent is picked. What each share level unlocks, and the matching grants on skills, MCP servers, packages, providers and hooks, is covered in [Access grants](/docs/security/access-grants).

## API keys

API keys authenticate scripts, integrations and the CLI. Each key is bound to a tenant and carries scopes, and the role follows from the scopes: `operator.admin` gives admin, `operator.write`, `operator.approvals` or `operator.pairing` give operator, and `operator.read` gives viewer. Keys with `mcp.tools.read` or `mcp.tools.write` only work on the public MCP endpoint.

Keys can expire or be revoked at any time. A revoked key is refused from the next request on, and open WebSocket sessions that used it are cut off. Formats, headers and examples are in [Authentication](/docs/api/authentication).

## Admitting chat-app senders

On chat apps, direct messages default to pairing. When someone new writes to an agent, they get an 8-character code that is valid for 60 minutes, and nothing reaches the agent until an admin approves the code, in the console's **Pairing inbox** or with `dewee pairing approve`. A workspace admin can only approve or deny codes from their own workspace; the gateway owner can decide codes from any workspace. Each account can have at most three codes waiting. You can switch a channel to an allowlist, open it, or disable direct messages, and in groups only designated writers can change files or reset the conversation. See [Channels, pairing and contacts](/docs/console/channels-and-contacts).

## Audit trail

- **Activity log.** Changes are recorded with the actor, the entity and the action. Read them on the console's **Activity** page, with `dewee activity list`, or through `GET /v1/activity`.
- **Access activity.** Each skill, MCP server, package, provider, hook and agent has a feed of grant changes, run-time denials and use. See [Access grants](/docs/security/access-grants#activity).
- **API key audit.** The console's **API keys & docs** page has an **Audit** tab for your keys.
- **Security events.** Detected or blocked prompt injections and truncated messages are logged as `security.injection_detected`, `security.injection_blocked` and `security.message_truncated`.
- **Traces.** Every agent run records its model calls and tool calls, so you can see what an agent did and why. See [Tracing](/docs/concepts/tracing).

> [!NOTE]
> Calls to the public MCP endpoint are written to the gateway log. They do not appear in the trace views yet.

### Configure CLI credentials for an agent

Set up scoped Git authentication or the Google Workspace CLI through **CLI Credentials**. Enter secrets through the secure setup card. The agent receives a credential reference and a person approves granting or copying it. Configure `GIT_AUTHOR_NAME`, `GIT_AUTHOR_EMAIL`, `GIT_COMMITTER_NAME` and `GIT_COMMITTER_EMAIL` on the agent's Git credential. Credentialed Git ignores global/system Git configuration and refuses repositories configured to run external programs. The agent cannot edit `.git` directly.

## Rotating and revoking

| Credential | How to replace it |
|---|---|
| API key | Create a new key, switch your clients, then revoke the old one |
| Webhook secret | Rotate it and update the sender straight away: there is no grace period, so the old secret stops working at once |
| Provider key | Update it in **Providers & models** and verify |
| Gateway token | Change `GOCLAW_GATEWAY_TOKEN` and restart the gateway, then update clients that use it |
| Encryption key | Do not change it casually: secrets encrypted with the old key cannot be read with a new one |
