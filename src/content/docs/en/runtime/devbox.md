---
title: DevBox environments
description: Create a persistent development environment for your workspace, version its setup scripts, install coding tools and recover a failed DevBox on a gVisor host.
section: runtime
order: 20
updated: 2026-11-30
---

A DevBox gives a workspace owner or admin a Linux environment for development. Keep repositories, locally installed tools and other work under `/home/dev`. That directory survives sleep, stop and recreation. Deleting the box also deletes its home.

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

The default image includes Node.js, Python with uv, Git, a C toolchain and Claude Code. While the box is awake, you can install Claude Code (`claude`), Codex (`codex`), Pi (`pi`) and Antigravity (`agy`) in its persistent home. Supply your own vendor credentials. This release has no interactive DevBox terminal.

```bash
dewee devbox runtimes list "$BOX_ID"
dewee devbox runtimes install "$BOX_ID" codex pi agy
dewee devbox runtimes update "$BOX_ID" --max-age 24h
```

To update tools on wake, put `dewee-devbox-runtimes update all --max-age 86400` in the wakeup script. The helper skips runtimes updated in the last day. Home-installed tools take precedence over the image version and survive recreation. Installers download over HTTPS from the vendor. The Pi installer also verifies the release checksum.

### Development preview — sign in to a runtime account

This flow requires a Gateway, control plane and DevBox image containing [the DevBox account change](https://github.com/nextlevelbuilder/dewee/commit/e316394b17965bd0d3e23916289b62981767301b). It is absent from v3.65.0 and v3.66.0-beta.1. An older image may require recreating the box.

Use the DevBox panel or `dewee devbox accounts list <box-id>` to check which runtimes can sign in. To sign in or out you need permission to configure the box. Use the vendor link the login action provides. For a Claude code handoff from the CLI, use `dewee devbox accounts code --help` and supply the code through stdin or a file. If the handoff expired or the Gateway restarted, cancel the attempt through logout and start again. After logout, check the account status.

A signed-in account lives in the box’s persistent home. Anyone allowed to execute code in that box can use the account. Use a box with an appropriate access list before signing in.

## API

The authenticated workspace determines which boxes you can access. A box ID from another workspace returns 404. Use `GET` or `POST /v1/devboxes` to list or create boxes. Under `/v1/devboxes/{id}`, use `GET`, `PATCH` or `DELETE ?confirm={id}` for the box and `POST` to `wake`, `sleep`, `stop` or `recreate` for its lifecycle.

Under `scripts/{initial|wakeup}`, read with `GET`, save with `PUT` and `expectedRevision`, get `history`, or post to `preview`, `rollback`, `run` or `apply`. Under `runtimes`, read installed versions or post to `install` or `update`. See [API authentication](/docs/api/authentication) for credential setup.
