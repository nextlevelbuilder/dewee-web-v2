---
title: Agents
description: "Create and manage the agents in a workspace: their model, instructions and context files, skills and tools, who may use them, heartbeat and optimization."
section: console
order: 3
screens: [agents]
updated: 2027-01-02
---

An agent is a configured assistant that runs on the workspace runtime. It has its own model, instructions and context files, and a set of skills and tools it is allowed to use. People reach it through Chat, connected channels, schedules, workflows or the API. The **Agents** page is where you create agents and keep them in shape.

## Who can use it

Opening **Agents** requires `agents.manage`. Without it, the page tells you your role doesn't include agent management. Creating, editing, pausing or deleting an agent also requires the workspace owner or Admin role; anyone else with `agents.manage` sees the page read-only. Built-in agents marked **System** are read-only for everyone.

Changing who may use an agent is open to workspace admins and to people holding **Manage** on it. Anyone else sees the list of people with a view-only notice. See [Members, roles and API keys](/docs/console/members-roles-and-api-keys).

When automating a configuration change, read the agent’s `updated_at` and pass it with `dewee agent update <agent> --name <name> --expected-version <updated_at>`. HTTP accepts `expected_version` and WebSocket `agents.update` accepts `expectedVersion`. The CLI uses `PUT /v1/agents/{id}/conditional` and refuses an unsupported gateway without issuing an unguarded write. A stale version returns `VERSION_CONFLICT` (HTTP 409, CLI exit 6). Reload the agent, reconcile the edit and submit the new version. Omitting the precondition keeps the existing update behavior. Name and avatar changes commit with the configuration.

## What an agent holds

| Part | What it is | Where you set it |
|---|---|---|
| Provider and model | The connected provider and the model the agent calls | **New agent** dialog, **Profile** tab |
| Instructions and context files | Allowlisted files such as `SOUL.md` and `IDENTITY.md` that shape the system prompt | **Instructions** tab |
| Skills | Reusable instructions the agent can load | **Skills** tab, or [Skills](/docs/console/skills) |
| Tools | Built-in tools and MCP server tools the agent may call | **MCP** tab, or [Built-in tools, MCP servers and hooks](/docs/console/tools-mcp-and-hooks) |
| Channels | Chat apps whose messages route to this agent | **Channels** tab, or [Channels](/docs/console/channels-and-contacts) |
| Access grants | People allowed to **Use** or **Manage** the agent | **Permissions** tab, or **Grants** in the quick peek |

Private runtime prompts, context file paths and internal IDs are never shown in the console.

## Predefined and open agents

Every agent has a type, chosen when you create it:

- **Predefined**: the agent follows its own instructions, the same for everyone. Use this for a support or operations agent with a fixed role.
- **Open**: the agent can shape its own instructions, so it adapts to each person who uses it.

Your first agent, the super agent, is created during setup. On **Overview** you pick a model from a connected provider, select **Verify health**, then **Create Super Agent**. It is the workspace's own agent for chat and safe workspace tools.

## Find an agent

The list shows each agent with its type, model, status, requests and errors over the last 7 days. Search by name, key, description, provider, model or owner, and filter by:

- **Status**: **Active**, **Paused**, **Setting up** or **Setup failed**.
- **Type**: **Predefined** or **Open**.
- **Provider** and **Owner**.

The list shows 10 agents per page. Select rows to **Pause** or **Delete** several agents at once. **Templates** opens the skill templates on the [Skills](/docs/console/skills) page.

::shot{id="agents"}

Select a row to open the agent's full page. Each row's menu also has:

- **Quick peek**: a side panel with the **Profile**, **Status**, **Grants**, **Context** and **Activity** tabs, plus **Open full page**, **Chat** and a menu with **Edit profile**, **Pause** or **Resume**, and **Delete**.
- **Chat**: open [Chat](/docs/console/chat-and-sessions) with this agent selected.
- **Pause** or **Resume**, and **Delete**.

## Create an agent

1. Select **New agent**.
2. Pick a template card, or select **Start blank**. Templates come from the workspace's skills; if your role can't view skills, only **Start blank** is offered.
3. Fill in the form:
   - **Name**: 2 to 80 characters. Required.
   - **Emoji** and **Description** (up to 600 characters): optional.
   - **Provider** and **Model**: pick a connected provider and one of its models. If none is connected, add one first in [Providers and models](/docs/console/providers-and-models).
   - **Capability planning**: pick up to 4 of **MCP servers**, **Skills**, **Built-in tools** and **Schedules** to note what to set up next. Nothing is granted here; you grant them on the agent's own tabs after it exists.
4. Optionally open **Context and limits** to set the **Agent type**, **Context window** (0 to 2,000,000 tokens), **Task status updates**, **Tool iterations** (0 to 100), **Prompt mode**, **Thinking level** and **Max tokens**. Leave a field empty to keep the runtime or provider default.
5. Optionally open **Advanced configuration** to paste per-agent settings as JSON.
6. Select **Create agent**. The new agent opens in the quick peek on its **Profile** tab.

## Manage an agent

The agent's full page has a header with **Chat** and a **More** menu with **Pause** or **Resume** and **Delete agent**. Changes on a tab are not saved until you save them from the bar that appears. The tabs are:

- **Overview**: identity, requests, error rate, health checks, pending optimization suggestions and recent sessions.
- **Profile**: name, emoji, description, type, status, provider and model.
- **Instructions**: read and edit the allowlisted context files, within a size limit per file.
- **Permissions**: the people who share the agent in the runtime. New grants offer **Use**, to chat with it, and **Manage**, to also give or take away access. An existing **Edit** or **Admin** share is shown and can be changed but is not offered, because editing or deleting an agent here still needs a workspace admin. The runtime records every change; see [Access grants](/docs/security/access-grants). Workspace owners and admins also find **Credential requests** and **Connect MCP servers from chat** here; see [settings only a person can change](#settings-only-a-person-can-change).
- **Skills**: grant skills to the agent, each pinned to a version, or revoke them.
- **MCP**: grant MCP servers whose tools the agent can call, or revoke them.
- **Hooks**: add, enable or delete hooks that run on the agent's events.
- **Channels**: the channels the agent answers on. Bind channels on the [Channels](/docs/console/channels-and-contacts) page.
- **Sessions**: conversations the agent has taken part in.
- **Optimization**: suggestions the agent proposed for itself, from its own metrics. **Approve** or **Reject** a pending suggestion, or **Roll back** one that was applied.
- **Heartbeat**: wake the agent on an interval (minimum 300 seconds) between **Active from** and **Active until** in a time zone, and **Run test**.
- **Routing**: shown only for agents that route through a ChatGPT/Codex OAuth account pool.
- **Activities**: recent changes to the agent, with links to its traces and events.
- **Advanced**: per-agent settings in groups: **Model and reasoning**, **Context and tools**, **Behavior**, **Memory and knowledge** and **Capabilities**. Settings the runtime doesn't report are shown but can't be changed. Sandbox, advisor and workspace-path settings are managed by the platform operator.

## Decision rules and configuration permissions (beta)

In the beta workspace console, owners and admins can open an agent to use these controls.

### Review rules before applying them

1. From the agent’s menu, choose **Quick peek → Open full page → Decisions → Open draft**. Describe when the agent should act, for example “Ignore small talk in group chats.” Workspace admins share this draft. Remove passwords and personal details before selecting **Save draft**.
2. Choose **Compile and review**. Jev receives the draft for analysis. Check added and removed rules, routing changes and statements that will have no effect.
3. Rewrite ambiguous statements and compile again as needed. Choose **Publish reviewed rules** and confirm. If the version changed, reload and review the latest changes before publishing.
4. Message routing starts off on first publication. Choose **Shadow** to see what the agent would do while keeping replies unchanged. Run a replay with labelled messages and inspect the results before switching to **Active**. Message rules need a passing replay. Publishing does not enable automatic approvals.

### Check one person's access

From the **Agents** list, open the agent’s menu and choose **Quick peek → Grants**. In **Configuration permissions**, enter the channel user ID, choose a setting and scope, then select **Check current access**. For example, use `agent` for direct messages and pick **Scheduled jobs**. Choose **Allow** or **Deny**, **Save rule**, then check again. Saving replaces a rule for the same user, setting and scope. **All settings** includes permission to write files. After removing a rule, check again because other rules may still apply.

## Proactive mode

From Gateway v3.66.0, a workspace owner or admin can check what Proactive mode would let an agent do before turning it on. Proactive routes need the `proactive_agents` feature switch (`DEWEE_PROACTIVE_AGENTS_ENABLED=1`); with it off they answer 404.

- **Preview**: the preview section of the agent's **Proactive** tab, `dewee agent proactive preview <agent>` or `GET /v1/agents/{id}/proactive/preview` lists the plan actions the agent may start on its own. Every other action, including an unknown one, waits for a person. It also shows when a listed action still waits, the daily spend caps (shown as not enforced yet), and the hours and reviews per day of each level. Tools, MCP servers, channels, knowledge and credentials are shown as not supported yet. The preview is read-only and works before and after the mode is enabled.
- **All agents**: **Show all agents** on the Proactive tab, `dewee agent proactive list` or `GET /v1/proactive/agents` lists every agent in the workspace, page by page: state and level, who turned it on, the next and last review with its outcome, subgoals by status and the subgoal blocked the longest. Why a subgoal is blocked is not recorded yet.

## Pause or delete

**Pause** stops the agent from answering new chats and channel messages. Its profile, instructions and grants are kept, and **Resume** turns it back on. **Delete** removes the agent and its configuration. Existing chats with it stop working, and channels bound to it stop replying. The workspace's default agent cannot be deleted.

> [!WARNING]
> Deleting an agent cannot be undone. Pause it instead if you may need it again.

## Inspect the effective agent policy

The changes below are available from Gateway v3.66.0. With the `agent_policy_read` feature switch enabled, use **Agent Permissions** or `dewee agent policy <agent-id-or-key>` to inspect the effective configuration and tool policy. Reading or editing the separate credential-request policy also depends on the gateway’s `GOCLAW_CREDENTIAL_POLICY_READ_ENABLED` and `GOCLAW_CREDENTIAL_POLICY_WRITE_ENABLED` settings and the caller’s role. If the console reports a disabled feature or insufficient permission, ask a workspace owner to check those conditions before trying again.

## Settings only a person can change

This behaviour is in beta from Gateway v3.68.0-beta.4.

Three agent settings decide which credentials an agent may ask people for or use: **Credential requests**, **Connect MCP servers from chat** (the switches **Ask people for their own key**, **Ask people to sign in** and **Explain and reconnect servers**) and **Credential access**. Only a workspace owner or admin acting as themselves can change them. An agent, an AI client or a credential shared by several people cannot, even with approval, because none of them proves which person made the change.

| Setting | Who may change it |
|---|---|
| **Credential requests** and the MCP chat switches | A workspace owner or admin with a credential that has the admin scope (`operator.admin`), such as their own personal API key. The gateway token counts only when it is sent with your own user ID and no agent holds that token. |
| **Credential access** | A workspace owner or admin using their own personal API key. A key with `operator.read` can view it; changing it needs `operator.write` or `operator.admin`. The gateway token and agent keys are refused. |

**In the console**, the agent's **Permissions** tab shows **Credential requests** and **Connect MCP servers from chat** to workspace owners and admins. Each capability shows whether it is ready and, if not, why, with a link to the page that fixes it. The gateway's credential policy switches (see the section above) still decide whether these sections can be read or changed.

**In the Runtime Gateway Dashboard**, signing in with the shared gateway token acts as the built-in `system` user, which is not a person. **Credential requests** and the MCP chat switches then show read-only, and **Credential access** shows only its title and description, without its current values; each shows the reason. Select **Sign in as yourself** to switch the browser tab to your own personal API key: paste the key, and the dashboard accepts it only if the gateway confirms that key may change that setting. A gateway owner can instead create a key for a workspace owner or admin chosen from the list. The key has the admin scope, expires after 12 hours and is shown only once; hand it to that person if it is not you. **Switch back** returns the tab to the earlier sign-in. See [personal keys](/docs/api/authentication#personal-keys-for-the-runtime-gateway-dashboard).

Workspace owners and admins signed in with their own key see every agent in their workspace in the dashboard, not only the agents they own or share. This widens reading only; editing still needs the same rights as before.

### Human Handoff needs a joined conversation

**Human Handoff** can be turned on only when it has at least one route, and every route has a label and a conversation the agent has already joined on one of its enabled channels. One route whose conversation is gone blocks turning it on. To make one available, add the agent to a direct chat or group on a channel such as Telegram or Discord and send it one message there; that conversation then appears as a route destination. The dashboard explains this and links to **Channels**. Turning Human Handoff off works even when a route's conversation is gone.

### Check what your credential may change

`dewee auth settings-authority` (add `-o json` for scripts) or `GET /v1/auth/settings-authority` tells you which user and kind of credential you are signed in with, and for `policy_switches` (Credential requests and the MCP chat switches) and `credential_access` whether you may change them and, if not, the cause. Asking changes nothing, and every change is checked again when you save it.

| Cause | What it means and what to do |
|---|---|
| `system_actor` | You are signed in as the built-in `system` user, for example with the shared gateway token and no user ID, or with a key that belongs to `system`. Sign in with your own personal API key. |
| `personal_key_required` | The setting accepts only a person's own API key, or a signed-in identity session where the gateway accepts one. The shared gateway token and dashboard session keys are refused. Sign in with your own personal API key. |
| `admin_scope_required` | Your credential's scopes stop short of admin, even if your account is an owner or admin. Use a key with the `operator.admin` scope. |
| `not_tenant_admin` | Your account is not an owner or admin of this workspace. Ask a workspace owner to change your role, or ask an owner or admin to make the change. |
| `api_key_agent_held` | The API key you used belongs to an agent, or comes from one, so it cannot prove a person is acting. Sign in with a personal key that no agent holds. |
| `api_key_lineage_invalid` | The gateway cannot verify the keys your API key was created from, for example because one of them no longer exists. Retrying cannot succeed. Have a gateway owner create a new personal API key for you. |
| `no_user` | Your sign-in carries no user identity. Sign in with a credential tied to your user, such as your personal API key. |
| `customer_session` | Your sign-in comes from a customer app session, which an automated backend may drive. Sign in with your own personal API key. |
| `feature_disabled` | The gateway has the feature behind this setting turned off. Ask the operator to turn on the credential policy feature switches. |
| `unavailable` | The gateway did not start the service this setting needs. Ask the operator to check the gateway. |

You may also see `gateway_token_agent_held` (the gateway token you used is also stored in an agent's CLI credentials) or `credential_unverified` (the gateway could not verify your sign-in just now; try again).

## Related

- [The agent loop](/docs/concepts/agent-loop)
- [Tools and permissions](/docs/concepts/tools-and-permissions)
- [Skills](/docs/concepts/skills)
- [Schedules and heartbeat](/docs/concepts/schedules-and-heartbeat)
- [Agent teams and approvals](/docs/console/agent-teams)
