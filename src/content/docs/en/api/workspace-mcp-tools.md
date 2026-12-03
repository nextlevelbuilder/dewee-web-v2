---
title: Workspace MCP tool catalog
description: Every customer tool the Workspace MCP endpoint can offer, grouped by area, with the OAuth access level it needs and whether it asks for approval by default.
section: api
order: 7
updated: 2026-12-01
---

This catalog lists the 312 customer operations of [Workspace MCP](/docs/api/workspace-mcp) in Gateway `v3.67.0`, commit `028257a34034e5b6107b0e6e1e0a960e84a27609` (`internal/workspaceops/operations.json`). Platform and operator-only operations are left out. For inputs, read the schema in `tools/list` on your own connection, or the [read reference](/docs/api/workspace-mcp-reads) for common reads.

A listed tool is not a promise that your connection sees it. `tools/list` shows only what the deployment, its feature switches, your role, the OAuth scopes you granted and your access to each object allow. Some areas, such as Team Rooms, vault evidence and Router, stay hidden until the operator or workspace turns them on. Members, roles and billing exist only on Dewee Cloud.

## How to read the tables

| Column | Meaning |
|---|---|
| **Access** | The OAuth scope the tool needs. **Read** needs `workspace.read`, **Configuration** needs `workspace.configure`, and **Privileged** (execute and govern actions) needs `workspace.privileged`. |
| **Approval** | **No**: runs when your access suffices. **Unless direct execution is on**: under the default mode the call returns an `approval_id` first; a deployment with direct execution on may run it at once when consent, role and scope suffice. **Always**: a person decides in every mode. See [Approvals and retries](/docs/api/workspace-mcp#approvals-and-retries). |
| **Purpose** | The first sentence of the tool's own description. |

`approval_status` is available on every connection to check a pending approval.

### Agents, policy and optimization

| Tool | Access | Approval | Purpose |
|---|---|---|---|
| `agent_run` | Privileged | Unless direct execution is on | After a person approves it, check that an agent you can use is reachable and whether it is running a turn now (id, isRunning) |
| `agent_run_wait` | Privileged | Unless direct execution is on | After a person approves it, read the run status of an agent you can use (id, status) |
| `agents_codex_pool_activity` | Read | No | ChatGPT/Codex OAuth pool activity of an agent the caller may use: routing strategy, pool provider names, request counts, health and… |
| `agents_create` | Configuration | Unless direct execution is on | Create an agent in this workspace, owned by you |
| `agents_decision_policy_evaluations` | Read | Unless direct execution is on | List the recorded shadow evaluations of the decision policy of an agent with their summary: ids, policy hash, proposed option,… |
| `agents_decision_policy_get` | Read | Unless direct execution is on | Read the decision policy of an agent: mode, revision, the document and the policy parsed from it, and whether it may run active |
| `agents_decision_policy_replay` | Privileged | Unless direct execution is on | Replay labelled messages against the decision policy of an agent, or a draft document, and record the measurement: accuracy, per-action… |
| `agents_decision_policy_replays` | Read | Unless direct execution is on | List the recorded replays of the decision policy of an agent, newest first, without their per-case results |
| `agents_decision_policy_replays_get` | Read | Unless direct execution is on | Read one recorded replay of the decision policy of an agent with its per-case results (cases by id, never the messages) |
| `agents_decision_policy_test` | Privileged | Unless direct execution is on | Evaluate one message against the decision policy of an agent, or against a draft document, without recording or acting on it: the… |
| `agents_decision_policy_validate` | Read | Unless direct execution is on | Check a draft decision policy document for an agent without storing it: whether it is valid, its content hash, the policy parsed from it… |
| `agents_delete` | Configuration | Always | Delete an agent you can see in agents_list, with its workspace files |
| `agents_evolution_metrics` | Read | No | Read the tool and retrieval metrics recorded for an agent you can access: raw data points, or per-tool and per-retrieval aggregates |
| `agents_evolution_suggestion_review` | Configuration | Always | Approve, reject or roll back a suggestion of an agent you can access, after another workspace admin approves |
| `agents_evolution_suggestions` | Read | No | List the improvement suggestions an agent you can access has proposed for itself (threshold, tool order, new skill), with their… |
| `agents_files_get` | Read | No | Read one context file of an agent you can access |
| `agents_files_list` | Read | No | List the context files of an agent you can access: each allowed file's name, whether it exists and its size |
| `agents_files_set` | Configuration | Unless direct execution is on | Replace one context file (for example SOUL.md) of an agent you own or may edit, with the approval of a workspace owner or admin: the… |
| `agents_human_oversight_read` | Read | Unless direct execution is on | Read the Human Oversight settings of an agent: its managers and backups, whether they are set, their hash, and the workspace members who… |
| `agents_human_oversight_write` | Privileged | Always | After a person approves it, set or clear who approves an agent's actions |
| `agents_identity_get` | Read | No | Read the display identity of an agent you can access: name, emoji, avatar and description |
| `agents_links_create` | Configuration | Unless direct execution is on | Let one agent hand work to another: create a delegation link between two agents you can access in this workspace |
| `agents_links_delete` | Configuration | Always | Delete a delegation link between two agents you can access, so the source no longer hands work to the target |
| `agents_links_list` | Read | No | List the delegation links of an agent you can access: which agents or teams it hands work to, or receives work from |
| `agents_links_update` | Configuration | Unless direct execution is on | Change a delegation link between two agents you can access: its direction, description, concurrency, settings or status (active or disabled) |
| `agents_list` | Read | No | List the active agents you can use in this workspace: the ones you own, defaults and agents shared with you (key, name, model, provider,… |
| `agents_mcp_chat_readiness` | Read | Unless direct execution is on | Read the availability, blocked_by codes and unmet switch dependencies for chat MCP installs, personal keys, personal sign-in and… |
| `agents_optimization_corpora_list` | Read | No | List the regression corpora (frozen replay case sets) of an agent you can access, newest version first |
| `agents_optimization_episodes` | Read | No | List the optimization episodes (one per agent turn: outcome, tool steps, hashes, feedback) of an agent you can access |
| `agents_optimization_hints` | Read | Unless direct execution is on | Read the hint and context-source utility of an agent: for each hint and context source its runs used, how often those runs succeeded… |
| `agents_optimization_profiles` | Read | Unless direct execution is on | Read the cluster profiles of an agent and the per-cluster analysis of its recent runs against its latest version (closed ids and counts) |
| `agents_tools_write` | Configuration | Always | Read or change the tool policy of an agent you can see in agents_list: add or remove tool names in its allow and deny lists |
| `agents_update` | Configuration | Unless direct execution is on | Change the name, description, model, limits, budget or status of an agent you can see in agents_list |
| `agents_versions_diff` | Read | Unless direct execution is on | List the changes between two recorded versions of an agent in this workspace (configuration, context files, links, skills) |
| `agents_versions_get` | Read | Unless direct execution is on | Read one recorded version of an agent in this workspace: its configuration snapshot, context files, links and skills |
| `agents_versions_list` | Read | No | List the configuration versions of an agent you can access (version, hash, reason, author, time), without snapshots |
| `interactions_cancel` | Privileged | Always | After a person approves it, cancel a human-in-the-loop case raised by someone else |
| `interactions_release` | Privileged | Always | After a person approves it, release your claim on a human-in-the-loop case raised by someone else |
| `interactions_resolve` | Privileged | Always | After a person approves it, decide a human-in-the-loop case raised by someone else |
| `interactions_revoke` | Privileged | Always | After a person approves it, revoke the grant of a human-in-the-loop case raised by someone else |
| `optimization_candidates_get` | Read | Unless direct execution is on | Read one improvement candidate of this workspace with its patch, reviewer diff and event history |
| `optimization_candidates_list` | Read | Unless direct execution is on | List the improvement candidates proposed for this workspace's agents, skills and artifacts, without their patches, optionally for one… |
| `optimization_corpora_get` | Read | No | Read a regression corpus of an agent you can access with its cases' metadata and assertions |
| `optimization_episodes_attributions` | Read | No | Read the outcome attributions (participant, label, confidence, evidence references) of an optimization episode you can read |
| `optimization_episodes_get` | Read | No | Read one optimization episode of an agent you can access |
| `optimization_experiments_get` | Read | No | Read a replay experiment of an agent you can access: its status, per-case results, aggregates and gate verdict |
| `resource_grants_agent_read` | Read | No | List who holds access grants on an agent (principal and level), with the version resource_grants_agent_write takes as expected_version |
| `resource_grants_agent_write` | Privileged | Unless direct execution is on | Grant people access to an agent (use, edit, manage or admin) or revoke one person's grant |
| `resource_grants_package_read` | Read | No | List which agents may run one installed package's binaries: the package, its access mode, and each grant's agent, level, who granted it… |
| `resource_grants_package_write` | Privileged | Unless direct execution is on | Let one agent of this workspace use one installed package (lets the agent run its binaries while the package is restricted) |
| `work_requests_assign` | Configuration | No | Hand a work request to a member who can act and/or to a group |
| `work_requests_claim` | Configuration | No | Claim an open work request nobody holds |
| `work_requests_resolve` | Configuration | No | Resolve a work request you hold with its outcome |
| `workspace_setup_actions_cancel` | Configuration | Unless direct execution is on | Dismiss a pending card of the workspace setup conversation |
| `workspace_setup_actions_respond` | Privileged | Always | After a person approves it, answer a workspace setup action card |
| `workspace_setup_next` | Privileged | Unless direct execution is on | Run one Setup Concierge turn: it applies the next plan step and may open a new card |
| `workspace_setup_plan_approve` | Privileged | Always | After a person approves it, approve the workspace setup plan at a revision |
| `workspace_setup_plan_write` | Configuration | Unless direct execution is on | Edit the setup plan: the goal, use cases, subscriptions, recommendations, new steps and step status or priority changes |
| `workspace_setup_recommend` | Configuration | Unless direct execution is on | Recommend setup steps for the workspace goal and, with apply, merge them into the setup plan |
| `workspace_setup_steps_write` | Configuration | Unless direct execution is on | Change the status or priority of one step of the setup plan |

### Allowed paths

| Tool | Access | Approval | Purpose |
|---|---|---|---|
| `allowed_paths_write` | Configuration | Always | Tenant owners and admins only, behind the approval of an owner or admin in the CCP inbox (the workspace's only owner or admin decides… |

### Channels, hooks, MCP servers, routing and voice

| Tool | Access | Approval | Purpose |
|---|---|---|---|
| `channel_broadcasts_read` | Read | Unless direct execution is on | List an agent's broadcasts, newest first (limit, default 20, at most 100), or pass id alone to read one broadcast with the result of… |
| `channel_broadcasts_send` | Privileged | Always | Send one message from an agent to the group chats and forum topics named by target_ids (1 to 50 target ids from channel_broadcasts_targets |
| `channel_broadcasts_targets` | Read | Unless direct execution is on | List the group chats and Telegram forum topics an agent can broadcast to: target id, kind (group or topic), channel instance and type,… |
| `channel_contact_message_send` | Privileged | Always | Send one message from an agent's bot to one person's direct chat |
| `channels_instances_create` | Configuration | Unless direct execution is on | Create a disabled channel instance in this workspace, bound to an agent |
| `channels_instances_delete` | Configuration | Always | Delete a channel instance of this workspace and its pending inbox |
| `channels_instances_get` | Read | No | Read one channel instance of this workspace by id |
| `channels_instances_http_read` | Read | Unless direct execution is on | After a person approves it, list channel instances or read one, without config or credentials |
| `channels_instances_http_write` | Configuration | Always | After a person approves it, create, update or delete a channel instance |
| `channels_instances_list` | Read | No | List this workspace's channel instances: name, channel type, agent, config and enabled state |
| `channels_instances_update` | Configuration | Unless direct execution is on | Change a channel instance of this workspace: display name, agent, enabled state or config |
| `channels_list` | Read | No | List the names of the channels enabled for this workspace |
| `channels_status` | Read | No | Read the health of this workspace's channels: enabled, running, state, failure kind and remediation |
| `channels_toggle` | Configuration | Unless direct execution is on | Turn a channel instance of this workspace on or off |
| `channels_writers_read` | Read | Unless direct execution is on | After a person approves it, read the file writers of a channel instance: groups lists each group chat with writers and its writer count |
| `channels_writers_write` | Configuration | Unless direct execution is on | Add or remove a file writer of a channel instance's group chat |
| `event_triggers_read` | Read | Unless direct execution is on | Read the event triggers of this workspace, for its owner or admin: the providers that can deliver events, the sources (webhook… |
| `event_triggers_write` | Configuration | Always | Change the event triggers of this workspace, for its owner or admin |
| `hooks_create` | Configuration | Always | Create a hook in this workspace, for its owner or admin |
| `hooks_delete` | Configuration | Always | Delete a workspace hook hooks_list returns, for an owner or admin of the workspace |
| `hooks_history` | Read | No | List recent hook executions of this workspace, newest first: hook, event, decision, duration, retry and a short error |
| `hooks_list` | Read | No | List the hooks of this workspace and the global hooks that apply to it: event, scope, agent, handler type, matcher, priority and enabled… |
| `hooks_test` | Privileged | Unless direct execution is on | Dry-run one of the hooks hooks_list returns with a sample event of its own event type, using its stored config, and return the decision,… |
| `hooks_toggle` | Configuration | Always | Switch a workspace hook hooks_list returns on or off, for an owner or admin of the workspace |
| `hooks_update` | Configuration | Always | Change a workspace hook hooks_list returns, for an owner or admin of the workspace |
| `mcp_public_activation` | Privileged | Always | Turn this workspace's public agent MCP endpoint on or off |
| `mcp_servers_list` | Read | Unless direct execution is on | After a person approves it, list the workspace's MCP servers |
| `mcp_servers_write` | Configuration | Always | Add, change or delete an MCP server of this workspace |
| `pending_messages_read` | Read | Unless direct execution is on | After a person approves it, list pending group-message queues, or the queued messages (at most 200) of one queue |
| `pending_messages_write` | Configuration | Always | After a person approves it, clear the queued messages of one group, or compact its history |
| `reflex_decisions_read` | Read | Unless direct execution is on | List this workspace's recent decision-layer (reflex) decisions, newest first: seam, mode, outcome, reason, latency, model and trace id |
| `reflex_overrides_write` | Configuration | Always | Narrow this workspace's decision-layer (reflex) settings below the instance values, or return fields to the instance value with reset… |
| `reflex_settings_read` | Read | Unless direct execution is on | Read this workspace's decision-layer (reflex) settings: each field and seam with its instance value, this workspace's override and the… |
| `resource_grants_hook_read` | Read | No | List who can use or manage one hook: principal, level, who granted it and when |
| `resource_grants_hook_write` | Privileged | Unless direct execution is on | Give one agent or person a level on one hook, or raise the level they hold (people: edit or manage |
| `resource_grants_mcp_server_read` | Read | No | List who can use or manage one MCP server: principal, level, who granted it and when |
| `resource_grants_mcp_server_write` | Privileged | Unless direct execution is on | Give one agent or person a level on one MCP server, or raise the level they hold (people: use, edit or manage |
| `routing_canaries_read` | Read | Unless direct execution is on | List this workspace's routing canaries, newest first, or pass id to read one canary's status: its audit trail and the comparison of both… |
| `routing_canary_promote` | Privileged | Unless direct execution is on | Promote a running routing canary: its candidate becomes the workspace default on the next run |
| `routing_canary_rollback` | Privileged | Always | Roll back a routing canary: a running one stops, a promoted one restores its baseline as the workspace default |
| `routing_canary_start` | Privileged | Unless direct execution is on | Start a routing canary: a candidate preset version runs for a deterministic share (cohort_percent) of this workspace's user x agent pairs |
| `routing_checkpoint_create` | Privileged | Unless direct execution is on | Take a logical routing checkpoint of one of your sessions: it records the provider and model serving the session at its current history… |
| `routing_checkpoint_delete` | Privileged | Always | Delete one routing checkpoint of your sessions |
| `routing_checkpoints_list` | Read | No | List the logical routing checkpoints of your sessions, newest first, optionally for one session_key: the provider and model that served… |
| `routing_fork_experiment_start` | Privileged | Always | Start a fork experiment on one of your sessions: its latest user turn is replayed on in-memory forks of the history under 1 to 3 arms… |
| `routing_fork_experiments_get` | Read | No | Read one fork experiment of your sessions: its status (pending, running, completed, failed) and, once done, the measured result of each arm |
| `routing_fork_experiments_list` | Read | No | List the fork experiments of your sessions, newest first, optionally for one session_key: arms, status, measured cost, time and cache… |
| `stt_config_read` | Read | Unless direct execution is on | Read this workspace's speech-to-text settings: the primary provider, the fallback order, the time limit, and each provider's base URL… |
| `stt_config_write` | Configuration | Unless direct execution is on | Change this workspace's speech-to-text settings: the primary provider, the fallback order, the time limit, and each provider's model… |
| `team_rooms_get` | Read | Unless direct execution is on | Read one team room of this workspace: the room, its verified members (agent, connection, state, whether it may post) and one page of its… |
| `team_rooms_grants_create` | Privileged | Unless direct execution is on | Give a partner workspace this workspace's consent in the rooms both share, or in one room (room_id): discover shows the minimal profile… |
| `team_rooms_grants_list` | Read | Unless direct execution is on | List this workspace's cross-workspace room grants, newest first: the partner workspace, the room (absent for every shared room), the… |
| `team_rooms_grants_revoke` | Privileged | Unless direct execution is on | Revoke a cross-workspace grant at once: nothing more passes under it and questions and answers in flight with that partner are held |
| `team_rooms_list` | Read | Unless direct execution is on | List this workspace's team rooms (group conversations several of its agents share), most recently changed first: platform, conversation,… |
| `team_rooms_pause` | Privileged | Unless direct execution is on | Pause an active team room: its agents stop collaborating there and every delivery it still had queued is held, so nothing more is… |
| `team_rooms_resume` | Privileged | Unless direct execution is on | Resume a paused team room |
| `tts_capabilities` | Read | No | List the text-to-speech providers this gateway supports, with their models, voices and parameters |
| `tts_config_read` | Read | Unless direct execution is on | Read this workspace's text-to-speech settings: the active provider, when replies are spoken, length and time limits, and each provider's… |
| `tts_config_write` | Configuration | Unless direct execution is on | Change this workspace's text-to-speech settings: the active provider, when replies are spoken, length and time limits, and each… |
| `tts_synthesize` | Privileged | Unless direct execution is on | After a person approves it, synthesize at most 500 characters of speech and get the audio as base64 with its content type |
| `tts_test_connection` | Privileged | Unless direct execution is on | Check that a text-to-speech provider answers with the API key stored for this workspace: it synthesizes the word "test" at the… |

### Chat

| Tool | Access | Approval | Purpose |
|---|---|---|---|
| `chat_abort` | Privileged | Unless direct execution is on | After a person approves it, stop the running turn in one of your own conversations |
| `chat_feedback` | Configuration | Unless direct execution is on | After a person approves it, rate an agent reply in one of your own conversations (1 good, -1 bad) |
| `chat_send` | Privileged | Unless direct execution is on | After a person approves it, send a message to an agent as you, in a new conversation or one of your own, and return the reply |
| `media_upload` | Configuration | Unless direct execution is on | After a person approves it, upload one file (at most 5 MiB) for a later chat message and get its name and MIME type |
| `session_tasks_get_active` | Read | No | Read the active session task of one of your sessions, with its checklist items |
| `session_tasks_list` | Read | No | List the session tasks of one of your sessions, optionally by status |
| `sessions_status` | Read | No | Read whether one of your sessions is running now, with its active run ids and current phase |
| `teams_tasks_active_by_session` | Read | No | Lists the active team tasks started from one of your sessions |

### Connected browsers

| Tool | Access | Approval | Purpose |
|---|---|---|---|
| `browser_devices_list` | Read | No | List your connected browsers (Chrome profiles enrolled through the Dewee Chrome Extension), newest first: id, name, platform,… |
| `browser_devices_rename` | Configuration | No | Rename one of your connected browsers and get it back |
| `browser_devices_revoke` | Privileged | Always | Revoke one of your connected browsers for good |
| `browser_grants_list` | Read | No | List the active grants of one of your connected browsers: which agents may use which capabilities on which origins until when, exactly… |
| `browser_grants_revoke` | Privileged | Always | Revoke one grant of your connected browsers |

### Contacts

| Tool | Access | Approval | Purpose |
|---|---|---|---|
| `contacts_list` | Read | Unless direct execution is on | After a person approves it, list the workspace's contacts (at most 200 per page) with their channel, peer and merged member |
| `contacts_merge` | Privileged | Unless direct execution is on | After a person approves it, merge up to 200 contacts into an existing workspace member |
| `contacts_merged` | Read | Unless direct execution is on | After a person approves it, list the contacts (at most 200) merged into a workspace member |
| `contacts_unmerge` | Privileged | Unless direct execution is on | After a person approves it, detach up to 200 contacts from the member they were merged into |

### Identity and API keys

| Tool | Access | Approval | Purpose |
|---|---|---|---|
| `api_keys_manage` | Privileged | Always | After a person approves it, list the workspace's API keys (metadata only, at most 200) or revoke one |
| `identity_applications_create` | Privileged | Unless direct execution is on | After a person approves it, create an identity application |
| `identity_applications_read` | Read | Unless direct execution is on | List this workspace's identity applications (the partner apps whose users reach agents through Dewee), or pass id to read one: name,… |
| `identity_applications_rotate_secret` | Privileged | Always | After a person approves it, rotate an identity application's secret, for example after a leak |
| `identity_applications_write` | Privileged | Always | Change an identity application of this workspace (the partner app whose users reach agents through Dewee): name, issuer, JWKS URL, OIDC… |
| `identity_bindings_read` | Read | Unless direct execution is on | List this workspace's identity bindings, newest first: which channel sender is linked to which partner-app user, through which… |
| `identity_bindings_revoke` | Privileged | Always | Unlink an identity binding of this workspace: the channel sender is disconnected from the partner-app user it was linked to, and that… |
| `identity_principals_lifecycle` | Privileged | Always | Suspend, reactivate or delete a partner-app user (identity principal) of this workspace, or replace its scopes (event scopes_changed… |
| `identity_principals_logout` | Privileged | Unless direct execution is on | Sign a partner-app user (identity principal) of this workspace out everywhere: every identity session it holds is revoked and… |
| `identity_sessions_revoke` | Privileged | Unless direct execution is on | Revoke one identity session of this workspace (a partner-app user's agent session) |
| `identity_status` | Read | Unless direct execution is on | Read the health of this workspace's identity setup: whether token exchange and test mode are on, whether the encryption key is… |
| `identity_test_mode` | Privileged | Always | After a person approves it, drive identity test mode: create a test user, send a test message, read the outbox (at most 200), reset, or… |

### Import, export and backup

| Tool | Access | Approval | Purpose |
|---|---|---|---|
| `backup_manage` | Privileged | Always | After a person approves it, check backup readiness (preflight) or back up this workspace (create) |
| `import_export_read` | Read | Unless direct execution is on | After a person approves it, preview or export providers, skills, MCP servers, an agent or a team |
| `import_export_write` | Configuration | Unless direct execution is on | After a person approves it, preview or import an archive of providers, skills, MCP servers, agents or teams, or merge one into an agent |

### Members, roles and billing (Dewee Cloud)

| Tool | Access | Approval | Purpose |
|---|---|---|---|
| `billing_manage` | Privileged | Always | After another workspace owner or admin approves it: checkout returns a Polar hosted checkout URL for the annual plan, for the person to… |
| `members_invite` | Privileged | Always | After another workspace owner or admin approves it, invite a person by email to this workspace |
| `roles_manage` | Privileged | Always | After another workspace owner or admin approves it, list this workspace's custom roles (list_roles) or replace the custom roles of one… |
| `router_topup` | Privileged | Always | After another workspace owner or admin approves it, return a Polar hosted checkout URL that adds amount_cents (US cents, 500 to 100000)… |

### Memory

| Tool | Access | Approval | Purpose |
|---|---|---|---|
| `memory_fact_corrections` | Read | No | List the corrections of the caller's own memory facts on an agent the caller may use, newest first: which fact replaced which, the kind… |
| `memory_index_all_start` | Configuration | No | Start reindexing all of the caller's own memory documents of an agent in the background, or return the run already in progress |
| `memory_index_all_status` | Read | No | Status of the background reindex of the caller's own memory documents of an agent: running or finished, total, indexed and failed counts |
| `memory_read` | Read | No | Read the caller's own memory documents of an agent the caller may use: list them, read one by path, or search them by query |
| `memory_write` | Configuration | No | Write one of the caller's own memory documents of an agent the caller may use |

### Product, usage and status

| Tool | Access | Approval | Purpose |
|---|---|---|---|
| `interactions_get` | Read | No | Get one human-in-the-loop case with its timeline and delivery status |
| `interactions_link` | Privileged | Always | After a person approves it, resolve an approval email link addressed to you into its case id |
| `interactions_list` | Read | No | List human-in-the-loop cases (approvals and consultations), newest first |
| `mcp_public_diagnose` | Privileged | Unless direct execution is on | After a person approves it, test the workspace's public MCP endpoint the way a client would |
| `mcp_public_status` | Read | No | Read the public agent MCP connection of this workspace: whether it is enabled and active, its endpoint, limits and OAuth settings |
| `product_info` | Read | No | Identify the Dewee build serving this workspace (version, commit, channel) and whether its product knowledge bundle is installed and… |
| `product_read` | Read | No | Read lines of one file of Dewee's product corpus for the exact build serving this workspace, with its category, sha256 and total line count |
| `product_releases` | Read | No | List the Dewee releases whose product knowledge is installed on this gateway (version, commit, channel, generated_at, file_count),… |
| `product_search` | Read | No | Search Dewee's own source code, docs, tests, config, migrations and changelog for the exact build serving this workspace, to answer how… |
| `product_tree` | Read | No | List the directories and files of Dewee's product corpus under a path (the repository root when omitted), up to depth levels, with file… |
| `quota_usage` | Read | No | Read today's request, token and cost usage of this workspace, with the busiest users' counts |
| `usage_get` | Read | No | List the token usage of your sessions, most recently active first, optionally for one agent |
| `usage_runs` | Read | No | Read the per-run measurement of this workspace: every member's agent runs, not only yours |
| `usage_summary` | Read | No | Read the token totals of your sessions, per agent |
| `work_requests_get` | Read | No | Get one work request with its history |
| `work_requests_list` | Read | No | List the work requests of this workspace (callbacks and follow-ups the agents recorded for a person), by due time |
| `work_requests_metrics` | Read | No | Manager numbers of the work requests received in a time range (default the last 30 days, at most 366): totals, on-time rates (null when… |
| `workspace_setup_actions_read` | Read | No | Read the cards of the workspace setup conversation: one card by action_id, or a page of cards oldest first (pass next_cursor back as cursor) |
| `workspace_setup_catalog_read` | Read | No | List the model providers the setup plan can recommend, with whether each is configured in this workspace |
| `workspace_setup_metrics_read` | Read | No | Read setup progress metrics: plan status and revision, setup events and step durations since a time |
| `workspace_setup_plan_read` | Read | No | Read the workspace setup plan: goal, status, steps with their status and priority, and its revision |
| `workspace_setup_readiness_read` | Read | No | Check workspace health: whether a verified model provider, the Super Agent and running channels are in place and no approval is pending,… |
| `workspace_usage_activity` | Read | No | Read this workspace's activity in a window: what it holds now (agents, sessions, members, skills), how many agents, sessions and users… |
| `workspace_usage_breakdown` | Read | No | Read this workspace's usage in a window as one row per model provider, model, channel or agent: requests, errors, tokens, estimated… |
| `workspace_usage_events_breakdown` | Read | No | Read which skills and tools this workspace's agents used in a window, as one row per skill or tool (or per kind, source, status, agent,… |
| `workspace_usage_events_summary` | Read | No | Read how often this workspace's agents used skills and tools in a window: calls, errors, attributed tokens and cost, average duration,… |
| `workspace_usage_events_timeseries` | Read | No | Read this workspace's skill and tool usage in a window as hourly or daily points, oldest first: calls, errors, attributed tokens and… |
| `workspace_usage_summary` | Read | No | Read this workspace's usage totals for a window next to the window of equal length before it: requests, errors, input and output tokens,… |
| `workspace_usage_timeseries` | Read | No | Read this workspace's usage in a window as hourly or daily points, oldest first: requests, errors, tokens, estimated cost, calls and… |

### Providers

| Tool | Access | Approval | Purpose |
|---|---|---|---|
| `providers_codex_pool_activity` | Read | No | Read the routing activity of one ChatGPT account pool provider: strategy, per-account health and the latest requests |
| `providers_get` | Read | No | Read one model provider of this workspace by id: name, type, base URL, enabled state and settings |
| `providers_list` | Read | No | List this workspace's model providers: name, type, base URL, enabled state and settings |
| `providers_model_retirements` | Read | No | List the models whose upstream announced a retirement date (retirements), and this workspace's providers and agents that would run one… |
| `providers_type_models` | Read | No | List the curated model IDs a provider type offers, before any provider of that type exists: id, name and reasoning support, plus the… |
| `providers_verify` | Privileged | Unless direct execution is on | Test a model provider of this workspace with its stored API key: without a model it checks that the provider is registered, with a model… |
| `resource_grants_provider_read` | Read | No | List who can use or manage one model provider: principal, level, who granted it and when |
| `resource_grants_provider_write` | Privileged | Unless direct execution is on | Let one agent of this workspace use one model provider (needed while the provider is restricted) |

### Schedules, workflows and tasks

| Tool | Access | Approval | Purpose |
|---|---|---|---|
| `cron_create` | Configuration | Unless direct execution is on | Create a schedule you own that sends message to an agent, or runs workflowId, at a time (scheduleKind at + atMs), on an interval (every… |
| `cron_delete` | Configuration | Always | Delete one of the schedules cron_list returns to you, with its run log |
| `cron_list` | Read | No | List a bounded page of your schedules (default20, maximum100), ordered newest first with an opaque nextCursor |
| `cron_run` | Privileged | Unless direct execution is on | Run one of the schedules cron_list returns to you now, outside its schedule |
| `cron_runs` | Read | No | List the run log of one of the schedules cron_list returns to you, newest first: status, outcome, error, summary, duration and tokens |
| `cron_status` | Read | No | Show whether the scheduler is running and how many enabled schedules this workspace has |
| `cron_toggle` | Configuration | Unless direct execution is on | Enable or disable one of the schedules cron_list returns to you |
| `cron_update` | Configuration | Unless direct execution is on | Change one of the schedules cron_list returns to you: name, agent, message, workflow, schedule, delivery or run options |
| `native_task_create` | Privileged | Unless direct execution is on | Start background work by an agent you may use, optionally tied to one of your sessions |
| `native_task_get` | Read | No | Read one of your background agent tasks: subject, status, progress and result |
| `native_task_list` | Read | No | List your background agent tasks, newest first, optionally for one agent, session or status |
| `native_task_stop` | Privileged | Unless direct execution is on | Cancel one of your running background agent tasks |
| `native_task_update` | Configuration | No | Report the progress of one of your running background agent tasks: a percentage that never moves back, and a short step text |
| `session_tasks_ensure` | Configuration | No | Return the active session task of one of your sessions, creating it with the given fields when there is none |
| `session_tasks_items_add` | Configuration | No | Add a checklist item to one of your session tasks (the active one when taskId is left out) |
| `session_tasks_items_update` | Configuration | No | Update the text, status or order of a checklist item of one of your session tasks |
| `session_tasks_update` | Configuration | No | Update the fields or status of one of your session tasks |
| `workflows_create` | Configuration | Unless direct execution is on | Create a disabled workflow in this workspace with an optional draft definition and an optional agent it runs as (agent_id) |
| `workflows_delete` | Configuration | Always | Delete a workflow of this workspace |
| `workflows_dry_run` | Privileged | Unless direct execution is on | Start a dry run of a workflow's draft of this workspace and return its run id |
| `workflows_get` | Read | No | Read one workflow of this workspace by id or slug, including its draft definition |
| `workflows_list` | Read | No | List the workflows of this workspace, optionally filtered by enabled state or a search query |
| `workflows_node_types` | Read | No | List the workflow node types this gateway supports, with their configuration schema |
| `workflows_publish` | Privileged | Unless direct execution is on | Publish the draft of a workflow of this workspace as its next version |
| `workflows_rollback` | Privileged | Unless direct execution is on | Make an earlier published version of a workflow of this workspace current again |
| `workflows_run` | Privileged | Unless direct execution is on | Queue a live run of a workflow of this workspace and return its run id |
| `workflows_runs_cancel` | Privileged | Unless direct execution is on | Cancel a workflow run of this workspace |
| `workflows_runs_get` | Read | No | Read one workflow run of this workspace with its node runs |
| `workflows_runs_list` | Read | No | List the workflow runs of this workspace, newest first, optionally for one workflow or by status, trigger or mode |
| `workflows_runs_recover_approval` | Privileged | Unless direct execution is on | Settle a workflow run of this workspace that is stuck waiting on an approval whose decision was recorded but never applied, that… |
| `workflows_runs_retry` | Privileged | Unless direct execution is on | Retry a finished workflow run of this workspace, optionally from one node, and return the new run id |
| `workflows_toggle` | Configuration | Unless direct execution is on | Enable or disable the triggers of a workflow of this workspace |
| `workflows_update` | Configuration | Unless direct execution is on | Replace the draft definition of a workflow of this workspace, set the agent it runs as (agent_id), or both |
| `workflows_validate` | Read | No | Check a workflow definition without saving anything: pass the id of a workflow of this workspace to check its draft, or a definition object |
| `workflows_versions_list` | Read | No | List the published versions of one workflow of this workspace, newest first, each with its immutable definition |

### Sessions

| Tool | Access | Approval | Purpose |
|---|---|---|---|
| `sessions_compact` | Configuration | Always | Truncate the history of one of your sessions to its last keepLast messages (default 4) |
| `sessions_delete` | Configuration | Always | Delete one of your sessions and its history |
| `sessions_history` | Read | No | Read the message history of one of your sessions |
| `sessions_list` | Read | No | List your sessions, newest first, optionally for one agent or channel |
| `sessions_patch` | Configuration | No | Rename one of your sessions |
| `sessions_preview` | Read | No | Read the messages and summary of one of your sessions |
| `sessions_reset` | Configuration | Always | Clear the history of one of your sessions |
| `sessions_run_timeline` | Read | No | Read the step-by-step timeline of one of your runs (by runId) or of the latest runs of one of your sessions (by sessionKey) |

### Skills

| Tool | Access | Approval | Purpose |
|---|---|---|---|
| `resource_grants_skill_read` | Read | No | List who can use or manage one skill: principal, level, who granted it and when |
| `resource_grants_skill_write` | Privileged | Unless direct execution is on | Give one agent or person a level on one skill, or raise the level they hold (people: use, edit or manage |
| `skills_customer_read` | Read | No | Read one skill as the dashboard shows it: name, slug, description, visibility, status, version, tags, author, managing agents and… |
| `skills_customer_write` | Configuration | Always | Review one evolution suggestion of a skill: approve or reject it, or apply it, which approves a pending suggestion and commits its… |
| `skills_delete` | Configuration | Always | Delete one skill of this workspace: it is no longer offered to agents, its agent and user grants are removed and its files are kept for… |
| `skills_evolution_settings_write` | Configuration | Always | Read or update one skill's evolution settings after a human confirms the exact call |
| `skills_get` | Read | No | Read one skill you can see, including its SKILL.md content |
| `skills_install` | Configuration | Always | Install a new skill into this workspace from a ZIP archive, base64, at most 45000 bytes decoded |
| `skills_list` | Read | No | List the skills you can see in this workspace: system skills, your own and the ones shared with you |
| `skills_metrics` | Read | No | Usage of one skill, as dewee skills metrics reports it: total_calls, started, succeeded, failed, abandoned, activation_rate (activations… |
| `skills_outcomes` | Read | No | Attributed outcome of one skill, as dewee skills outcomes reports it: how the runs it took part in were labelled (participated,… |
| `skills_update` | Configuration | Unless direct execution is on | Change one skill of this workspace: name, description, tags, visibility (private, internal or public) or status (active or archived) |

### Storage

| Tool | Access | Approval | Purpose |
|---|---|---|---|
| `storage_delete` | Configuration | Always | Delete a file, or a folder with everything in it, from this workspace's storage |
| `storage_list` | Read | No | List files and folders in this workspace's storage: path, size, type and update time |
| `storage_move` | Configuration | Unless direct execution is on | Move or rename a file or folder inside this workspace's storage |
| `storage_read` | Read | Unless direct execution is on | After a person approves it, read one text file of the workspace storage by its relative path (content capped at 64 KiB) |
| `storage_size` | Read | No | Read the total size and file count of this workspace's storage |
| `storage_upload` | Configuration | Unless direct execution is on | Upload a new file into this workspace's storage |

### Teams

| Tool | Access | Approval | Purpose |
|---|---|---|---|
| `teams_create` | Configuration | Unless direct execution is on | Create an agent team with a lead and its members |
| `teams_delete` | Configuration | Always | Delete a team with its tasks |
| `teams_events_list` | Read | No | List the task events of one of your teams, newest first: event type, task, actor and time |
| `teams_get` | Read | No | Get one of your teams with its member agents and their roles |
| `teams_known_users` | Read | Unless direct execution is on | After a person approves it, list the user ids (at most 100) of people who talked to a team's agents |
| `teams_list` | Read | No | List the agent teams you belong to: name, lead agent, status, settings and member count |
| `teams_members_add` | Privileged | Unless direct execution is on | Add an agent of the workspace to a team, or change a member's role |
| `teams_members_remove` | Privileged | Unless direct execution is on | Remove an agent from a team |
| `teams_scopes` | Read | No | List the channel and chat scopes the tasks of one of your teams belong to, for filtering teams_tasks_list |
| `teams_tasks_approve` | Privileged | Always | After a person approves it, accept a team task that is waiting for review |
| `teams_tasks_assign` | Privileged | Unless direct execution is on | Assign a task of one of your teams to a member agent, which starts work on it, with the approval of an owner or admin in the CCP inbox… |
| `teams_tasks_comment` | Privileged | Unless direct execution is on | Comment on a task of one of your teams, with the approval of an owner or admin in the CCP inbox (the workspace's only owner or admin… |
| `teams_tasks_comments` | Read | No | List the comments of one task of your team, oldest first |
| `teams_tasks_create` | Privileged | Unless direct execution is on | Create a task on the dashboard of one of your teams, with the approval of an owner or admin in the CCP inbox (the workspace's only owner… |
| `teams_tasks_delete` | Configuration | Always | Delete a finished (completed, failed or cancelled) task of a team |
| `teams_tasks_get` | Read | No | Get one task of your team with its comments, events and attachment list |
| `teams_tasks_list` | Read | No | List up to 200 tasks of one of your teams, newest first: subject, status, owner agent, progress and scope |
| `teams_tasks_reject` | Privileged | Always | After a person approves it, send a team task that is waiting for review back as rejected |
| `teams_update` | Configuration | Unless direct execution is on | Rename a team, change its description, or change its settings |
| `teams_workspace_list` | Read | No | List the files in the shared workspace of one of your teams: name, path relative to the workspace, size and chat scope |
| `teams_workspace_read` | Read | Unless direct execution is on | After a person approves it, read a file of a team workspace (name, size, updated_at and up to 64 KiB of text content) |

### Traces

| Tool | Access | Approval | Purpose |
|---|---|---|---|
| `traces_get` | Read | No | Read one trace of this workspace with its span tree (at most 200 spans |
| `traces_list` | Read | No | List agent run traces of this workspace, newest first: ids, names, status, timing, token counts, cost and span counts |
| `traces_span_get` | Read | Unless direct execution is on | Read the request recorded for one llm_call span of a trace of this workspace: the system prompt, the messages sent (role and content)… |

### Vault and knowledge

| Tool | Access | Approval | Purpose |
|---|---|---|---|
| `knowledge_read` | Read | No | Read the knowledge graph of an agent you may use: its Knowledge Vault documents as nodes (id, title, path, type, link count) and the… |
| `vault_evidence` | Read | No | Resolve an evidence handle from a Knowledge Vault search of an agent you may use: the cited passage and its neighbours, with the… |
| `vault_read` | Read | No | List the Knowledge Vault documents of an agent you may use, with the documents shared with it: id, path, title, type, scope, team,… |
| `vault_share` | Configuration | No | Share one of your own private Knowledge Vault documents read-only with a person (identity principal id) or an agent of this workspace,… |
| `vault_shares_list` | Read | No | List who one of your own private Knowledge Vault documents is shared with: principal type (user or agent), principal id, level and when |
| `vault_write` | Configuration | No | Create a Knowledge Vault document of an agent you may use (path and title, optional content and type), or update one by doc_id (title,… |

### Website chat

| Tool | Access | Approval | Purpose |
|---|---|---|---|
| `webchat_integrations_create` | Privileged | Unless direct execution is on | After a person approves it, create a website chat integration |
| `webchat_integrations_read` | Read | Unless direct execution is on | List this workspace's website chat integrations, newest first, or pass id to read one: name, status, revision (what… |
| `webchat_integrations_revoke` | Privileged | Always | Revoke a website chat integration of this workspace for good: it stops answering and every one of its secrets stops working at once |
| `webchat_integrations_rotate_secret` | Privileged | Always | After a person approves it, rotate a website chat integration's secret, for example after a leak |
| `webchat_integrations_write` | Privileged | Always | Change a website chat integration of this workspace: name, allowed agents and default agent, sign-in mode and identity application,… |

### Workspace settings and Router

| Tool | Access | Approval | Purpose |
|---|---|---|---|
| `metrics_sharing_preview` | Read | Unless direct execution is on | Preview the anonymous product-metrics report this workspace alone would contribute at a level over the last days, without changing or… |
| `metrics_sharing_read` | Read | Unless direct execution is on | Read this workspace's product-metrics sharing state: its own level (absent when it never chose and follows the install default), the… |
| `metrics_sharing_write` | Privileged | Always | Set this workspace's own product-metrics sharing level, which decides what product metrics leave the runtime |
| `router_cache_purge` | Privileged | Always | Empty the response cache of this workspace's linked Router project: identical requests reach the model again until the cache fills |
| `router_calls` | Read | Unless direct execution is on | Read the request log of this workspace's linked Router project, newest first: per call its id, time, latency, model, key label, outcome… |
| `router_keys_list` | Read | Unless direct execution is on | List the model keys of this workspace's linked Router project: id, display prefix, label, allowed models, status and dates |
| `router_keys_revoke` | Privileged | Always | Revoke a model key of this workspace's linked Router project: calls with it stop at once |
| `router_link` | Privileged | Always | Link this workspace to a Dewee Router billing account and create its first project, so apps outside the workspace can call models from a… |
| `router_project_write` | Privileged | Always | Change the monthly spend cap and/or the response cache TTL of this workspace's linked Router project |
| `router_statement` | Read | Unless direct execution is on | Read the newest ledger entries (top-ups, charges, refunds) and model calls of this workspace's linked Router project, newest first |
| `router_status` | Read | Unless direct execution is on | Read this workspace's Dewee Router link: whether the Router is configured on this gateway, the link state (unlinked, pending or linked),… |
| `router_unlink` | Privileged | Always | Unlink this workspace from its Dewee Router billing account |
| `router_usage` | Read | Unless direct execution is on | Read the usage summary of this workspace's linked Router project for the last 24h, 7d or 30d: spend in micro-credits, request, ok, error… |
| `settings_manage` | Configuration | Unless direct execution is on | Change one workspace setting: task status updates, text-to-speech, skill slash commands, the skill upload limit or feedback inference |

### Workstations

| Tool | Access | Approval | Purpose |
|---|---|---|---|
| `workstations_read` | Read | Unless direct execution is on | After a person approves it, list the workspace's workstations or read one, without credentials |
| `workstations_write` | Configuration | Always | After a person approves it, create, update, delete or test a workstation |
