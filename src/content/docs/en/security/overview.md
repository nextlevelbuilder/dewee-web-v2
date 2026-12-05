---
title: Security overview
description: What dewee locks down by default, which agent capabilities stay open until you tighten them, and the five layers of checks between a message and your systems.
section: security
order: 1
updated: 2026-12-01
---

This page is written for the person who has to sign off on dewee: what is protected out of the box, what you are expected to configure, and where each check lives. It describes what the runtime does today, including the defaults that are permissive. The product-level summary is on the [Security](/security) page.

## The short version

- **The edge is closed by default.** Nobody reaches the gateway from another machine without a token, strangers cannot message your agents without approval, and the public MCP endpoint is off.
- **Agent capabilities start permissive.** A new gateway gives agents the full tool set, runs commands without asking, and has the Docker sandbox off. You narrow this with policy, per gateway and per agent.
- **Secrets are encrypted when the encryption key is set.** Onboarding and the Docker setup generate the key. API keys are stored only as hashes.
- **Tenants are isolated in every query.** A request without a tenant context fails.

## Closed by default

| Area | Default |
|---|---|
| Gateway access | A token is required on any non-loopback address; the gateway will not start without one. On loopback too with `GOCLAW_REQUIRE_AUTH=1`, which a reverse proxy on the same host needs |
| WebSocket | The first frame must be an authenticated `connect`; anything else is rejected |
| RPC methods | Methods that have no permission class are denied |
| Chat-app direct messages | Unknown senders get a pairing code and wait for approval |
| Public MCP endpoint | Off until an operator enables it |
| Tenant context | Required; a missing tenant is an error, not a fallback |
| Credentialed CLI grants | If the grant check does not answer within 2 seconds, the command is refused |

## Open until you tighten it

These defaults favour getting started. Review them before agents handle real data.

| Setting | Default | Stricter options |
|---|---|---|
| Tool profile (`tools.profile`) | `full` | `minimal`, `coding`, `messaging`, plus allow and deny lists |
| Command approval (`tools.execApproval`) | Runs without asking | `ask`: `on-miss` or `always`; `security`: `allowlist` or `deny` |
| Docker sandbox (`agents.defaults.sandbox.mode`) | `off` | `non-main` or `all` |
| Prompt-injection action (`gateway.injection_action`) | `warn` | `block` |
| Web fetch (`tools.web_fetch.policy`) | `allow_all` | `allowlist` |
| WebSocket origins (`gateway.allowed_origins`) | Any origin when empty | A list of your origins |
| Group chats (`group_policy`) | `open` on most channel types | `allowlist` or `disabled` |
| Webhook IP allowlist | Empty, so any IP | Your senders' addresses |
| Provider and package access | Open to every agent of the workspace | `restricted`, with a `use` grant for each agent that needs it; see [Access grants](/docs/security/access-grants) |

How tool policy is layered is explained in [Tools and permissions](/docs/concepts/tools-and-permissions).

## Five layers of checks

### Transport

Tokens are compared in constant time. WebSocket frames are capped at 512 KB and HTTP bodies at 1 MB. Chat requests are rate-limited per user or IP with a token bucket, 20 requests per minute by default, and the HTTP API answers `429` with `Retry-After` when the limit is hit. Tool calls have their own limit, 150 per hour per session by default.

### Input

Every incoming message is checked for six prompt-injection patterns, such as attempts to override instructions or smuggle system tags. The action is `log`, `warn`, `block` or `off`; with the default `warn`, the message still reaches the model and a security event is logged. Messages longer than 32,000 characters are truncated, and the model is told so.

### Tools

- **Shell deny groups** block seven categories of commands: destructive file and disk operations, system commands, fork bombs, remote code execution such as `curl | sh`, reverse shells and eval injection.
- **Path protection** stops tools from leaving the agent's workspace. Workspace deny lists also apply to paths reached through a link, so `list_files` and `search_files` do not show links into a denied path.
- **Outbound files** sent to a chat channel by `message`, `send_file` or `write_file` with delivery are copied out of the run's reach before sending. From Gateway v3.66.0 a file over 200 MB, a file that changed while it was checked, or a file beyond the 64 files or 1 GB already waiting for that conversation is refused, and the refusal comes back as the tool result. Web chat, the CLI and sub-agents need no copy.
- **SSRF protection** blocks private, loopback, link-local, metadata and reserved addresses, including an IPv4 address carried inside a NAT64 or 6to4 IPv6 address. It also pins DNS and re-checks every redirect.
- **Command approval** can hold commands until a person approves them.

### Output

Tool output is scrubbed before the model or the user sees it. Provider keys, GitHub and AWS tokens, bearer values, database connection strings, long hex secrets and the live values of the gateway's own secrets are replaced with `[REDACTED]`, and server IPs with `[SERVER_IP]`. Content fetched from the web is wrapped in markers that label it as untrusted.

Credential redaction keeps readable assignment keys and surrounding structure while replacing values. Valid JSON, including serialized JSON inside a string, remains parseable; common credential-field names are handled without hiding ordinary metadata identifiers. Redacting already-safe output again is stable. See [Tools and permissions](/docs/concepts/tools-and-permissions) for tool-output behavior.

### Isolation

Each agent works in its own workspace, with a sub-directory per user. With the sandbox on, commands run in a Docker container with a read-only root filesystem, all capabilities dropped, no network, and limits of 512 MB memory, one CPU, 256 processes and 300 seconds. The gateway container itself runs as a non-root user.

### Shell commands on the gateway host

`tools.exec.tenant_host_policy` (environment override `GOCLAW_EXEC_TENANT_HOST_POLICY`) applies to a tenant agent and to a tenant-scoped caller running an agent of the main workspace. This includes customer sessions, tenant-scoped API keys, Agent MCP and the extension. An operator's full-authority session uses its own policy.

With `deny`, use the Docker sandbox for these runs. With `warn` (the v3.65 default), eligible host commands run and are logged. With `allow`, eligible commands run without the policy warning. On Linux with Landlock ABI 3 or later (kernel 6.2+), the command and its children are confined. They can work in the run's permitted folders. Shared skills and runtime packages are read-only, and package installs use a separate runtime directory. The gateway configuration, other tenants' data and other workspaces stay protected. Where kernel confinement is unavailable, `warn` refuses a tenant-scoped main-workspace run. Use the Docker sandbox on those hosts. Choosing `allow` explicitly permits unconfined host execution where other safeguards allow it.

For shared gateways, enable the Docker sandbox and set `deny`. This also refuses credentialed CLIs that would run on the host. A sandboxed command can read its own tenant data through a read-only mount. If Docker is unavailable, the sandboxed command fails. Claude CLI agents using the Dewee MCP bridge receive the same read-only mount in Docker. The bridge grants no tenant-data exception to host commands. ACP terminals and the Claude CLI provider's built-in Bash use separate provider controls.

On a confined Linux host, tenant commands can work in their own tenant data and workspaces, including team folders and uploads. The shared runtime and permitted shared skills are read-only. For a tenant-scoped caller in the main workspace, the gateway also protects `skills/` and `.agents/skills/`. The caller cannot list, create or rename entries directly in the workspace root or `.agents/`. Existing permitted subfolders remain usable. The kernel restricts access to other processes' memory, environment and open files under `/proc`. Filesystem confinement does not isolate process signals or all metadata.

If the gateway reports `security.exec_fs_confinement_unavailable`, tenant commands on the host lose access to their tenant data folder. Use Docker when they need to read it. Shell deny patterns and data-directory path checks apply to subagents and native workers as well. The default command timeout is 60 seconds. See [Tools and permissions](/docs/concepts/tools-and-permissions) for the command controls.

## Credentials your agents use

When an agent needs a credentialed CLI such as `gh`, `aws`, `gcloud`, `kubectl` or `terraform`, dewee runs the binary for it without a shell and injects the credential at run time. The agent never sees the raw value. Before any command runs, environment variables that look like secrets (names ending in `_TOKEN`, `_SECRET`, `_KEY`, `_PASSWORD`, `_DSN` or `_CREDENTIAL`, and the gateway's own variables) are removed, and the output is scrubbed.

## Multi-tenant isolation

Every tenant-owned table carries a tenant ID, and every query filters on it. Events are filtered by tenant on the server, file links are signed, and each channel connection belongs to exactly one tenant. Suspending a tenant stops its runtime work, and revoked access is pushed to connected clients immediately. Details are in [Multi-tenancy](/docs/concepts/multi-tenancy).

## Outbound connections and delegated tools

Workspace-saved MCP servers are checked on save, import, test and connection. Direct connections reject private or reserved destinations by default. Redirects to another origin are refused. If an outbound proxy resolves the destination, its operator must enforce the same network restrictions. A runtime owner at master scope can grant one saved MCP server access to a specific private host and ports. The grant is audited, and revocation closes the server's open connections. See [MCP servers and access](/docs/console/tools-mcp-and-hooks).

Custom model and speech provider URLs are checked when saved. Speech providers recheck the address before use and follow same-origin redirects only. For a trusted self-hosted provider network, review the scope of the installation-wide setting in [runtime environment variables](/docs/runtime/environment-variables) before enabling private provider URLs.

Tenant agents may read permitted system skills and data in their own tenant. A master-tenant agent's broader access to shared skills grants no access to another tenant's data. Provider session prompt files stay outside agent file access. Subagents and native workers inherit tool denials and file boundaries. A worker's allowlist can narrow those permissions.

## Platform administration credentials

The Admin Control Plane (ACP) checks its own operations and permissions. Sign in with an authorized operator account or use a scoped ACP credential for automation. A super admin can issue an API key with selected scopes and an expiry of up to 90 days. The secret is shown once. Check the active identity with `dewee admin whoami`. Revoke a key to deny its next request, or rotate it with an overlap while clients switch. Gateway and workspace credentials are scoped to their own services. The ACP audits successful and refused operations without recording credentials.

## Before you go live

1. Keep `GOCLAW_ENCRYPTION_KEY` set, and store it with your backups.
2. Set a strong gateway token and put TLS in front of the gateway. If a reverse proxy on the same host publishes it, set `GOCLAW_REQUIRE_AUTH=1`; see [Install and run the gateway](/docs/runtime/install-and-run#behind-a-reverse-proxy-on-the-same-host).
3. Narrow the tool profile and turn on command approval for agents that can run commands.
4. Turn the sandbox on for agents that execute code.
5. Set `gateway.injection_action` to `block` if your agents talk to the public.
6. List your origins in `gateway.allowed_origins`, and set an IP allowlist and HMAC signing on webhooks.
7. Give people the smallest role that works; see [Secrets, roles and audit](/docs/security/secrets-roles-and-audit).
