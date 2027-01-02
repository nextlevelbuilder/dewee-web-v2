---
title: Channels, pairing and contacts
description: Connect messaging platforms to your agents, decide who may talk to them, approve new senders in the pairing inbox, and manage contacts and queued messages.
section: console
order: 9
screens: [channels, connectivity, contacts, pending-messages]
updated: 2027-01-02
---

Channels put your agents where your customers and colleagues already talk: Telegram, Zalo, Slack and other messaging apps. This page covers four areas in the **Connect** group of the menu: **Channels**, where you connect platforms, **Pairing inbox**, where you approve new senders, **Contacts**, where you see who has written in, and **Pending messages**, where queued messages wait.

## Who can use it

| Area | Permission key |
|---|---|
| Channels, Pairing inbox, Pending messages | `integrations.manage` |
| Contacts | `contacts.manage` |

Changing the pairing policy also needs the workspace owner or an admin. See [Members, roles and API keys](/docs/console/members-roles-and-api-keys).

> [!NOTE]
> On AaaS, channels need the Annual plan. Without it the page shows **Messaging Channels are locked**; ask the workspace owner to subscribe in [Support and billing](/docs/console/support-and-billing). On Self-install, connecting channels needs a licence key that the owner or an admin activates in **Admin › Licence**; see [Install dewee yourself](/docs/get-started/self-install).

## Channels

The list shows each channel with its platform, status, access state and **Owner agent**. Access is **Connected**, **Awaiting consent**, **Credentials stored** or **No credentials**. Search with **Search channels**, filter by **Platform** or **Status**, and select **Configure** on a row to open it. A Zalo OA row has **Connect** or **Reconnect** instead.

::shot{id="channels"}

Supported platforms are Telegram, Discord, Slack, WhatsApp, Zalo OA, Zalo Bot, Zalo Personal, Feishu/Lark and Bitrix24.

To connect one:

1. Select **New channel**.
2. On **General**, enter the **Internal name** (a lowercase slug), the **Display name**, the **Platform** and the **Owner agent** that answers messages. The **Enabled** switch decides whether the channel processes messages.
3. On **Credentials**, paste the platform's tokens, for example the bot token from BotFather for Telegram. Values are stored encrypted and never shown again; leave a stored field blank to keep it.
4. On **Identity & Policies**, set the **DM policy**, the **Group policy** and **Require mention in groups**. Platform options such as network, limits and streaming are on the **Advanced** tab.
5. Select **Connect channel**. For Zalo OA the button is **Create & continue setup**: register the generated Callback and Webhook URLs in Zalo, paste the webhook secret, then authorize the Official Account.

Feishu/Lark in webhook mode receives events on the gateway's own address. Only the master workspace can set a custom **Webhook Path**, a separate **Webhook Port** or a custom **Domain**; other workspaces cannot set these fields and use `/feishu/events` on the main address with the built-in Lark or Feishu domain. Only one channel can receive events on a given path, so on a shared gateway prefer WebSocket mode (the default) for Feishu channels outside the master workspace.

An enabled Feishu webhook cannot use a target already reserved by another enabled channel or an active file-configured channel. A conflict returns HTTP 409 / `ALREADY_EXISTS`: use WebSocket mode or ask an operator for a free target. Disabled channels do not reserve a target, and unrelated edits preserving an existing active target are allowed. This save check coordinates within one gateway process; startup checks are still needed across replicas.

The **DM policy** offers **Pairing required**, **Open**, **Allowed list only** and **Disabled**. The **Group policy** offers **Pairing approval**, **Open**, **Allowed list only** and **Disabled**. On most platforms both default to pairing; Zalo Personal defaults to **Allowed list only**. **Require mention in groups** is on by default. **Task status updates** sets how task progress reaches the channel: **Inherit agent or workspace**, **Off**, **Progress**, **Completion** or **Both**.

### Channel tabs

Open a channel to see all its tabs. **Managers**, **Contexts** and **Passive Memory** ask you to save the channel first, and **Activity** appears only for a saved channel.

- **General**, **Credentials**, **Identity & Policies**: the setup fields above. **Identity & Policies** also links to the **Pairing Inbox**, where pairing requests are reviewed, and to **Contacts**.
- **Managers**: pick a group or topic and a workspace member, then select **Grant manager**. Managers can edit this channel's settings and see its pairing inbox for the group they manage.
- **Contexts**: the groups and topics the channel has seen. A group shows up once the agent is added to it.
- **Passive Memory**: lets the agent learn from channel conversations. Turn on **Enable passive memory**, which is off by default. Keep **Review mode** on **Manual review** so you approve each extracted item, or pick **Auto-save**. You can also set the scan interval, limits, **Types to capture** and **Exclusions**, then **Save memory settings**. **Run extraction** starts a scan now. See [Memory, knowledge base and storage](/docs/console/memory-and-knowledge).
- **Delivery**: **Reply delivery** overrides how this channel sends replies. **Human-like delivery** is the channel-level switch for every override on this tab; choosing an override while it follows the workspace turns it on for this channel. Set **Quick acknowledgement** (**Model-generated**, **Sidecar-generated**, **Fixed template** or **Off**), **Intermediate replies** while the agent uses tools, and **Final reply split** for long answers. Anything left on **Workspace default** follows the agent's and workspace's settings. **Model and size tuning** sets an optional provider, model and size limits for quick acknowledgements and progress updates.
- **Advanced**: the platform's remaining settings, grouped into **Network**, **Limits**, **Streaming**, **Behaviour**, **Inbound identity check**, **Watch server** and **Integrations**. Only the groups the platform supports appear. A new channel starts with the values shown. On a saved channel, a setting you never changed shows what the platform does without it, and **Reset to default** removes the channel's own value. Settings that point at an MCP server or tool offer the workspace's enabled servers from **Capabilities › MCP**; a tool name can be typed when the server's tools cannot be listed. Telegram's custom Bot API server and proxy, Feishu's webhook port and path, and a Feishu domain other than Lark or Feishu are set by the platform operator, not here.
- **Activity**: the runtime does not report per-channel activity yet. Use [Traces](/docs/console/monitoring) to follow conversations.

Select **Save changes** to save a channel. Turning **Enabled** off keeps its setup but stops it processing messages. **Delete channel** cannot be undone.

For Telegram group writer access, reply to the person's message in the group with `/addwriter`. An existing writer in that group can add another; the first grant can be bootstrapped only when the group has no writer rules. An authorized manager can also grant access from **Managers**. Adding a writer checks current permissions, including after a group upgrade; anonymous or channel-authored messages cannot grant access, and an existing explicit denial remains in force. If a grant is refused, ask an authorized manager to review it. A storage error does not confirm a successful grant: check the result before trying again.

Operators can also list and test group writers or add and remove them through [the channel writers CLI](/docs/runtime/cli#channel-group-writers). The same operations are available through the [channel writer API](/docs/api/overview#channel-group-writers-and-batch-selections).

Through [Workspace MCP](/docs/api/workspace-mcp), use `channels_writers_read` for `groups`, `list` or `test`, and `channels_writers_write` for `add` or `remove`. Both require approval under the default execution policy. Use the returned group scope when selecting a group.

With `dewee channels writers`, use `groups <instance-id>` for groups and writer counts, `list <instance-id> --group <scope>` for writers, or `test <instance-id> --group <scope> --user <id>` to check a person. Add with `add <instance-id> --group <scope> --user <id>` (optionally `--display-name`, `--username` or `--dry-run`); remove with the same group and user flags plus `--yes` or `--dry-run`. Removal never prompts. The scope is `group:<channel>:<chatId>`, or `guild:<guildId>:*` for Discord. Every command supports `-o json`; an empty writer list is `[]`, and a test returns `allowed` and `reason`.

Adding or removing requires an admin. Exit code 2 means invalid input, 4 means permission denied, 5 means the instance or writer was not found, and 6 means a removal would remove the group's last writer. See the linked API reference for the write response fields and HTTP errors.

> [!WARNING]
> Zalo Personal uses an unofficial protocol, and the Zalo account it signs in with may be locked or banned. Prefer Zalo OA or Zalo Bot where you can.

### Channel setup and memory review (beta)

Workspace owners and admins with channel access can use these controls in the beta console.

- **Telegram**. In **Identity & Policies → Telegram groups and topics**, add a group using its negative group ID. For a forum, select the group, enter the positive topic ID and choose **Add topic**. Topic settings take priority over the group's settings, then defaults for all groups, then the channel policy. Choose **Inherit settings** to use the next level up. Save the channel and try a message in the topic.
- **Bitrix24 Cloud**. In **Identity & Policies**, choose an existing portal or **Add portal**. Enter the portal name, domain, application ID and secret. Choose **Create portal**, copy the installation URL into your Bitrix24 app and install it. Return, select **Refresh**, check for **Installed** and save the channel. Adding or removing a portal takes effect immediately. Switch any channels using it to another portal and save before removal. Your operator manages custom domains.
- **Passive Memory**. Under **Memories awaiting review**, choose **Approve** to save a suggestion or **Reject** to skip it. **Delete** removes the suggestion and any associated memory. Read the suggestion before confirming. The queue shows up to 100 entries at a time and refreshes as you review them.

## Pairing inbox

With pairing on, an unknown sender who messages the agent directly gets a short code instead of an answer. The request waits in the inbox until you decide or it expires.

::shot{id="connectivity"}

1. Under **Pending requests**, check the **Code**, **Channel**, **Sender**, **Agent** and **Expires** columns.
2. Select **Approve** to let the sender talk to the agent, or **Deny** to refuse.
3. To cut off someone later, find them under **Connected senders** and select **Revoke**, then **Revoke access**. They must request pairing again before the agent replies to them directly.

**Approve** stays turned off when the request cannot be approved here, and hovering it tells you why:

- The request's channel no longer exists in this workspace, was renamed, or is turned off. Fix the channel, then ask the sender to message again for a new code.
- The channel's agent was removed, so approved messages would have nowhere to go. Assign an agent to the channel first.
- The code has expired. The sender needs a new one.
- The request comes from a browser session. Only the gateway operator can approve those.

Approval checks the channel again at the moment you select **Approve**, so a request that changed in the meantime is refused and stays in the list. You can still **Deny** any request.

The **Pairing policy** sets how long a new approval lasts. Under **Scope**, choose **Workspace** for the whole workspace or **Per channel** for one channel. The card shows the policy in effect and where it comes from.

- Set **Expiry** in days, or turn on **Never expire**, then select **Save policy**.
- For a channel, choose **Use workspace policy** or **Override for this channel**.
- At workspace scope, **Reset to platform default** removes the workspace policy.

A new policy applies only to future approvals; existing paired senders keep their expiry.

If a temporary service failure prevents checking an existing Telegram group approval, retry the same message after recovery; there is no need to pair again. A group that has never been paired or whose approval expired still follows the normal pairing flow. Forum topics use their group's approval.

## Contacts

**Contacts** lists everyone your channels have heard from, with **Name**, **Platform**, **Sender ID**, **Channel**, **State** (**Linked** or **Unverified**), **Last seen** and **Type**. Search with **Search name or sender ID…**, filter by **Platform** or **Contact type**, and use **Refresh** to reload.

::shot{id="contacts"}

The same person often writes from several apps. To combine their identities:

1. Tick the contacts that belong to one person, then select **Merge selected**.
2. In **Merge identities**, under **Merge into**, choose **An existing person** and pick them, or enter their **Person ID**. Or choose **A new name** and type a **New name**.
3. Select **Merge**. Message history stays intact.

To split them again, tick the contacts and select **Unmerge selected**, or select **Unmerge** on one linked row.

Merge and unmerge requests accept at most 500 IDs, counting duplicates. Larger selections must be sent as separate requests; track each result.

## Pending messages

**Pending messages** shows messages waiting for an agent to pick up, grouped by conversation. In a group, these are usually messages sent while the agent waits to be mentioned.

::shot{id="pending-messages"}

Select a queue on the left, or search with **Search queues…**, to read its messages. Select **Compact** to condense the queue now, or **Delete**, then **Delete messages**, to remove them. Deleted messages never reach the agent. This page needs a connected runtime.

## Related

- [Chat channels](/docs/integrations/channels)
- [Agents](/docs/console/agents)
- [Memory, knowledge base and storage](/docs/console/memory-and-knowledge)
- [Chat and sessions](/docs/console/chat-and-sessions)
- [CLI reference](/docs/runtime/cli)
