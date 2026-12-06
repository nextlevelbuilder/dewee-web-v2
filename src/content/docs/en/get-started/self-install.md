---
title: Install dewee yourself
description: Install dewee on your machine with one script, as a standalone binary or with Docker, then set it up in the local dashboard and add a licence for channels.
section: get-started
order: 4
updated: 2026-12-06
---

Self-install puts dewee on a computer or server you control, and you do the setup yourself. Installing it and using agents, providers and skills is free. You need a licence only when you want to connect channels. The public [install page](/install) has the same commands in one place.

## Choose a route

There are two ways to install, and both use our install files. We do not support installing from source for Self-install.

| Route | Runs on | Best for |
|---|---|---|
| **Standalone binary** | macOS or Linux, on amd64 or arm64 | A single machine where you want dewee to run directly |
| **Docker** | Any operating system with Docker | Keeping dewee in a container, and every Windows install |

> [!NOTE]
> On Windows, use the Docker route with Docker Desktop. There is no standalone Windows binary.

## Install the standalone binary

On macOS or Linux, run the install script in a terminal:

```bash
curl -fsSL https://dewee.sh/install.sh | bash
```

The standalone install needs PostgreSQL. If none is found, the script asks before installing it. For an unattended install, add `--yes --install-postgres`; `--yes` alone never installs PostgreSQL.

## Install with Docker

On macOS or Linux, download the Compose file and start dewee:

```bash
curl -fsSL https://dewee.sh/docker-compose.yml -o docker-compose.yml
docker compose up -d
```

On Windows, open PowerShell with Docker Desktop running:

```powershell
iwr https://dewee.sh/docker-compose.yml -OutFile docker-compose.yml
docker compose up -d
```

## Open the dashboard

When dewee is running, open `http://localhost:4321` in your browser. This is the dashboard, where you manage your install from now on.

## Set it up in the dashboard

The first visit walks you through onboarding:

1. **Create the owner account.** This is the account that manages the workspace, its members and its licence.
2. **Say what you want help with.** Pick a goal and approve the setup plan dewee proposes.
3. **Connect an LLM provider.** Paste an API key from a provider such as Anthropic, OpenAI, Google Gemini or OpenRouter. dewee checks that the model answers before it continues. dewee does not include model credit; it calls the provider you connect. See [LLM providers](/docs/integrations/llm-providers).
4. **Start chatting.** Once the model is verified and your assistant is ready, setup ends and a fresh chat opens with suggested first tasks. Channels, skills and other connections are optional; add them whenever you want. The setup history stays available from that chat.

## Add a licence to connect channels

Agents, providers and skills work without a licence. To connect channels such as Zalo, Telegram, Discord or Slack, you need a dewee licence key for that workspace, which costs $500 per year; each workspace needs its own. Once you have the key, the owner or an admin pastes it into **Admin › Licence** in the dashboard to activate it; channels then become available to connect. To move the licence to another server later, deactivate it there first; see [Move a self-install licence to another server](/docs/runtime/licence#move-a-self-install-licence-to-another-server). [Licence activation](/docs/runtime/licence) explains what the key does.

## Behind a reverse proxy

If you put the dashboard behind a reverse proxy, such as nginx on another machine, a proxy container, a Kubernetes ingress or a cloud load balancer, tell dewee which addresses that proxy uses. Set `DEWEE_TRUSTED_PROXY_CIDRS` to a comma-separated list of IP addresses and CIDR ranges, for example `DEWEE_TRUSTED_PROXY_CIDRS=10.0.4.12`. With Docker, set it in the shell or an `.env` file next to `docker-compose.yml`. With the standalone binary, add it to `dewee.env` in the install folder. Then restart dewee.

Every other setting in `dewee.env`, and the installer options such as `DEWEE_APP_PORT` and `DEWEE_BIND_ADDR`, are listed in [Environment variables](/docs/runtime/environment-variables).

dewee then takes each visitor's address, and whether they connected over https, from the `X-Forwarded-For` and `X-Forwarded-Proto` headers that proxy sends. It reads those headers from no other client. A proxy on the same machine (`127.0.0.1`) is always trusted. Without the setting, every visitor behind the proxy shares the proxy's address, so one busy visitor can use up sign-in and website chat limits for everyone. List only your proxies, as narrowly as you can, never the networks your visitors come from: a visitor inside a listed range can choose their own address. An invalid entry, or a range that covers every address, stops the dashboard from starting.

These settings are for the dashboard. If a proxy on the same host publishes the runtime gateway itself, also set `GOCLAW_REQUIRE_AUTH=1` for the gateway; see [Install and run the gateway](/docs/runtime/install-and-run#behind-a-reverse-proxy-on-the-same-host).

## Minimum requirements

These are the minimums, not a recommendation for heavy workloads:

- **Standalone binary:** 64-bit macOS 13 or later, or 64-bit Linux with glibc, and 2 GB of RAM.
- **Docker:** Docker 24 or later, and 2 GB of RAM.

## Keeping it up to date

With Self-install, you run the updates. We publish new versions; installing them, and backing up your data before you do, is up to you.

## Where to get help

Self-install does not include setup help. If you would rather have our team install and look after dewee for you, choose [On-Premises](/docs/get-started/deployment-options), which starts at $5K. For questions about licences or which option fits, [contact us](/contact).

## Next steps

- [Install page](/install): the install commands on one page.
- [Licence activation](/docs/runtime/licence): how a licence key is bound and what happens when it expires.
- [Quickstart](/docs/get-started/quickstart): from a connected provider to your first agent reply.
