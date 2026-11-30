---
title: Chat channels
description: "The chat apps dewee agents work in, from Telegram and Slack to Zalo, Pancake and Bitrix24: what each supports, who can talk to an agent, and how mature each is."
section: integrations
order: 1
updated: 2026-11-30
---

A channel connects an agent to a chat app, so people talk to it where they already work. Each connection belongs to one tenant and points at one agent, and a workspace can connect several accounts of the same app. This page is the catalogue; connecting a channel step by step is in [Channels, pairing and contacts](/docs/console/channels-and-contacts).

## Supported channels

| Channel | How it connects | Notes |
|---|---|---|
| Telegram | Bot token, long polling | Status reactions, forum topics with their own settings and tool lists, voice notes, up to 3 concurrent runs per group |
| Slack | Socket Mode, no public URL needed | Bot and app tokens; the answer is edited in place, status reactions, follows up in a thread it has joined without a new mention |
| Discord | Bot gateway connection | A placeholder is edited into the answer; when mentioned in a thread it reads earlier thread messages for context |
| WhatsApp | Direct connection, paired by QR code | Voice-note transcription is off by default because it breaks end-to-end encryption |
| Feishu / Lark | WebSocket or webhook | Replies stream as message cards; optional separate session per thread |
| Zalo OA | Official Account API, webhook | Zalo's upload caps apply: images 1 MB, files 5 MB; larger images are compressed |
| Zalo Bot | Zalo Bot API, polling or webhook | Direct messages only, 2,000 characters per message, images up to 5 MB |
| Zalo Personal | A personal Zalo account | Direct messages and groups default to an allowlist |
| Facebook | Page webhook | Auto-replies to comments and Messenger, and a first private message to a commenter |
| Pancake (pages.fm) | Webhook | Pages on Facebook, Zalo, Instagram and other platforms; inbox and comment replies |
| Bitrix24 | Bot registered on your portal | Several bots can share one portal |

In stable v3.65.0, the console's channel form offers Telegram, Discord, Slack, WhatsApp, the three Zalo types, Feishu/Lark and Bitrix24. Use the gateway's built-in dashboard or API for Facebook and Pancake. [Contact us](/contact) if you need them on a workspace we host.

> [!WARNING]
> Zalo Personal uses an unofficial protocol, not a Zalo API. Zalo may lock or ban the account. Use a dedicated account, never a person's main one.

> [!NOTE]
> Maturity differs by channel. Telegram has been validated in production with real users. Slack, Discord, WhatsApp, Feishu/Lark, Zalo OA and Zalo Personal are implemented but have not yet been tested end to end in production. Try a channel with a small group before you roll it out widely.

## Development preview — Pancake and Facebook in the control plane

This setup requires a control plane and Gateway build containing [the channel onboarding change](https://github.com/nextlevelbuilder/dewee/commit/e888c9a1fb82f6102f3d0b7e1c6c6219bf60a0ad). The flow is absent from v3.65.0 and v3.66.0-beta.1.

1. As a workspace owner or admin, open **Connect → Channels**. Choose **Pancake** or **Facebook** and enter the page ID. For Pancake, choose the platform and supply the API key, page access token and webhook secret. For Facebook, supply the Page access token, app secret and verify token. Set the reply options for the inbox, comments or first private message as needed.
2. Copy the webhook URL in the setup panel into Pancake or Meta. A channel with missing or unusable verification credentials can be saved disabled. Correct those credentials before enabling the channel.
3. In the saved, enabled channel, choose **Test delivery** and send the one-time code from your own account. Check that the panel confirms both receipt and the agent’s reply. If no message arrives, check the configured webhook URL, page and signing credentials before trying again.

## Who can talk to an agent

Each channel has a policy for direct messages and one for groups:

| Policy | Direct messages | Groups |
|---|---|---|
| `pairing` | New senders get a code and wait for approval | Groups wait for approval the same way |
| `allowlist` | Only listed senders | Only listed groups |
| `open` | Anyone | Any group the bot is in |
| `disabled` | No direct messages | No group messages |

The console's channel form starts every channel on `pairing`, except Zalo Personal, which starts on `allowlist`.

A pairing code has 8 characters and is valid for 60 minutes, and an account can have at most three waiting. An admin approves it in the **Pairing inbox** or with `dewee pairing approve`. An approved pairing lasts 30 days by default; the workspace can choose a different period or no expiry, and a single channel can override it. See the [Gateway WebSocket event contract](/docs/api/overview#websocket-rpc) for who can receive pairing notices.

In groups, the agent answers only when it is mentioned, unless you turn mention gating off. Messages it was not mentioned in are kept as context for when it is. On Telegram, Feishu and Discord, only designated writers can make the agent change files, and on Telegram only they can reset the conversation.

## Messages, media and voice

- **Long answers** are split to fit each app: 4,096 characters on Telegram, 4,000 on Slack and Feishu, 2,000 on Discord and Zalo.
- **Media**: images and files go both ways within each app's limits. Telegram groups several images or files into albums of up to 10.
- **Voice notes** on Telegram, Discord and Feishu are transcribed before the agent reads them, using the speech-to-text providers you configure. WhatsApp transcription stays off until an admin turns it on. Telegram can route voice messages to a separate agent.
- **Link previews**: on Telegram, turn a channel's **Link Preview** setting off to stop the app showing a preview card for links in the agent's answers. A message that carries a single-use link, such as a link to connect an account or to enter a credential, is always sent with previews off on Telegram, Slack, Discord and Bitrix24, so the app's preview fetcher never opens the link before the person does.
- **Replies out loud**: agents can answer with synthesised speech when a voice provider is set up. See [LLM and voice providers](/docs/integrations/llm-providers).

## Send an announcement to groups

A workspace owner or admin can enable broadcasts for the workspace and register a sender for an agent's channel instance. For Telegram, use the sender's numeric Telegram user ID.

```bash
dewee broadcast enable
dewee broadcast senders add --channel <instance> <telegram-user-id>
```

From that account, send the agent a direct message asking it to announce your text. Review the message and target groups in the preview. To send, reply in the same direct chat with the six-digit code within 15 minutes. Broadcasts are off by default. A group appears after the agent receives a message there on an enabled channel.

From the CLI, list the targets, preview the message for one group, then run the send command again without `--dry-run` and confirm. For unattended sends, `--yes` confirms delivery. Omitting `--target` selects all eligible groups. Name a forum topic explicitly to send to that topic.

```bash
dewee broadcast targets --agent <agent>
dewee broadcast send --agent <agent> --message "Maintenance starts at noon." --target <target-id> --dry-run
dewee broadcast get <broadcast-id>
```

A broadcast accepts up to 4,000 characters and 50 targets. Delivery runs at about one target per second. Inspect each group's outcome with `broadcast get` before retrying a partial delivery.

One agent can start up to 10 broadcasts in a rolling hour across replicas, with one send in progress at a time. A quota refusal leaves a pending confirmation usable until it expires. A running gateway checks every five minutes for deliveries still marked as sending after about 31 minutes. If delivery is interrupted, inspect the affected groups before sending again. A group marked `interrupted` may already have received the message.

From [Workspace MCP](/docs/api/workspace-mcp), an owner or admin can find explicit target IDs with `channel_broadcasts_targets`, request delivery to 1–50 of them using `channel_broadcasts_send`, and check progress with `channel_broadcasts_read`. Review the message and named targets in the signed-in approval inbox. Provide an `idempotency_key`. After approval, repeat the same request with that key and the returned `approval_id`. The gateway handles the confirmation code. If delivery has started, use the read tool to check the eventual result.

## Commands in chat

On Telegram, people can control the conversation with commands such as `/help`, `/status`, `/stop`, `/stopall`, `/reset` and `/tasks`. Writers are managed with `/addwriter`, `/removewriter` and `/writers` in Telegram, Feishu and Discord groups.

In Telegram and Feishu groups, adding or removing a writer checks current permissions. The last writer cannot be removed. On Telegram, send `/addwriter` as yourself. Anonymous or channel-authored messages cannot grant access. An explicit deny on a person or on `*` still applies after a group upgrade. Ask an authorized admin to review **Managers** if a deny blocks the change. Use `/writers` to check the result. Refreshing names leaves removed writers off the list. If a store check fails, retry when the service recovers. In a Telegram group, `/reset` also waits for a successful writer check before clearing the conversation. Direct chats keep their usual reset behavior.

If someone writes while the agent is busy, a related follow-up can restart the active request. An unrelated or unclear message normally runs separately. On success, its attachments, original message and final answer enter the conversation once with their original times. Failed, stopped and superseded runs are excluded. See [busy-chat options](/docs/console/chat-and-sessions) and [the trace filter and writeback result](/docs/concepts/tracing).

## Missing replies and system notices

When a person sends a direct message and the agent finishes without text or media, Dewee asks them to try again. A failed tool can instead produce a notice naming the failed step. An intentional `NO_REPLY`, an empty group reply, or an empty scheduled, heartbeat or delegated result stays silent. In trace details, look for `empty_final` on the root agent span. `empty_final_notice: true` means Dewee generated a notice for the empty reply. Check the channel delivery trace to confirm it was sent.

Telegram uses the sender's app language for notices, including a busy agent, a stop confirmation or an unavailable agent. Bitrix24 uses the configured message language. Supported notice languages are English, Vietnamese and Chinese. An unsupported or unreported locale falls back to English.

To find the channels assigned to one agent, run `dewee channels list --agent <id-or-key>`. The HTTP equivalent is `GET /v1/channels/instances?agent_id=<uuid>`; use the UUID in the API query.

## Sending messages from other systems

To post a message to a channel from your own software, use a `message` webhook: it takes the channel name, the chat ID and the content, with optional media. See [Webhooks and MCP](/docs/api/webhooks-and-mcp). Channel messages that are buffered and waiting for an agent show up in **Pending messages**.
