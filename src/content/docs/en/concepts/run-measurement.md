---
title: Measure the cost and outcome of agent runs
description: Measure model and routing costs, retries, cache usage and time to success for agent runs. Interpret estimated outcomes and unknown costs in your reports.
section: concepts
order: 20
updated: 2026-11-30
---

To compare the cost of completing a task across models or providers, measure finished root runs. Each measurement includes failed model calls, retries and child runs. Routing-decision costs appear separately and count toward the total. The report also includes cache read and write tokens.

## Enable measurement

Run measurement is off by default. On a PostgreSQL or Lite gateway, set `run_measurement.enabled` to `true` in the gateway configuration and restart. A background worker then derives measurements from traces. When disabled, `GET /v1/usage/runs` returns HTTP 404 with `feature_disabled`.

## Read a report

```bash
dewee usage runs --group-by model
dewee usage runs --agent-id <agent-uuid> --outcome failure --include-runs -o json
```

Use `--from` and `--to` to select an RFC 3339 time window by run end time (default 14 days). Filter by agent UUID, provider, model, route ID, channel or outcome. Use `--group-by agent|provider|model|route` to see the same measures for each group. The release also accepts `cohort` for experiment groups through `--group-by` or the API and MCP field `group_by`.

The authenticated API accepts the same filters at `GET /v1/usage/runs`. Use snake case for `agent_id`, `route_id`, `group_by` and `include_runs`. For example, `GET /v1/usage/runs?group_by=model&include_runs=true` returns a summary, groups and up to 200 recent run records. The summary covers the latest 1,000 matches by default. If `truncated` is true, narrow the window or raise `--limit` (maximum 10,000).

With Workspace MCP enabled, the `usage_runs` tool requires `customer.observability.read`. It reports runs across the authenticated workspace and accepts the same filters and JSON response shape as the API. If measurement is off, the tool stays discoverable but calling it returns `FEATURE_DISABLED`.

Check `summary.unpriced_runs` and, on each returned run, `unpriced_calls` and `decision_unpriced_calls`. A positive count means the full cost is unknown.

## Interpret the result

| Measure | How to read it |
|---|---|
| Success rate | Successful runs divided by successful plus failed runs. Pending and unknown outcomes stay out of the denominator. |
| Cost per successful task | All measured cost in the selection divided by the number of successes. Unpriced calls make the full cost unknown. The priced portion remains visible. |
| Time to success | Elapsed time from task start to the end of the successful attempt, including earlier attempts when linked. A single run without an earlier task start uses its own duration. The report shows p50 and p95. |

Success is an estimate. An error, timeout or cancellation counts as a failure. A resend, rephrase or correction from the same user within their next two turns in the same session and within 30 minutes also counts as failure. Otherwise the outcome stays pending until two turns arrive or 30 minutes pass, then counts as success. On PostgreSQL, an explicit rating overrides the estimate.

A scheduled run, webhook or run without recorded user input has no conversational signal and can be `unknown` (`no_signal`). A run still undecided after seven days is `unknown` (`expired`). To investigate a surprising outcome, look up its trace ID in [Tracing and observability](/docs/concepts/tracing).
