---
title: LLM and voice providers
description: The model providers dewee connects to, from Anthropic, OpenAI and Gemini to local Ollama and coding agents, plus the speech providers behind voice features.
section: integrations
order: 2
updated: 2026-11-30
---

dewee does not ship its own model. Each workspace connects the providers it already uses, with its own keys or subscriptions, and pays those providers directly; our prices never include model usage. Each agent then picks a provider and model, with other providers as fallbacks. This page lists what you can connect. How a provider is chosen at run time is in [Providers, fallback and reasoning](/docs/concepts/providers-and-routing), and the steps in the console are in [Providers and models](/docs/console/providers-and-models).

## Supported providers

| Family | Providers |
|---|---|
| Model makers | Anthropic, OpenAI or any OpenAI-compatible endpoint, Google Gemini, Google Vertex AI, xAI (Grok), Mistral AI, DeepSeek, Cohere, Perplexity |
| Regional platforms and coding plans | DashScope (Qwen), Bailian Coding, Alibaba Token Plan, Z.ai and Z.ai Coding Plan, BytePlus ModelArk and BytePlus Coding Plan, Kimi Coding (Moonshot), MiniMax |
| Routers and gateways | OpenRouter, Groq, Novita AI, YesScale, Cloudflare Workers AI, Vercel AI Gateway, Atlas Cloud, ClinePass, OpenCode Go |
| Local and self-hosted | Ollama on your own hardware, Ollama Cloud |
| Subscriptions and coding agents | ChatGPT subscription (OAuth), Claude CLI, and ACP coding agents such as Claude Code, Codex CLI and Gemini CLI |

The dewee website features 22 of these providers by name. The runtime itself accepts 32 provider types: a provider type is a kind of connection, and one vendor can have more than one. The list is in [Providers, fallback and reasoning](/docs/concepts/providers-and-routing).

Under the hood these run on six adapters: Anthropic's native API, an OpenAI-compatible adapter that covers most of the list, the Claude CLI, the ChatGPT subscription backend, ACP for coding agents, and DashScope. A provider that speaks the OpenAI API but is not listed can be added as **OpenAI Compatible** with its base URL.

## What each kind needs

| Kind | You provide | Notes |
|---|---|---|
| API key | The key, and a base URL where the provider needs one | The usual case |
| OAuth | A sign-in to the provider's account | ChatGPT subscription |
| Local binary | A CLI installed on the runtime's host | Claude CLI and ACP agents run as processes on the host, so they need a runtime you operate |
| Local server | The address of the model server | Ollama; the runtime must be able to reach it |

After you save a provider, select **Verify connection** to confirm that the credential and model work. A successful check reflects access at that moment, not later changes to your account or plan.

## How keys are handled

- Keys are encrypted at rest with the runtime's encryption key.
- The API never returns a stored key. Reads show `***`, and saving a form that still shows `***` keeps the stored key.
- Providers saved in the console or through the API take precedence over ones in the runtime's config file.
- Only people with the provider-management permission can add, change or remove providers. See [Secrets, roles and audit](/docs/security/secrets-roles-and-audit).

## Costs and limits

On the Standard edition, admins can cap tokens or spending for a workspace, an agent, a provider, a provider type or a model, and a call that would exceed a cap is stopped before it is sent. Prices for API-key providers come from OpenRouter's model catalogue, and admins can override them. Subscription providers such as the ChatGPT subscription, Claude CLI and Bailian Coding are not priced per token, and local providers such as Ollama and ACP agents are not counted. Spending shows up on **Usage**.

## Embeddings

Vector search over memory and the knowledge base uses an embedding model, either OpenAI's `text-embedding-3-small` or Voyage. It needs PostgreSQL with pgvector; the Lite edition uses keyword search only.

## Voice

Agents can listen and speak when a voice provider is set up:

| Direction | Providers |
|---|---|
| Speech to text, for voice notes in chat | Built-in TinyASR on the Dewee gateway, Soniox, ElevenLabs, or a proxy service you run |
| Text to speech, for spoken replies | OpenAI, ElevenLabs, Edge, MiniMax, Gemini |

Voice notes are transcribed on Telegram, Discord and Feishu; WhatsApp stays off until an admin turns it on. See [Chat channels](/docs/integrations/channels).

**Gemini voice on v3.65.0.** The default is `gemini-3.8-flash-tts`; the picker also offers `gemini-3.8-flash-lite-tts`. A workspace with no saved model uses the new default automatically. If you explicitly chose `gemini-3.1-flash-tts-preview`, `gemini-2.5-flash-preview-tts` or `gemini-2.5-pro-preview-tts`, the TTS settings retain your choice and offer a switch. The runtime records 18 December 2026 as the shutdown date and names the replacement if a retired preview is used. On self-hosted installations, upgrade and switch before that date. For 3.8, put delivery directions in `style` and pass only the words to speak as text. Temperature, seed and penalty settings have no effect.

## Cloudflare Workers AI

To connect an account in v3.65.0, supply its 32-character Cloudflare account ID and a Workers AI API token. The gateway derives the endpoint from the account ID. With the token available in the named environment variable, run:

```bash
dewee providers create --type cloudflare_workers_ai --name workers-ai --account-id <account-id> --model @cf/zai-org/glm-5.3 --api-key-env CLOUDFLARE_API_TOKEN
```

Replace `<account-id>` with your account ID. Omit `--model` to use the built-in default, `@cf/zai-org/glm-5.3`. Other provider types reject these two preset-specific flags with validation exit code 2. To change a saved default, use `dewee providers update <provider> --model <id>`. An empty model string clears the override and preserves the other settings.

The model picker and `GET /v1/providers/{id}/models` list the account's text-generation models. Workers AI Read or Write permits discovery. Inference requires the Workers AI token permissions for invoking models. The picker keeps exact model IDs and filters experimental, deprecated, scheduled-for-retirement and LoRA adapter entries. It caches successful discovery for an hour. During an outage it can use the last good list for up to 24 hours and retries failed discovery at most once every two minutes. With missing or rejected credentials it shows the 15-model starter catalog shipped in v3.65.0. A listed model can still lack tool use, vision or reasoning.

**Thinking level.** On supported models the agent picker offers the levels declared for that exact model ID. For example, GLM 5.3 supports `low`, `high` and `max`; DeepSeek V4.1 Flash 1017 supports `none`, `low`, `high` and `max`; Qwen 3.8 27B supports `low`, `medium` and `xhigh`. An unsupported level is downgraded. The default agent setting, `off`, disables reasoning where supported. GLM 5.3 still runs at low effort and its reasoning is hidden. Select `auto` to keep the model's default effort.

Older saved settings can also reference retired IDs. DeepSeek V4 Flash 0731 and V4 Pro 0813 accepted `none/low/high/max`, Kimi K2.6 accepted `none/high`, GLM 5.2 accepted `none/high/max` and GLM 5.3 Flash accepted `low/high/max`. Replace these IDs before running the agent.

### Choose a model before connecting an account

Run `dewee providers models list --type cloudflare_workers_ai --json` to see the catalog for a new provider. This reads the caller's catalog override or the built-in list, without a Cloudflare token or an upstream request. Once connected, use the saved provider's model picker for live discovery. For inference, use Cloudflare's Workers AI token template or grant both Workers AI Read and Edit on the intended account. Use `--dry-run` with the create command above to preview the account ID and settings.

The authenticated API is `GET /v1/providers/types/{type}/models`. It returns `models`, `model_catalog` and `retiring_models`. An unknown type gets HTTP 400. Workspace credentials need `customer.provider.manage`; the read-only Workspace MCP equivalent is `providers_type_models`. Built-in lists omit scheduled retirements. An operator's saved override is returned as saved.

### Replace a retired model

On the Providers and Agents pages, check warnings for saved defaults, agent overrides and fallback candidates, including inherited providers. Use `dewee providers retirements --json`, `GET /v1/providers/model-retirements` or the workspace MCP tool `providers_model_retirements` to inspect affected configurations and dates. Choose a replacement in the provider or agent settings. Saved selections stay in place until changed. After the retirement date a run names the retired model or moves to its next configured fallback.

The v3.65.0 retirement schedule lists the following IDs for 20 November 2026. Combine the prefix and name to match a saved ID exactly.

| ID prefix | Retired model names |
|---|---|
| `@cf/deepseek-ai/` | `deepseek-r1-distill-qwen-32b`, `deepseek-v4-flash-0731`, `deepseek-v4-pro-0813` |
| `@cf/meta/` | `llama-3.1-8b-instruct-fp8`, `llama-3.2-1b-instruct`, `llama-3.2-3b-instruct` |
| `@cf/moonshotai/` | `kimi-k2.6`, `kimi-k2.7-code` |
| `@cf/nvidia/` | `nemotron-3-120b-a12b` |
| `@cf/qwen/` | `qwen3-30b-a3b-fp8`, `qwq-32b` |
| `@cf/zai-org/` | `glm-5.2`, `glm-5.3-flash` |

Update the provider's **Default model** or the agent's explicit choice or fallback. The retirement report includes shared master-workspace providers used by this workspace. `PATCH /v1/providers/{id}/settings` accepts `model` for Workers AI and preserves other settings. To clear a saved override in the CLI, run `dewee providers update <provider> --model ""`. After retirement, the run error identifies the model and date. A chat channel tells the user the agent's model has been retired.

## Atlas Cloud chat models

Select **Atlas Cloud** in Providers, enter the API key and choose **Verify connection** with a specific model. On v3.65.0, `atlascloud` uses the Bearer-authenticated API at `https://api.atlascloud.ai/v1` and defaults to `deepseek-ai/deepseek-v4.1-flash`. The public picker can populate before the key has been verified. Use the full vendor-prefixed model ID. For the CLI, use `dewee providers create --type atlascloud --name atlas-cloud --api-key-env ATLASCLOUD_API_KEY`, then `dewee providers verify <provider-id> --model <model-id>`. Operators can configure `GOCLAW_ATLASCLOUD_API_KEY` and optionally `GOCLAW_ATLASCLOUD_API_BASE`.

This integration uses Chat Completions for streaming, tool calls and usage reporting. Verify the chosen model supports the capabilities you need before setting it as a default or fallback. Embeddings and asynchronous media generation use different interfaces and are unavailable through this provider.

## From the command line

On a runtime you operate, `dewee providers` lists, adds, updates, deletes and verifies providers, and `dewee tts` lists voice providers and voices and tests a provider's connection. See [CLI](/docs/runtime/cli).

For the full list of partners and platforms, see [Integrations](/integrations).
