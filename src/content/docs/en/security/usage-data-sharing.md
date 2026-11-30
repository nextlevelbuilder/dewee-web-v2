---
title: Usage data sharing
description: Choose which product metrics your workspace shares, preview a report before saving, and check the settings that control daily reports on self-hosted installs.
section: security
order: 4
updated: 2026-11-30
---

A new or upgraded Dewee installation starts at `local_only`. In stable v3.65.0, you can preview exactly what your workspace would contribute before choosing to share. This setting governs product reporting. Service health, billing and telemetry exports that you configured for yourself have separate controls.

## Levels

| Level | What it allows |
|---|---|
| `local_only` | Keeps product metrics in the runtime. You can still view or export local figures yourself. |
| `basic` | Counts completed root runs by outcome and errors by fixed code, grouped by UTC day, release and deployment kind. The aggregate report contains no user, workspace or install identifier. |
| `extended` | Adds feature-group counts and run-duration buckets. It also lets the platform operator view product activity for this workspace in Insights. |

All three levels exclude prompts, messages, file contents, names, credentials and free-text errors.

A workspace inherits the install default until someone selects a level for it. An explicit `local_only` choice stays in effect even if the default rises. The effective level is the lowest of the workspace choice (or inherited default), the install ceiling and the environment ceiling. For example, choosing `extended` under a `basic` ceiling permits only `basic`.

Lowering the level stops sharing the excluded detail and removes the derived data it no longer permits from the runtime. Raising it starts collection for the newly permitted detail from that moment. It never backfills a period when sharing was declined.

## Who can change it

In the customer console, open **Workspace → Usage data sharing**, check the **effective level** and preview the level you are considering. Previewing sends nothing and leaves the setting unchanged. The owner can save a choice, including `local_only` to stop sharing. Workspace admins can read and preview in the customer console.

Workspace admins using the runtime dashboard can open **Usage data sharing**. With equivalent runtime credentials, they can also use the CLI:

```bash
dewee metrics-sharing get --json
dewee metrics-sharing preview --level basic --days 7 --json
```

To save a choice, run `dewee metrics-sharing set <level>`, then read it back with `get`. Each change records the actor and time. The Gateway API exposes `GET /v1/metrics-sharing`, `GET /v1/metrics-sharing/preview?level=basic&days=7` and `PUT /v1/metrics-sharing` with a JSON body such as `{"level":"local_only"}`. Workspace MCP offers `metrics_sharing_read`, `metrics_sharing_preview` and `metrics_sharing_write` through its approval flow for workspace-admin operations.

## Reading the report

The report schema is `dewee.product_metrics.v1`. A finished root run counts once, including when it retried or delegated work. The technical error rate is `failed / (succeeded + failed)`. Cancelled and unknown outcomes have their own counts. A run that used several model calls still contributes one outcome.

Check `coverage.errors_supported` and `coverage.features_supported` before interpreting an empty list. On SQLite or with activity aggregation disabled, these counts are unavailable. A preview can also show a category as unavailable if the workspace has yet to collect it at the required level.

## Feature flags

An install operator with master scope can inspect the install default and ceiling with `dewee metrics-sharing install get --json`. To change either, use `dewee metrics-sharing install set --default-level <level>` or `--ceiling <level>`. The environment ceiling still applies.

| Setting | Effect in v3.65.0 |
|---|---|
| `DEWEE_APP_METRICS_SHARING=true` | Shows the customer console page for owners and admins. It is hidden by default. |
| `DEWEE_METRICS_SHARING_WRITE=true` | Enables changes on the runtime. With writes off, runtime reads still work and a write returns `409 feature_disabled`. Turning writes off preserves the effective level. |
| `DEWEE_METRICS_SHARING_CEILING` | Caps all workspaces. An unset value imposes no additional cap. An invalid value caps sharing at `local_only`. To stop product sharing install-wide, set it to `local_only`, restart each runtime replica and verify the effective level. |
| `DEWEE_DEPLOYMENT_KIND` | Labels the report as `shared_saas`, `cloud_dedicated`, `on_prem` or `self_install`. Other values appear as `unknown`. |

## Sending from a dedicated or self-hosted install

The hosted receiver accepts reports when its operator enables `DEWEE_APP_PRODUCT_METRICS_RECEIVER=true`. It returns 404 while disabled. Use a dedicated reporting credential beginning with `dpm_`. The sender rejects gateway tokens and operations keys.

A dedicated or self-hosted install can send an anonymous aggregate for a completed UTC day. The operator must enable `DEWEE_METRICS_REPORTING=true`, configure an HTTPS receiver in `DEWEE_METRICS_REPORT_URL` and supply its dedicated reporting credential through `DEWEE_METRICS_REPORT_TOKEN`. The first eligible day is the first full UTC day after enabling the sender. An empty report is skipped.

An authorized install operator can inspect the sender status and queued payload with `dewee metrics-sharing outbox --json`. Unset `DEWEE_METRICS_REPORTING` and restart the runtime to stop sending and discard pending batches.
