---
title: Tracing and observability
description: What dewee records for every agent run, how long traces are kept, how cost and usage are totalled, and how to read traces from the console, CLI, API or OTel.
section: concepts
order: 10
updated: 2026-11-30
---

Every agent run in dewee leaves a trace: a record of what the agent was asked, which models and tools it called, how long each step took, what it cost and how it ended. Traces are the first place to look when an answer is wrong, slow or expensive. They are written in the background, so recording them does not slow a run down.

## What a trace records

A trace covers one agent run. It stores:

- the agent, user, channel, session key and run ID;
- start and end time, duration, and a status of `running`, `completed`, `error` or `cancelled`;
- previews of the input and the final output;
- totals for input and output tokens, cost, model calls and tool calls;
- tags, such as `workflow` for a workflow run, and the team when the run is team work.

When one agent delegates to another, the delegate's run gets its own trace that points back through `parent_trace_id`, so you can follow a request across agents. If a cancelled run has not stopped after 3 seconds, its trace is marked `cancelled` anyway, so it is not left looking busy.

## Span types

A trace is made of spans, one for each step:

| Span type | Records |
|---|---|
| `agent` | The run as a whole; the run's other spans sit beneath it |
| `llm_call` | One model call, with the model, token counts, cost and finish reason |
| `tool_call` | One tool call, with the tool name, input, output and duration |
| `embedding` | An embedding request, for example during memory search |
| `event` | A point-in-time marker, such as `delivery.sent` or `delivery.failed` when a reply goes out to a channel |
| `workflow_node` | One attempt of a workflow node; an `agent` node's model and tool calls sit beneath it |

Token and cost totals on a trace are summed from `llm_call` spans only, so nothing is counted twice.

## Retention and previews

| Setting | Value |
|---|---|
| Retention | 7 days, after which traces and their spans are deleted |
| Pruning | Every 8 hours |
| Preview size | Up to 40,000 characters for each input or output |
| Verbose previews | Up to 200,000 characters, when an operator turns on verbose tracing |
| Span buffer | 1,000 spans, written to the database every 5 seconds |

Previews are cut at the limit, so a long prompt or tool result may be incomplete. Images in model input are replaced with a placeholder that gives their type and size. If a burst of activity fills the span buffer, the extra spans are dropped and a warning is logged.

## Cost and usage snapshots

Trace cost and usage caps look up the same price, starting with a tenant override, then `telemetry.model_pricing`, then the synced OpenRouter catalog. If any billable dimension is unpriced, `total_cost` is empty. Explicit zero input and output prices can describe a free model. Zero cache or reasoning rates in configuration mean no rate was supplied for those dimensions; the catalog can fill them in. A negative price is unknown. OpenAI-family totals can be lower because cached input is counted once.

On `llm_call`, `cost_provenance` is `estimated`, `reference` or `unknown`. `pricing_source` identifies `override`, `config`, `config+catalog` or `catalog`. Inspect `priced_coverage` (0–1), `cost_missing_dimensions`, `cost_micros` and `priced_model_id` when reconciling a total. Config completed by the catalog has `reference` provenance.

To inspect a separate request on a busy chat, use `dewee traces list --tag chat_concurrency:isolated`. The agent span's `chat_concurrency` records the decision and isolation. Its `chat_concurrency.writeback` event reports `written`, `skipped` or `failed` with a reason, without the message text.

For cost per successful task and the difference between an estimated outcome and an explicit rating, see [Measure the cost and outcome of agent runs](/docs/concepts/run-measurement).

At five minutes past every hour (UTC), a background worker rolls the previous hour into usage snapshots per agent, channel, provider and model. A snapshot holds requests, errors, unique users, tokens, cost, tool calls and average duration. Snapshots are not pruned with traces, so usage history outlives the 7-day trace window.

> [!CAUTION]
> `dewee usage snapshots rebuild --from <start> --to <end>` deletes the snapshots in that range and recomputes them from traces. For hours older than 7 days the traces are already gone, so a rebuild loses those totals.

## Reading traces

In the console, the **Traces** screen searches runs and opens each one as a redacted span tree with timing and token use. Credential values are replaced while readable keys and structured output are retained, including valid JSON nested in strings; see [Tools and permissions](/docs/concepts/tools-and-permissions). The same data is available over HTTP:

| Endpoint | Returns |
|---|---|
| `GET /v1/traces` | Traces, filtered and paged (50 per page by default) |
| `GET /v1/traces/{id}` | One trace with all its spans |
| `GET /v1/traces/{id}/export` | A gzipped trace tree with spans and child traces |
| `GET /v1/traces/follow` | Changes for one session or agent, for polling |
| `GET /v1/runs/{runID}/timeline` | The saved timeline of a run |

Filters cover text search, agent, user, session, status, channel, time range, token and tool-call ranges, and tool name.

```bash
dewee traces list --status error --limit 20
dewee traces list --agent support --tool <tool-name> --since 2026-09-24T00:00:00Z
dewee traces get <trace-id> -o json
dewee traces export <trace-id> --file trace.json.gz
dewee traces follow --session <session-key> --since 2026-09-25T01:00:00Z
dewee traces timeline <trace-id>
```

`list` returns up to 200 traces a page. To read traces on a remote gateway, pass `--server` and `--token`, or set `DEWEE_SERVER` and `DEWEE_API_KEY`. Explicit flags win.

An export includes the requested trace and up to 10 child levels. A deeper tree is refused with HTTP 422 and `trace_export_too_deep`; export a deeper sub-trace by its own ID. Cyclic parent links are refused with `trace_export_cycle` (a cycle beyond the depth limit can be reported as too deep). The CLI writes no file on refusal. Previously pruned child traces can still be absent. On an export refusal, the dashboard displays the reason.

A missing trace returns not found. A temporary storage error is a server error, not proof that the trace was deleted; retry when the service recovers. Failed export collection does not produce a successful download. Retry a download interrupted in transit.

```bash
dewee --server https://dewee.example.com --token <token> traces get <trace-id> -o json
```

**Semantic evaluation** is off by default. When an operator turns it on and adds a TypeSafe API key, finished traces are sent to that external classifier, with credentials and personal data redacted, and labelled with signals such as whether the task succeeded. The labels become extra `dewee traces list` filters, such as `--semantic-decision`, and never change how an agent runs. `dewee traces semantic config get` shows whether it is on and why. The classifier is Jev, the same model the [decision layer](/docs/concepts/decision-layer) uses.

Semantic evaluation diagnostics provide classified failure reasons and recovery hints, the configured evaluator model identity, and valid probabilities and counts. Some older diagnostic text is withheld when its provenance cannot be trusted. This does not change runtime outcomes or authorization; customer trace metadata retains its existing shape.

For example, a failed evaluation can include this excerpt in trace API output (other fields are omitted):

```json
{"status":"evaluation_failed","failure_reason":"rate_limited","attempts":1}
```

The failure is for the evaluation, not necessarily the underlying agent run. Inspect the fixed `failure_detail` hint when present; the response does not expose a raw provider error body. Historical untrusted model-version text is withheld, and unknown historical decision labels are grouped into a redacted bucket without discarding their probability mass or counts.

## Exporting to OpenTelemetry

Traces always go to dewee's own database. You can also send spans to an OTLP backend such as Jaeger, Grafana Tempo or Datadog. OpenTelemetry export is opt-in at build time: build with the `otel` tag, or build the Docker image with `ENABLE_OTEL=true`. Standard builds leave it out. Then turn it on in the `telemetry` section of the config:

| Key | Default | Meaning |
|---|---|---|
| `enabled` | `false` | Turns export on; an endpoint is also required |
| `endpoint` | None | For example `localhost:4317` for gRPC or `localhost:4318` for HTTP |
| `protocol` | `grpc` | `grpc` or `http` |
| `insecure` | `false` | Skips TLS, for local testing |
| `service_name` | `dewee-gateway` | The service name shown in your backend |
| `headers` | None | Extra headers, such as an auth token |

Spans are exported in batches of up to 100, every 5 seconds. The exporter is implemented but has not yet been validated in production.

## Related

- [Monitoring in the console](/docs/console/monitoring): the Traces screen and usage views.
- [Agent loop](/docs/concepts/agent-loop): the steps each span records.
- [Agent teams and delegation](/docs/concepts/agent-teams): following a request across agents.
- [Workflows](/docs/concepts/workflows): workflow runs and their node spans.
- [Decision layer](/docs/concepts/decision-layer): the `reflex.decision` and `intent.decision` spans, and semantic evaluation.
- [CLI reference](/docs/runtime/cli): all `dewee traces` and `dewee usage` commands.
