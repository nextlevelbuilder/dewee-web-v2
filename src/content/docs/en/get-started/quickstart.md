---
title: Quickstart
description: Go from sign-in to your first agent reply in the console, or start a runtime on your own machine and talk to it from the terminal. Both paths, step by step.
section: get-started
order: 5
screens: [sign-in, providers, chat]
updated: 2026-12-30
---

Start in the hosted console or run dewee on your own machine. Both paths end with a reply from your agent.

## Before you start

- A work email, or a GitHub or Google account, to sign in.
- For a self-hosted workspace or a workspace without a trial offer, bring your own AI account. You can connect Anthropic, OpenAI, Google Gemini or OpenRouter.
- For the self-hosted path: Docker, or Go and PostgreSQL 18 with pgvector.

## The console path

### 1. Sign in

Open `app.dewee.sh` and choose **Continue with GitHub**, **Continue with Google**, or enter your email to receive a one-time sign-in link. There are no passwords to manage.

::shot{id="sign-in"}

If you open a [use case](/use-cases) first, its **Open in chat** button takes an editable example through sign-in. Opening the link never sends a message, changes your AI account or authorizes a payment.

On the hosted service, a first workspace can open directly in **Chat**. If you see the Dewee AI trial, review the message and where it will be sent. Leave out private data. Choose **Agree and send for free** to use a trial task, or connect your own AI account. A failed connection never switches to a paid account automatically. For manual setup, follow the steps below.

### 2. Wait for the runtime

When creating a hosted workspace, choose **Automatic** or a specific available region. Full regions appear disabled. The region is fixed for the workspace's lifetime and appears in Settings. For API clients, `GET /api/workspace-regions` lists regions and their `available` flag. `POST /api/workspaces` accepts `region` (default `auto`). Choose a valid region after `400 workspace_region_unknown`; after `409 workspace_region_full`, choose another or retry later.

A region can also be **Closed** to new workspaces. Existing workspaces there keep running. **Automatic** picks an open region with capacity. The regions API returns `unavailableReason` as `closed`, `full` or null. If a direct selection returns `409 workspace_region_closed`, choose Automatic or another open region.

A new workspace first gets its runtime. On AaaS this happens automatically. On Dedicated and On-Premises, the runtime connects once its licence key is bound (see [Licence activation](/docs/runtime/licence)). The status pill at the top of the console shows when the runtime is online.

### 3. Connect a model provider

On the workspace **Overview** page, follow the setup assistant. Describe your goal, select a provider and model, then complete the credential and verification steps. Choose **Set up manually instead** to use the guided forms. Once the model is verified, Dewee prepares the Super Agent.

::shot{id="providers"}

> [!NOTE]
> Only the workspace owner, an admin, or a member whose role grants `provider.manage` can add providers. See [Members, roles and API keys](/docs/console/members-roles-and-api-keys).

### 4. Meet your super-agent

As soon as a provider is verified, dewee creates your first agent, `super-agent`, and gives it what it needs to manage the workspace on your behalf. You do not have to configure anything for this step.

### 5. Send the first message

The workspace is ready once the model is verified and the Super Agent is set up. You land in a fresh conversation with a **Your Super Agent is ready** card. Choose a work suggestion to send one message, type your own request, or select **Connect an app** to open integrations. Channels, skills and MCP servers can wait. **View setup history** opens the earlier setup conversation read-only.

::shot{id="chat"}

### What to do next

- Create more agents with their own instructions and tools: [Agents](/docs/console/agents).
- Put an agent on Telegram, Slack, Zalo or another chat app: [Channels, pairing and contacts](/docs/console/channels-and-contacts).
- Invite your team and set roles: [Members, roles and API keys](/docs/console/members-roles-and-api-keys).
- Connect an AI client to [Workspace MCP](/docs/api/workspace-mcp) when your environment enables it. Eligible new and existing workspaces can sign in and consent to read access; an operator's workspace allowlist may restrict access, and elevated operations have separate controls.

## The self-hosted path

Use this path to run the runtime gateway on your own machine. It is the same runtime that powers every deployment.

### With Docker

```bash
./prepare-env.sh
make up
curl http://localhost:18790/health
```

`prepare-env.sh` creates `.env` and generates the gateway token and the encryption key if they are missing. `make up` pulls the published image, starts PostgreSQL with pgvector, and upgrades the database schema. A healthy gateway answers `{"status":"ok","protocol":3}`.

### From source

```bash
make build
./dewee onboard
source .env.local && ./dewee
```

`dewee onboard` asks for the PostgreSQL connection string, tests it, generates the gateway token and encryption key, runs the migrations and writes those secrets to `.env.local`. Running `dewee` with no subcommand starts the gateway.

### Configure and chat from the terminal

With the gateway running, the setup wizard walks you through a provider, a model, an agent and, optionally, a channel:

```bash
./dewee setup
./dewee agent chat --name <agent-key> --message "Hello"
```

Leave out `--message` to start an interactive chat. The full command list is in the [CLI reference](/docs/runtime/cli), and production settings are covered in [Install and run the gateway](/docs/runtime/install-and-run).

> [!WARNING]
> The gateway binds to `0.0.0.0` by default and refuses to start on a non-loopback address without a gateway token. Stored secrets are only encrypted when `GOCLAW_ENCRYPTION_KEY` is set. Both scripts above generate the two values for you; keep them safe and keep them together if you move the setup.

## If something goes wrong

- **The console says the runtime is offline.** Open [Runtime health](/docs/console/monitoring) to see which check fails.
- **Provider verification fails.** Check that the key is active and has credit with the provider, then try again.
- **`curl /health` does not answer.** Run `./dewee doctor` to print the config path, database status and version.
