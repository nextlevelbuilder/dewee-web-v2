---
title: DevBox environments
description: Create a persistent development environment for your workspace, version its setup scripts, install coding tools and recover a failed DevBox on a gVisor host.
section: runtime
order: 20
updated: 2026-12-01
---

A DevBox gives your workspace a Linux environment for development. A workspace admin creates it; the owner or an admin can grant other members and agents access to it. Keep repositories, locally installed tools and other work under `/home/dev`. That directory survives sleep, stop and recreation. Deleting the box also deletes its home.

## Availability

DevBox is off by default in both PostgreSQL and SQLite editions. The gateway operator sets `DEWEE_DEVBOX=true` to expose `/v1/devboxes`. Without it, the routes return 404. Running a box also requires `DEWEE_DEVBOX_BACKEND=docker-gvisor` and a Linux host with Docker, gVisor (`runsc`), the DevBox image and network. If the backend is unavailable, you can still save records and scripts. Compute actions return HTTP 503 with `DEVBOX_BACKEND_UNAVAILABLE`.

## How it runs

Each box has a read-only root filesystem, an unprivileged user, CPU, memory and process limits, and access to the public internet. The gateway host, private networks, cloud metadata and other boxes are blocked. Install user tools under `~/.local`.

## Presets

Choose the size before the first start. From smallest to largest, `small` (default), `medium`, `large` and `xlarge` provide 1, 2, 4 and 8 vCPU with 2, 4, 8 and 16 GiB RAM respectively. Wake rejects a preset larger than the host. Per-box disk limits, resize after first start, snapshots, restore and automatic idle sleep are unavailable in this release.

## CLI

Create the box, copy its ID into `BOX_ID`, then use a local Bash file for setup:

```bash
dewee devbox create --name api-dev --preset medium --json
BOX_ID='<returned-id>'
dewee devbox scripts preview "$BOX_ID" initial --file setup.sh
dewee devbox scripts set "$BOX_ID" initial --file setup.sh --expected-revision 0
dewee devbox wake "$BOX_ID" --json
```

## Lifecycle

On the first wake, enabled scripts run in order: `initial`, then `wakeup`. On subsequent wakes only `wakeup` runs. If the initial script exits unsuccessfully or times out, the box is marked `failed`. Fix the script and wake the box again to retry initialization. Check each result's exit code, timeout flag and output (up to 64 KiB) as well as the box state.

Use `dewee devbox sleep "$BOX_ID"` or `stop` when work ends. `recreate` replaces the container, keeps the home and runs initialization again. To permanently remove both container and home, repeat the ID with `dewee devbox delete "$BOX_ID" --confirm "$BOX_ID"`.

## Scripts

Each save creates an immutable revision. Pass the revision you edited to `--expected-revision` (zero for the first save). On conflict, read the active revision and preview your changes again. Scripts can be up to 64 KiB, with a timeout of 1–3,600 seconds (default 600). The gateway logs revision and hash metadata without script text.

```bash
dewee devbox scripts history "$BOX_ID" initial
dewee devbox scripts rollback "$BOX_ID" initial --to 1 --expected-revision 2
dewee devbox scripts run "$BOX_ID" initial
```

Rollback saves the older text as a new revision. Files changed by earlier executions stay as they are. An explicit `run` or `apply` runs the active script even if disabled and requires a ready box.

## Coding agents in a box

The default image includes Node.js, Python with uv, Git, a C toolchain and Claude Code. While the box is awake, you can install Claude Code (`claude`), Codex (`codex`), Pi (`pi`) and Antigravity (`agy`) in its persistent home. Supply your own vendor credentials. To open a shell yourself, see [Terminal](#terminal).

```bash
dewee devbox runtimes list "$BOX_ID"
dewee devbox runtimes install "$BOX_ID" codex pi agy
dewee devbox runtimes update "$BOX_ID" --max-age 24h
```

To update tools on wake, put `dewee-devbox-runtimes update all --max-age 86400` in the wakeup script. The helper skips runtimes updated in the last day. Home-installed tools take precedence over the image version and survive recreation. Installers download over HTTPS from the vendor. The Pi installer also verifies the release checksum.

### Sign in to a runtime account

The Gateway and control plane support this flow from v3.66.0. The box also needs a DevBox image built from v3.66.0 or later; a box created from an older image may need to be recreated.

Use the DevBox panel or `dewee devbox accounts list <box-id>` to check which runtimes can sign in. To sign in or out you need the `configure` action on the box and must act as yourself; agents are refused. Use the vendor link the login action provides. For a Claude code handoff from the CLI, use `dewee devbox accounts code --help` and supply the code through stdin or a file. If the handoff expired or the Gateway restarted, cancel the attempt through logout and start again. After logout, check the account status.

A signed-in account lives in the box’s persistent home. Anyone allowed to execute code in that box can use the account. Use a box with an appropriate access list before signing in.

## Access and quota

From v3.66.0 every DevBox route checks per-box access. Creating a box needs a workspace admin. Deleting it and managing its grants need the box owner or a workspace admin and cannot be granted. The owner or an admin can grant a workspace member or an agent these actions on one box:

| Action | Allows |
|---|---|
| `read` | See the box, its scripts, runtimes, quota, tasks and sessions |
| `execute` | Run scripts and runtime installs, submit and cancel tasks, read task output, stream events, open a terminal |
| `configure` | Edit the box and its scripts, sign runtimes in and out |
| `lifecycle` | Wake, sleep, stop and recreate |

A member with no grant gets 403, and the box list shows only the boxes they may read. An agent needs its own grant on top of the authority of the person it acts for. A box from another workspace still returns 404. Use the DevBox **Access & quota** tab or the CLI:

```bash
dewee devbox grants add "$BOX_ID" --user u_123 --actions read,lifecycle
dewee devbox grants add "$BOX_ID" --agent <agent-id> --actions read,execute
dewee devbox grants list "$BOX_ID"
dewee devbox quota "$BOX_ID"
```

`dewee devbox quota` shows instance, workspace and fleet limits with allocated usage. The operator sets limits with `DEWEE_DEVBOX_WORKSPACE_MAX_*` and `DEWEE_DEVBOX_FLEET_MAX_*`; unset limits read as null.

## Tasks and sessions

From v3.66.0 you can queue a headless coding-agent run in a box: Claude Code (`claude -p`), Codex (`codex exec`) or Pi (`pi --mode json`). Antigravity is not supported. Tasks need a DevBox image built from v3.66.0 or later; on an older image they fail with `image_outdated` until you recreate the box.

```bash
dewee devbox tasks submit "$BOX_ID" --runtime claude --prompt-file task.md
dewee devbox tasks list "$BOX_ID"
dewee devbox tasks output "$BOX_ID" <task-id>
dewee devbox tasks cancel "$BOX_ID" <task-id>
```

A box runs one task at a time, in submit order. The runtime runs with full permissions inside the box. A box that is not awake keeps tasks queued and is not woken for them. Sleep, stop and recreate mark the running task `interrupted` and keep the queue. Deleting the box deletes its tasks. The prompt is stored only until the task starts. Output stays in the box, up to 1 MiB, read in 64 KiB pages.

To continue a conversation, pass `--session <session-id>` from `dewee devbox sessions list "$BOX_ID"`. Claude Code and Pi support this; Codex runs one task per session. `dewee devbox events "$BOX_ID"` streams task queued, started and finished events and box state changes. Listing tasks and sessions needs `read`; submitting, cancelling, output, session details and events need `execute`, which an agent may hold.

## Terminal

From v3.66.0 `dewee devbox terminal "$BOX_ID"` opens an interactive shell in an awake box. It needs the `execute` action and a person acting as themselves; agents are refused. The box needs an image built from v3.66.0 or later. Each box allows up to two terminals per gateway. A terminal closes after 15 minutes idle or 4 hours in total, and access is checked again every 30 seconds. Closing the terminal ends everything started in that shell. Opening and closing are audited without the content.

## API

The authenticated workspace determines which boxes you can access. A box ID from another workspace returns 404. Use `GET` or `POST /v1/devboxes` to list or create boxes. Under `/v1/devboxes/{id}`, use `GET`, `PATCH` or `DELETE ?confirm={id}` for the box and `POST` to `wake`, `sleep`, `stop` or `recreate` for its lifecycle.

Under `scripts/{initial|wakeup}`, read with `GET`, save with `PUT` and `expectedRevision`, get `history`, or post to `preview`, `rollback`, `run` or `apply`. Under `runtimes`, read installed versions or post to `install` or `update`. Use `grants` and `quota` for access, `tasks`, `tasks/{taskId}/output`, `tasks/{taskId}/cancel`, `sessions` and `events` for tasks, and `POST terminal/ticket` for a terminal. `GET /v1/devboxes/quota` reads workspace and fleet quota. See [API authentication](/docs/api/authentication) for credential setup.
