---
title: Built-in tools, MCP servers and hooks
description: Turn built-in tools on or off for the workspace, connect MCP servers and grant their tools, run hooks on agent events, and set up packages and voice.
section: console
order: 7
screens: [tools, mcp-servers, hooks]
updated: 2026-12-30
---

Tools are how agents act: search the web, read files, call an API. dewee starts from default-deny, so an agent can only use a tool once you allow it. This page covers the three areas that decide what agents can call and what runs around those calls, plus the **Runtime packages** and **Voice** areas.

## Who can use it

| Area | Permission key |
|---|---|
| Built-in tools | `settings.manage` |
| Voice (TTS & STT) | `tts.manage` |
| MCP servers, Hooks | `integrations.manage` |
| Runtime packages | `packages.install` |

The workspace owner and the built-in Admin role hold all of them. Speech-to-text settings are limited to workspace admins. See [Members, roles and API keys](/docs/console/members-roles-and-api-keys).

## Built-in tools

**Built-in Tools** lists the tools that ship with the runtime, grouped in collapsible categories. Search by name or category. Each row shows the tool's risk (**High risk**, **Medium risk** or **Low risk**), whether its setting is the **Default** or an **Override** for this workspace, and a switch to enable it. Agents can only call tools that are enabled here.

In the gateway dashboard, Browser also has a **Settings** action when its defaults are empty or only a workspace override exists. Use its existing settings form and permissions to configure [Connected browser](/docs/integrations/chrome-extension#ask-dewee-and-connected-browser).

::shot{id="tools"}

Turning on a tool that can modify files, execute commands or use stored secrets asks you to confirm in an **Enable {name}?** dialog; select **Enable tool**.

Select a tool to open its panel:

- **Access**: the **Enabled** switch, and **Reset to default**, which returns the tool to the runtime default and removes its workspace settings after you confirm **Revert override**.
- **Details**: category, risk level, what the tool requires and its required secrets.
- **Secrets**: which secrets are stored. Secret values are never shown.
- **Configuration**: the tool's settings, when it has any. Some tools have a form, such as the provider chain for web search or media tools; others offer **Advanced: edit as JSON** with a **Settings JSON** field. Select **Save settings** to save them for this workspace, or **Clear workspace settings** to go back to the runtime default settings without changing whether the tool is enabled.
- **Technical details**: the tool ID and config status.

## MCP servers

An MCP server adds tools from outside dewee, such as GitHub or a ticketing system. The **MCP Servers** page has two tabs: **Installed**, the servers in your workspace, and **Marketplace**, which has no catalog connected yet and offers to add a custom server instead. A connected server stays unavailable to agents until you grant it.

::shot{id="mcp-servers"}

Servers marked **Built-in** or **Instance-wide** are managed outside the workspace: you can open and test them, but only the operator can change them.

### Add a server

1. Select **Add custom server**.
2. Enter a **Name** (lowercase letters, numbers and hyphens) and, optionally, a **Display name**.
3. Pick the **Transport**. **stdio** runs a **Command** with **Arguments**, **Environment variables** and **Secret environment variables**. **Streamable HTTP** and **SSE** take a **URL** and **Headers**.
4. Optionally set a **Tool prefix** and the **Timeout (seconds)**, from 1 to 600, and leave **Enabled** on.
5. For Streamable HTTP and SSE, choose the **Authentication**: **API key and headers** sends a static key and headers with every request; **OAuth** signs in with the server's authorization provider. For OAuth, keep the **Registration mode** on **Auto (Recommended)** unless the server needs otherwise, and add a **Client ID**, **Client secret** or **Requested scopes** if it asks for them.
6. Where the dialog offers it, select **Test connection** to check the server before saving, then select **Add server**.

The server's page opens. If it uses OAuth, it opens on the **Credentials** tab: select **Authorize** and finish signing in with the provider. Saved values for headers and secret variables are masked.

From Gateway v3.68.0: on the Standard edition on Linux hosts with Landlock, a stdio server runs in a sandbox of its own and can no longer read the gateway's data folder or write in the home folder. See [Claude CLI turns and stdio MCP servers](/docs/security/overview#claude-cli-turns-and-stdio-mcp-servers) for what changes.

### Server tabs

- **Overview**: status, connection details and authentication. Select **Test connection** to check the saved configuration and discover the server's tools. A banner tells you when the server is disabled, the last test failed or OAuth authorization expired, with **Reauthorize** for the last case.
- **Tools**: every discovered tool and who may call it. Without a grant, a tool is **Denied**. For each tool, **Allow** or **Deny** it per grantee, or **Allow agent** to grant one agent just that tool. **Safe context** approves a read-only tool that agents may run before they plan their work, for example to load rules or playbooks; changing the server's endpoint, command, environment or headers clears these approvals. Run a connection test first if no tools are listed.
- **Access**: grant agents **Use**, and people **Use**, **Edit** or **Manage**. A person's **Edit** (display name and timeout) and **Manage** (also on/off and delete) apply when they change the server through the runtime with their own API key, for example `dewee mcp update`. Each grant shows which tools it allows. **Grant to a team** grants every agent currently in the team; agents added later need their own grant. Grants made per channel or group elsewhere are listed under **Channel and group grants** so you can revoke them. See [Access grants](/docs/security/access-grants).
- **Credentials**: the workspace API key, headers and environment variables, or for OAuth servers the authorization state with **Authorize**, **Reauthorize** and **Disconnect**. Every agent uses these workspace credentials; per-agent credentials are not available. stdio servers use environment credentials, not OAuth.
- **Configuration**: edit the **Profile** and **Connection**, turn the server off, or **Delete server** under **Danger zone**. Deleting removes the server and every grant.
- **Activities**: changes to the server's configuration, access and credentials.

Revoke a grant from the **Access** tab. Turning a server off keeps it configured but unavailable to agents.

### Where the tool list comes from

From Gateway v3.68.0, behind the `mcp_reported_tools` feature flag (off by default; see [feature flags](/docs/runtime/environment-variables#mcp-servers)).

With the flag on, the **Tools** tab and the gateway dashboard's tools dialog no longer connect to the server each time they open. They show the tools the gateway last saw, and when: from the runtime's live shared connection when there is one (source `runtime`), otherwise from the server's last successful connection test (source `last_test`). **Test connection** and **List from server** still connect to the server.

- A server that has never been tested, or was changed since its last successful test, has no list yet (`not_tested`). Any change to the server, including new OAuth credentials, clears the recorded list. To record a new one, run **Test connection** on the saved server, or `dewee mcp test <server>` (`dewee mcp oauth test <server>` for an OAuth server).
- A server that uses each person's own credentials has no single list and is never recorded (`user_credentials`).
- Descriptions are the server's own text, cut at 1,024 characters, with credentials removed and links replaced by `[link]`. At most 500 tools are kept, and the list never includes the server's URL, headers or credentials.

The same list is read by `dewee mcp tools <server>` (see the [CLI reference](/docs/runtime/cli#dewee-mcp)) and by the Workspace MCP tool `mcp_server_tools`, which is not listed while the flag is off and answers `FEATURE_DISABLED` if the flag was turned off after the gateway started. With the flag off, everything lists the tools live, as before.

### Confirm a server-wide sign-in

From Gateway v3.68.0, behind the `mcp_shared_oauth_confirm` feature flag (off by default).

A server-wide OAuth sign-in started from the dashboard, the CLI or the API finishes in the browser, and the gateway cannot tell who is holding that browser. With the flag on, the sign-in is held instead of stored, so a forwarded authorization link can no longer connect someone else's account for the whole workspace:

- Only a credential that proves who you are can start the sign-in: your own personal API key, or your Dewee app session. A start with the shared gateway token or another credential that only claims a user is refused with `oauth_confirm_identity_required`. A starter who is not a workspace owner or admin is refused with `oauth_confirm_role_required`.
- After the provider's sign-in, the page says which account signed in and that nothing is connected yet. The server keeps its current credential and status, and shows the waiting sign-in next to it: the account, the scopes, who started it and when it expires. The account is marked unverified unless the provider verified the email address.
- Only the person who started it, while still an owner or admin, can confirm it: **Confirm sign-in** in the OAuth panel, or `dewee mcp oauth confirm <server>` (human only: an agent is refused with `PERMISSION_DENIED`). **Discard sign-in** or `dewee mcp oauth cancel <server>` throws it away; the CLI asks first, and needs `--force` without a terminal.
- A waiting sign-in is discarded after 10 minutes, on cancel, when a new sign-in starts, on disconnect, when the server's endpoint changes, or when confirming fails. Its tokens are then revoked at the provider when the provider supports it.

Personal sign-ins and sign-ins renewed from chat are not affected. With this flag or `mcp_shared_oauth_handoff` on, starting a new server-wide sign-in also cancels the older one: finishing the older link answers `oauth_flow_superseded`.

### Approve external MCP actions

From Gateway v3.66.0, the `mcp_tool_oversight` (`DEWEE_MCP_TOOL_OVERSIGHT_ENABLED=1`) feature switch applies an agent’s **Human Oversight** rules to external MCP tools. It is off by default. Review existing broad rules before enabling it. If an action requires approval, review the exact action in the approval inbox before the agent proceeds. A changed action requires its own review. After an interrupted action with an unknown outcome, check the external service before attempting it again.

### Let agents upload files to a publishing tool

Some publishing tools work with a temporary upload link. With uploads turned on for a server, the Gateway keeps that link, and your agent sends a workspace file to it without ever seeing the link. This is off for each server until an admin turns it on:

```bash
dewee mcp update <server> --file-uploads --upload-host <storage-host>
```

`<storage-host>` is the storage address the publisher uploads to. Add only a host that belongs to that publisher alone, such as its own bucket name. Repeat `--upload-host` to add more. Then ask your agent to publish the file. It needs a Gateway release that includes this feature.

## Connect MCP servers from chat

From Gateway v3.66.0, a person can ask an agent in a conversation to connect a remote MCP server. Nothing is installed until an authorized approver approves the exact request, and keys are never typed into the chat. Every part of this is off by default; an owner or admin turns on what the workspace needs, as described in [Set it up](#set-it-up).

### Ask an agent to connect a server

1. In a direct chat with the agent, for example on Telegram, Discord or the Dewee app, send the server's endpoint URL and ask the agent to connect it. Leave keys out of the URL: a URL that carries a user name, a password or a secret-looking query value is refused. Chat channels can request remote servers only; a server that runs a local command (stdio) can be requested only from the Dewee app.
2. The agent first checks whether you can already use a server with that endpoint. If you can, it tells you so instead of asking again (see [When you already have the server](#when-you-already-have-the-server)). Otherwise it opens one install request and tells you it is waiting for approval. Asking again for the same server joins the open request.
3. A workspace owner or admin reviews the endpoint, the scope and the agent in the approval inbox. If they ask for more information, the agent passes the question on: answer it in the approval inbox, or ask again with the details included.
4. After approval, dewee installs the server, grants it to the agent and tests the endpoint, including whether it needs a credential. The agent then continues in the same conversation with the result.
5. If the server needs your own key or sign-in, the agent sends you a card. Open it to enter the key on a secure page, or to sign in with the provider when the server supports OAuth. When you finish, the agent picks up your original task with the server's tools.

A connection is private by default: it is yours, with your own credentials. Ask for a shared connection only when the whole workspace should use it. A shared server that needs a workspace-wide key or sign-in is finished by an owner or admin on the server's page, never in chat.

If you don't name the server, the request is named after the endpoint's host plus a short code, and the approver sees that final name. If the name is already taken, the agent asks you for another one. When you ask a second agent for a private server you already connected from chat and have not changed since, the request still goes to approval, and the approver sees that it reuses your server. Once approved, your server and the key you stored for it are granted to that agent; no copy is created.

| The agent reports | What to do |
|---|---|
| Connected and ready | Carry on; the agent uses the server's tools. |
| It needs your key or sign-in | Open the card and finish the step. |
| The endpoint did not answer as an MCP server | Check the URL, and ask an owner or admin to test the server. |
| Installed, but not granted to the agent | An owner or admin grants it on the server's page. Nothing is granted automatically. |
| Waiting for an admin to finish a shared key or sign-in | An owner or admin completes it on the server's page. |
| The name is taken | Ask again with a different name. |
| You need to link your account | Link your chat account to your workspace user, then ask from your direct chat. |
| Nobody can approve, or the feature is off | Ask an owner or admin to check the [readiness view](#check-an-agents-readiness). Nothing was requested. |

### When you already have the server

When you ask for a server you can already use, the agent says so and reports whether its tools work right now: ready, it needs your key, it needs a sign-in, the connection failed, or not known yet. In each case the agent does not request the server again.

"Not known yet" usually means the agent is in a run it resumed by itself, for example right after an approval, and such a run carries none of your credentials. Send a new message yourself and ask for what you need: a turn you start offers the tools your own key or sign-in unlocks.

When a connection failed, an agent with **Explain and reconnect servers** turned on can tell you why and reconnect it (see [Let an agent repair its MCP connections](#let-an-agent-repair-its-mcp-connections)). Otherwise, ask an owner or admin to test the server on its page.

### Groups, the master workspace and other limits

- **Group chats.** A member whose chat account is linked to a workspace user can request a shared server in a group. A private request in a group is refused, and the agent asks you to make it in your direct chat. The agent never asks for a key or a sign-in in a group: it reports whether you, the sender, have connected your own credential and sends you to your direct chat with the agent to do it. For a sender who is not linked, the state is unknown.
- **Master workspace.** On the stable release, the platform's master workspace does not offer personal keys or sign-in, and the readiness view says so. In beta from Gateway v3.68.0-beta.5, a verified member of the master workspace (member role or higher; viewers are refused) can connect their own key or sign-in for a private or per-user server there. It runs as an ordinary workspace member, never with platform-operator scope, and only an MCP credential can be requested. Master workspace membership therefore decides who can keep a personal MCP credential there: review it after upgrading, and remove members or set them to viewer if they should not connect personal accounts.
- **Who never gets the tool.** Website chat visitors and subagents are never offered the install request. Scheduled jobs, heartbeats and other runs the gateway starts by itself cannot open one, because nobody asked in that run.

### Set it up

Owners and admins turn on each piece separately:

| Step | Where | Notes |
|---|---|---|
| Turn on **MCP Install Request** | **Built-in tools** | Lets agents open install requests. It is independent of the Human Interaction tool, so it does not turn on consultations, other approvals or takeovers. An agent's tool settings can still block it. Turning it off is the rollback; open requests stay decidable in the approval inbox. |
| Approvers | Workspace membership | Install requests are decided by the workspace's owners and admins, not by Human Oversight managers. Without one, the agent says nobody can approve and requests nothing. The gateway setting [`DEWEE_MCP_INSTALL_MANAGE_GRANT_ENABLED`](/docs/runtime/environment-variables) also lets members with `integrations.manage` decide requests for remote servers, but not for servers that run a local command. Such a server is then installed but not granted until an owner or admin grants it. An owner or admin can decide their own request; a member deciding under `integrations.manage` never can. |
| **Credential requests** | The agent's **Credential requests** section | Lets the agent use the Credential Request tool, which must also be on in **Built-in tools**. Both personal switches below need it. |
| **Ask people for their own key** (`mcp_user_credential_requests`) | **Connect MCP servers from chat** | After a personal server is connected, the agent can ask the person for their own key through a secure form. |
| **Ask people to sign in** (`mcp_user_oauth_requests`) | **Connect MCP servers from chat** | The agent can send the person a secure link to sign in to their own account. Needs **Ask people for their own key**. |
| **Explain and reconnect servers** (`mcp_connection_tools`) | **Connect MCP servers from chat** | Gives the agent the `mcp_connections` tool, which must also be on in **Built-in tools** as MCP Connections. |

**Credential requests** and **Connect MCP servers from chat** are on the agent's **Overview** in the Runtime Gateway Dashboard. In the console they are on the agent's **Permissions** tab, in beta from Gateway v3.68.0-beta.4. Only a workspace owner or admin acting as themselves can change them; see [Settings only a person can change](/docs/console/agents#settings-only-a-person-can-change). From the CLI:

```bash
dewee agent credential-policy request-credentials <agent> on
dewee agent credential-policy mcp-chat-flag <agent> mcp_user_credential_requests on
dewee agent credential-policy mcp-chat-flag <agent> mcp_user_oauth_requests on
dewee agent credential-policy mcp-chat-flag <agent> mcp_connection_tools on
```

These commands are the only way to set the switches from the CLI: a generic `dewee agent update --other-config-file`, an agent create or import, or a version restore keeps the stored values. Turning a switch off applies to running conversations at once and cancels the agent's open cards that it no longer allows.

If the agent has a credential request policy (`dewee agent credential-policy get <agent>`), every key or sign-in card is held to it. A policy that names specific MCP servers refuses a server connected from chat until an owner or admin adds it with `dewee agent credential-policy set`.

### Check an agent's readiness

The **Connect MCP servers from chat** section shows a **Readiness** checklist: each capability is **Ready** or **Not available yet**, with the reasons that block it. The same read-only view is available to workspace owners and admins with `dewee agent credential-policy mcp-chat-readiness <agent>` (add `-o json` for scripts) and through the Workspace MCP tool `agents_mcp_chat_readiness`. It changes nothing.

| Capability | Dashboard label | Blocked by |
|---|---|---|
| `install_request` | Ask to connect a new MCP server | `mcp_install_disabled`, `mcp_install_denied_by_tool_policy`, `no_approver` |
| `personal_key` | Ask people for their own key | `request_credentials_disabled`, `request_credentials_denied_by_tool_policy`, `credential_requests_off`, `mcp_user_credential_requests_off`, `agent_inactive`, a `credential_request_policy_*` code, and on the stable release `master_workspace_personal_credentials_unavailable` |
| `personal_sign_in` | Ask people to sign in to their own account | The `personal_key` reasons and `mcp_user_oauth_requests_off` |
| `connection_diagnostics` | Explain and reconnect a server that stopped working | `mcp_connection_tools_off`, `mcp_connections_disabled`, `mcp_connections_denied_by_tool_policy` |

`unmet_dependencies` lists a switch that is on while a switch it needs is off; it has no effect until the other one is on. The view reads tool settings for the agent's own provider. A group chat's tool allow list or a cluster profile can still narrow a single run further, and every switch is checked again whenever the agent acts.

### Let an agent repair its MCP connections

From Gateway v3.66.0, a granted MCP server whose tools fail to load is named in the agent's prompt with the reason, such as an expired sign-in. Turn on the agent's **Explain and reconnect servers** switch (`mcp_connection_tools`, off by default; see [Set it up](#set-it-up)) to give the agent the `mcp_connections` tool:

- `status` lists each granted server with its state, the reason and the next step. A per-user server shows your own state, such as whether you have stored a key; in a group it shows the sending member's state, with the step to connect in a direct chat.
- `check` tests one server again and reconnects it, so its tools return on the next message.
- For an expired shared sign-in, the agent sends you the server's page, where only a workspace owner or admin can renew it, or asks an owner or admin to renew it from chat when that is turned on (see [Renew a shared sign-in from chat](#renew-a-shared-sign-in-from-chat)). A per-user sign-in goes through `request_credentials`.

The agent never receives a token or an authorization URL.

### Renew a shared sign-in from chat

From Gateway v3.68.0, behind the `mcp_shared_oauth_handoff` feature flag (off by default).

With the flag on, an agent with **Credential requests** turned on can ask a workspace owner or admin to renew a shared MCP server's expired sign-in, instead of only pointing to the server's page:

- The agent sends the card only to a person who is an owner or admin at that moment and whose chat account is linked to their Dewee account. It never sends one for a per-user server, or for a server it cannot reach. In a group, the card goes to that person's direct chat.
- The sign-in completes only in that person's own signed-in Dewee session. Someone else who opens a forwarded link is refused, and nothing is stored.
- The owner or admin role, the card, the agent's switches and the flag are checked again when the sign-in starts, before it is stored, and after the server lists its tools with the new sign-in.
- When it succeeds, the conversation resumes with the server's tools.

Turning the flag off refuses open cards at their next check; credentials already stored stay as they are.

### Find a connected server's tools

When an agent has more than 40 shared MCP tools (per-user servers' tools do not count), the first 40 stay available directly and the agent finds the rest with `mcp_tool_search`. A search matches what the tool does, its exact name with or without the server's prefix, and the server's name in any spelling (`AnyMD`, `anymd` and `any-md` all match). It covers the tools granted to the agent and to you, including your own personal servers' tools in that run. A tool that is not granted is never listed or counted, so "not installed" and "not granted to you" look the same.

Each answer lists up to 5 tools, or 10 when it lists one server; an agent can ask for up to 50. The answer also gives the `total` that matched and whether it was `truncated`. To see every tool of one server, ask the agent to list that server: a long list comes in pages, and each page gives the `next_offset` for the next one, so a server with 120 tools takes three pages of 50. If a result was cut off, narrow the request or ask for the next page rather than repeating the same search.

A search that finds nothing says why: the named server is granted but failed to load (with the reason), the server is connected but has no matching tool, or nothing matched at all. In the last case the agent lists the servers it can use. If it has **MCP Install Request**, it can offer to connect a new server; if not, it says an owner or admin can turn that tool on or add the server.

## Hooks

A hook runs your own handler when an agent event happens, to allow, block or add context to what comes next.

With `integrations.manage` you can see every hook, its executions and dry-run it; its **Activities** tab also needs permission to read workspace events. Creating, editing, switching on or off and deleting a hook also needs the workspace owner or the Admin role. [Access grants](/docs/security/access-grants) on a hook decide which agents it runs for and who may change it or hand it on with their own API key; they never let anyone change it from the console.

::shot{id="hooks"}

| Event | Blocks the operation? |
|---|---|
| `user_prompt_submit`, `pre_tool_use`, `subagent_start` | Yes: an error or block decision stops it |
| `session_start`, `post_tool_use`, `stop`, `subagent_stop` | No: the hook runs asynchronously |

The list shows each hook's handler, scope, whether it blocks, when it was updated and whether it is on. Filter by **Event**, **Scope** and **Status**.

To add one:

1. Select **New hook**, name it and pick the **Event**.
2. Choose a **Handler**: **Prompt** (a prompt template run on a model; needs a **Tool matcher** or a **Condition**), **HTTP** (an http or https endpoint URL with headers) or **Script** (sandboxed JavaScript, up to 32 KiB).
3. Set the **Scope** to the whole workspace or to selected agents, and set the **Priority**; lower numbers run first.
4. Set the **Timeout**, from 0 to 10,000 ms, and **On timeout**: **Block** or **Allow**.
5. Select **Create hook**.

Select a hook to open its panel, with these tabs:

- **Configuration**: the event, handler, scope, matcher, condition, timeout, last run and last error. Secret values are redacted.
- **Access**: on a hook that runs for selected agents, the agents it runs for (**Runs for**) and the people holding **Edit** or **Manage** on it. Workspace-wide hooks show a notice instead, because only workspace admins can change them.
- **Executions**: past runs with their decision and latency.
- **Dry run**: paste a sample event and select **Run dry test** to see the result without affecting any agent.
- **Activities**: configuration changes to the hook.

Built-in, instance-wide and command hooks set up by the runtime operator are read-only and have no **Dry run** tab. Deleting a hook stops it from running immediately.

> [!WARNING]
> A blocking hook that fails or times out with **On timeout** set to **Block** stops the agent's operation. Test with a dry run before you enable it.

## Runtime packages

**Runtime Packages** has four tabs:

- **Installed**: the packages in the workspace's runtime profile, with **Request a package**. A notice appears when the runtime is out of sync with its profile.
- **Marketplace**: no package catalog is published for workspaces yet, so this tab points you to requesting a package by name.
- **Policy**: the package policy for your deployment mode. On Shared SaaS, packages are curated by the operator for all workspaces. On Dedicated and On-Premises, the runtime is isolated, so the operator can install packages into it directly while the licence is active. In every mode you ask for a new package with **Request a package**: give its type, name, an optional version and why you need it, then select **Request install**. An operator reviews it, and your requests and their progress are listed on the page.
- **CLI**: **CLI credentials** pairs a developer terminal with the workspace runtime. Run the pairing command it shows, then approve the request through **Open pairing inbox**.

Select an installed package to open its page, with the tabs **Overview**, **Access**, **Allowed commands**, **Credentials & env**, **Versions** and **Activities**. On **Access**, a workspace admin uses the **Restricted access** switch to move the package between **Open**, where every agent can use it, and **Restricted**, where only agents granted **Use** can run its commands; code that imports the package as a library is not blocked. GitHub release packages show a notice instead, because their access is set in the runtime. **Allowed commands** and **Credentials & env** show that the runtime does not report this information to the app yet.

For an agent with restricted package access, an oversized or overly complex command can be refused when the runtime cannot check it safely. Split it into smaller, explicit commands; see [Tools and permissions](/docs/concepts/tools-and-permissions) for the execution rules. A refusal does not cause the command to run by another route.

For host-wide packages, the platform operator can inspect `dewee packages list`, install a reviewed source with `dewee packages install <source:name>`, verify it with `dewee packages verify <source:name>`, and inspect `dewee packages logs <install-run-id>`. Supported source prefixes include `github:`, `apk:`, `pip:` and `npm:`, subject to the runtime and edition. `dewee packages remove <source:name>` affects the shared installation. In customer workspaces, submit a **Request a package** with the type, version and reason. The same master-tenant boundary applies to shared skill dependencies.

## Voice (TTS & STT)

**Voice (TTS & STT)** sets how agents speak and listen on voice channels, in two tabs. On **Text-to-speech**, choose the active provider (OpenAI, ElevenLabs, Edge, MiniMax or Gemini), **Auto-speak** (**Off**, **When the user sent voice** or **Always**), **Max characters** and **Timeout**, and set each provider's key, voice and model. **Test voice** checks the connection and generates a preview with the saved settings. Select **Save** to apply changes on both tabs.

### Transcribe a voice note with TinyASR

On gateway builds that include **TinyASR** (beta), a workspace without a configured speech provider or key can transcribe short voice notes on the Dewee server. Existing workspace settings still apply. Each recording can be up to **2 minutes and 25 MiB**. Use one language per recording, either Vietnamese or English.

A workspace admin can choose how Dewee handles recordings on the **Speech-to-text** tab.

1. Select **Built-in · TinyASR** under **Provider**. No API key is required.
2. Under **Spoken language**, choose **Detect Vietnamese or English** or select the language you speak. If short clips come back in the wrong language, set it explicitly.
3. Set **Fallback** to **None** to keep speech recognition on the server. Choosing an external fallback allows Dewee to send it the recording if the built-in engine fails.
4. Select **Save** and send a short voice note on a [connected channel](/docs/integrations/channels). On WhatsApp, an admin must first enable voice transcription separately.

You can also attach a recording in chat and ask “Transcribe this audio.” The agent uses `read_audio` in transcription mode. Asking it to identify sounds or describe music uses a separate audio analysis provider. The speech setting only controls transcription.

If TinyASR is unavailable, choose a configured provider such as Soniox or ElevenLabs. For recordings with speakers to label or frequent language switches, choose Soniox and enable the appropriate options. Dewee stores API keys encrypted and only lets you replace them.

To apply the same built-in settings from the CLI and check the result, run these commands in your workspace.

```sh
dewee stt config set --provider tinyasr --tinyasr-language auto --fallback ''
dewee stt config get
```

### Dictate a draft in your browser

In supported browsers, choose **Dictate on this device** (beta) in chat. Pick Vietnamese or English, select **Start dictation** and allow microphone access. The first use downloads about 38 MB from GitHub. Speak for up to two minutes and review the text before sending.

Dictation keeps the recording on your device and inserts text in the draft. **Record voice message** attaches audio instead. The workspace's speech-to-text provider applies to server transcription.

## Related

- [Tools and permissions](/docs/concepts/tools-and-permissions)
- [Hooks](/docs/concepts/hooks)
- [Webhooks and MCP](/docs/api/webhooks-and-mcp)
- [Agents](/docs/console/agents)
- [Support and billing](/docs/console/support-and-billing)
