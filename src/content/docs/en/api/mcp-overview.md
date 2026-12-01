---
title: MCP in Dewee
description: What the Model Context Protocol does in Dewee, how Agent MCP and Workspace MCP differ, which one to pick, and how to connect Claude, Cursor or ChatGPT to it.
section: api
order: 3
updated: 2026-12-01
---

The Model Context Protocol (MCP) lets an AI app call tools on another system. Dewee uses MCP in three directions. This page covers the two where Dewee **is the server**, so that an app such as Claude, Cursor or ChatGPT can work with your workspace.

| You want to… | Use | Address |
|---|---|---|
| Give a coding assistant one agent's memory, skills and workflow drafts | **Agent MCP** | `/mcp/server` |
| Manage a workspace with your own identity: agents, schedules, workflows, channels, usage and more | **Workspace MCP** | `/mcp/workspace` (Cloud: `https://app.dewee.sh/mcp/workspace`) |
| Give a Dewee agent tools from someone else's MCP server | External MCP servers | See [Tools, MCP and hooks](/docs/console/tools-mcp-and-hooks) |

## Agent MCP and Workspace MCP compared

| | Agent MCP | Workspace MCP |
|---|---|---|
| Acts as | One agent of the workspace, chosen with `X-Dewee-Agent` or `?agent=`, otherwise `default` | You, the signed-in person, within one workspace |
| Sign-in | An MCP API key (`mcp.tools.read`, optionally `mcp.tools.write`) or sign-in with Dewee (OAuth) | Sign-in with Dewee (OAuth) only. An MCP API key or an Agent MCP token is refused |
| Access levels | Read; write adds workflow draft create and update | `workspace.read`, `workspace.configure`, `workspace.privileged`, plus `workspace.operator` for platform management |
| Tools | A small fixed set: `memory_search`, `memory_get`, `skill_search`, `web_search` and `workflow` | Up to 308 customer operations. See the [tool catalog](/docs/api/workspace-mcp-tools) |
| Human approval | None. The tool set never runs commands, sends messages or publishes | Sensitive operations return an `approval_id` that an owner or admin decides in the console inbox |
| Self-hosted default | Off until `GOCLAW_MCP_PUBLIC_ENABLED=1`; each workspace then active | Off; needs PostgreSQL, a public origin, an OAuth issuer and the Workspace MCP switches |
| Full guide | [Webhooks and MCP](/docs/api/webhooks-and-mcp#the-public-mcp-server) | [Workspace MCP](/docs/api/workspace-mcp) |

Pick **Agent MCP** when an editor assistant should look things up the way an agent would, with a key you can hand to a script. Pick **Workspace MCP** when you want an AI app to operate the workspace for you and every change should be tied to a person and, where marked, reviewed by another one.

## Connect a client

The console shows the exact address for your runtime under **Administration → API Keys & Docs → Connect an MCP client**. Use what it shows rather than typing an address by hand.

| Client | Agent MCP | Workspace MCP |
|---|---|---|
| Claude Code | Key: `dewee mcp connect-config --client claude`. OAuth: add `--auth oauth`, then authenticate in `/mcp` | `claude mcp add --transport http dewee-workspace <url>`, then authenticate in `/mcp` |
| Claude Desktop and claude.ai | Not covered by the generated configurations | Add the URL as a custom connector and sign in |
| Cursor | Key configuration from `dewee mcp connect-config --client cursor`. OAuth sign-in fails because the `cursor://` redirect is not accepted | Not possible: the same redirect limit applies, and keys are refused |
| ChatGPT | Not covered by the generated configurations | Add a custom connector with the URL and OAuth. The resource must be reachable from the internet |
| VS Code, Gemini CLI | `--client vscode` or `--client gemini` | See [Workspace MCP](/docs/api/workspace-mcp#connect-a-client) |

Dewee does not offer dynamic client registration. An OAuth client must support a Client ID Metadata Document or use a client ID registered in advance. Claude Code, Cursor, VS Code with Copilot and Gemini CLI have been verified by hand against Agent MCP.

## Authentication

- **MCP API keys** are created on **API keys & docs** or with `dewee api-keys create`. A key works only for Agent MCP, belongs to a person, is shown once and fails on its next request after revocation. Keep it in `DEWEE_MCP_TOKEN`; the generated configurations refer to that variable and never contain the key.
- **OAuth grants** cover both endpoints. Choose the smallest scope during consent. With automatic renewal a Workspace MCP grant must refresh at least every 30 days and lasts 90 days at most. List and revoke grants with `dewee mcp authorizations list` and `dewee mcp authorizations revoke <grant-id>`, or in **Connected apps**.
- A token issued for one endpoint does not work on the other.

## Common errors

| Symptom | Likely cause | What to do |
|---|---|---|
| `401` | Unknown, revoked or expired key or token, or a token of the other endpoint | Issue a new key, or reconnect the app. `dewee mcp test` reports `key_rejected` |
| `403 workspace_inactive` | Public MCP access is off for the workspace | An owner or admin runs `dewee mcp activate` or turns it on in the console |
| `404` on an agent | The agent does not exist, or the key's owner cannot use it | Check the agent key or pick another agent |
| `429` | A per-key limit (120 requests per minute) or the shared workspace budget | Wait for `Retry-After`. `tenant_rate_limited` and `tenant_too_many_concurrent_calls` mean the whole workspace is over its budget |
| OAuth fails before consent | The client cannot use a metadata document or a registered client ID, or uses a private redirect | Use a supported client, or an MCP API key on Agent MCP |
| A Workspace MCP call returns `approval_id` | The operation needs a person's decision | Open the `decision_url`, then repeat the identical call with the `approval_id` |
| A tool is missing | Scope, role, feature switch or object access | Reauthorize with the needed scope, refresh tools, and check `tools/list` |

For Agent MCP, `dewee mcp test` and `POST /v1/mcp/public/diagnose` run the client handshake and name the failing stage.
