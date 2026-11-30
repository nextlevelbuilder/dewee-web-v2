---
title: Event triggers
description: Start agent work from GitHub labels or an MCP server event, test the rule, follow its dispatch and trace, and recover a paused or interrupted subscription.
section: api
order: 5
updated: 2026-11-30
---

Use an event trigger when Dewee should decide which incoming events deserve an agent run. A **source** receives events from one provider. A **rule** matches an event and names an agent and task. A **dispatch** records the decision and, if work starts, links to its trace. To call an agent directly from an application, see [Webhooks and MCP](/docs/api/webhooks-and-mcp).

A workspace owner or admin manages sources and rules. The gateway needs `GOCLAW_ENCRYPTION_KEY` to serve the management routes. Run `dewee triggers providers` to see what your gateway offers.

In the workspace console, open **Connect → Event triggers**. Use **Sources** to connect the provider, **Rules** to set the match and **Activity** to follow deliveries. Gateway admins can use the same tabs under **System → Event Triggers**.

## GitHub setup walkthrough

1. Create a source for the repositories it may receive events from. For example, run `dewee triggers sources create --provider github --name team-repo --repo example/project --credential-stdin`. Supply a repository-scoped GitHub credential through standard input. Dewee uses it to check the sender's repository permission. For a rule that posts comments, allow write access to issues or pull requests as appropriate.
2. In the repository's **Settings → Webhooks**, add the public gateway origin and the receiver path returned on creation. Choose `application/json`, enter the signing secret shown once, and subscribe to **Issues** and **Pull requests**. A ping returns HTTP 200. A label addition becomes `resource.label.added`; unrelated event types are ignored.
3. Create a rule for the label and an agent authorized for the repository:

```bash
dewee triggers rules create --source <source-id> --name "Summarize for triage" --event-type resource.label.added --subject-type issue --match "data.label == 'needs-summary'" --agent <agent-key> --task "Summarize the issue for the triage team" --on-complete source.comment
```

<strong id="security">A matching label alone cannot authorize a run.</strong> Dewee verifies the webhook signature, the source's repository list and the sender's permissions. Treat issue titles, descriptions and MCP event data as untrusted input. When rotating a GitHub source's signing secret, update the GitHub webhook with the newly issued value.

## Policy defaults

GitHub senders need triage, write, maintain or admin permission on the repository. Without a source credential, the rule needs an explicit `allowed_actors` list. Bot actors are denied by default. Each rule and resource allows ten dispatches per hour by default. Extra dispatches are skipped as `rate_limited`. Follow-up events share a conversation in `per_resource` mode. Choose `isolated` for a separate session per dispatch.

## Events from an MCP server

An eligible external server can wake a Dewee agent through the MCP Events extension. This provider ships **off by default**. The operator enables `GOCLAW_MCP_EVENTS_CLIENT_ENABLED=true`. Use an enabled, workspace-level Streamable HTTP server with Events support and an authenticated workspace connection where required. Servers with per-user-only credentials are excluded.

1. Run `dewee triggers mcp-events servers`, then `dewee triggers mcp-events catalog --mcp-server <server-id>`. Choose an event name, required arguments and a delivery mode listed for that event.
2. Create one source for the event. The example assumes the server offers `incident.created` with the `service` argument:

```bash
dewee triggers sources create --provider mcp_events --name incidents --mcp-server <server-id> --event incident.created --arg service=api --delivery webhook
```

3. For **webhook** delivery, the server must reach the gateway at its public HTTPS origin (`GOCLAW_PUBLIC_URL`). Dewee creates the signing secret, verifies the subscription and renews it. There is no secret to copy. For **poll** delivery, choose `--delivery poll`; the gateway contacts the server over HTTPS (or loopback) and needs no public receiver. The first poll starts at the current position. Later polls continue from the stored cursor, subject to the remote server's retention.
4. Create a rule with `--event-type mcp.event --subject-type mcp_event`. Its `--match` expression can read `data.event_name`, `data.event_id`, `data.timestamp` and the event's top-level data fields as strings. For example, use `data.event_name == 'incident.created'` and give the agent a task describing what to do with that incident.

The default limit is 120 events per hour per subscription (`max_events_per_hour`). Inspect the subscription state (`active`, `paused`, `failed` or `terminated`) and `last_error` when delivery stops. After fixing credentials or connectivity, run `dewee triggers sources refresh <source-id>`. A disabled source pauses deliveries. Enabling it resumes from the last cursor when the server supports replay. A remote termination disables the source until you enable it again. Gaps indicate events the provider could no longer deliver. Rotating a webhook subscription's secret refreshes it on the server; a failed rotation keeps the previous secret. Deleting a source also removes its rules, events and dispatches.

API clients can discover servers at `GET /v1/event-triggers/mcp-events/servers`, get the catalog at `GET /v1/event-triggers/mcp-events/catalog?server_id=<id>`, and retry via `POST /v1/event-triggers/sources/{id}/refresh`.

## Test a rule and follow the result

For the GitHub example, save this normalized event as `event.json`:

```json
{
  "event_type": "resource.label.added",
  "subject": {"type": "issue", "id": "issue-42", "scope": "example/project", "ref": "#42"},
  "actor": {"type": "external_user", "id": "example-user"},
  "data": {"label": "needs-summary"}
}
```

Run `dewee triggers rules test <rule-id> --event-file event.json`. The preview shows whether the rule matches and what it would queue or skip. It creates no dispatch. The live sender permission check, hourly budget and coalescing of repeated events apply to real deliveries.

Use `dewee triggers events list --source <source-id>` and `dewee triggers dispatches get <dispatch-id>` to inspect a real event, its outcome and its trace. Use `dewee traces get <trace-id>` or the console's [Traces view](/docs/concepts/tracing). A run interrupted by a restart may already have changed external state. Check the result before using `dewee triggers dispatches retry <dispatch-id>`. To stop new work, disable the rule or source. To stop existing queued or running work, use `dewee triggers dispatches cancel <dispatch-id>`.

## Troubleshooting

For a missing GitHub run, open **Settings → Webhooks → Recent Deliveries**. HTTP 401 means the signature failed. Check the secret. HTTP 404 means the source is disabled or unknown. Retry a 429 after traffic falls. For a 5xx or an outage, redeliver the failed delivery in GitHub. Dewee deduplicates previously stored deliveries. A 202 with `ignored` means the event type or action was outside the supported set.

If the event is present, read its reason under **Activity** or run `dewee triggers events get <event-id>`. Check the source's repository list for `repository_not_allowed`, the sender credential for `actor_unverified`, and the rule's actor list for `actor_not_allowed`. If an accepted event has no dispatch, check the rule's enabled status, subject type and match expression.

## API routes

Use the **Event Triggers** tag in the [API reference](https://dewee.sh/api-docs) for source and rule management, event and dispatch details, secret rotation, dry runs, cancellation and retry. Management list routes take `limit` (50 by default, up to 200) and `offset`. Continue until a page contains fewer results than requested.

## Send Dewee events to a client

[Workspace MCP](/docs/api/workspace-mcp) can also send `agent.run.completed` and `agent.run.failed` to an external client. This separate server feature is off by default and requires the workspace endpoint, `GOCLAW_MCP_EVENTS_SERVER_ENABLED=true` and the gateway encryption key. Discover the extension with `server/discover` and the event types with `events/list`. Subscribing requires an owner or admin, configuration consent and configuration writes enabled. Delivery uses signed webhooks. Revoking OAuth prevents new calls. To stop an existing subscription, find it with `dewee triggers mcp-events subscriptions` and run `dewee triggers mcp-events revoke <subscription-id>`. Allow up to 30 seconds for delivery workers to observe revocation.
