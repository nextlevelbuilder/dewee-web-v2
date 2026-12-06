---
title: Memory and knowledge vault
description: How dewee agents remember across sessions, how memory is searched and consolidated, and how the knowledge vault and graph organise what agents know.
section: concepts
order: 6
updated: 2026-12-01
---

A dewee agent remembers in layers: the conversation in front of it, summaries of past sessions, and a knowledge graph of the people and things it has learned about. The knowledge vault sits on top, linking documents together and searching every layer at once. All of it is scoped to the tenant and the agent, and usually to the user as well.

## <span id="3-tier-memory-architecture">Three tiers of memory</span>

| Tier | What it holds | How long it lasts |
|---|---|---|
| Working (L0) | The current session's messages | Until compaction summarises them |
| Episodic (L1) | A summary of each finished session, with a short abstract and key topics | 90 days by default (`episodic_ttl_days`) |
| Semantic (L2) | A knowledge graph of entities and the relations between them | Until a fact is superseded |

A session summary stops being recalled the moment it expires, in every search and in automatic recall. A background job deletes expired summaries for every tenant a few minutes after the gateway starts and then every 6 hours.

Each agent also has memory files: `MEMORY.md` and anything under `memory/`. Just before a session's history is compacted, the agent gets one short turn (up to 5 iterations, 90 seconds) to save durable notes to `memory/YYYY-MM-DD.md`.

## Searching memory

Memory files are split into chunks of up to 1,000 characters and indexed for full-text and vector search. Scores are blended 0.7 vector and 0.3 full-text. A user's own memory gets a 1.2× boost over agent-wide memory and wins when both hold the same passage.

| Tool | What it does |
|---|---|
| `memory_search` | Searches memory files and past session summaries, returning snippets with their path and lines |
| `memory_get` | Reads only the lines it needs from a memory file |
| `memory_expand` | Loads the full summary of a past session by ID |

The system prompt only tells the agent to use the memory tools it can actually call. If a tool profile or deny rule removes `memory_search`, the memory recall instructions are left out, and `memory_get` or `memory_expand` are only mentioned when they are allowed too.

Agents also get relevant memory without asking. Before each turn, dewee checks the user's message against past session summaries and adds up to 5 abstracts that score at least 0.3 to the system prompt, within about 200 tokens. Tune it with `auto_inject_enabled`, `auto_inject_threshold` and `auto_inject_max_tokens`. When retrieval admission is active, knowledge vault documents and graph entities compete for the same slots, even on a turn where no past session matches.

On Lite (SQLite), `auto_inject_threshold` filters summaries by the share of question terms that match. The default 0.3 means roughly a third of the terms. Fillers and stop words are ignored, case is folded and Chinese, Japanese, Korean and Thai text uses overlapping two-character pieces. Recent turns help rank follow-ups. A threshold near 1 leaves few matches. Sharing memory (`share_memory`) and sharing the graph (`share_kg`) are independent. An agent that shares only memory still retrieves graph entities in the user's own scope.

To measure whether more recall would help after a tool returns, set the agent's `memory_config.associative_recall` to `{"mode":"shadow","max_probes_per_run":2,"timeout_ms":1500}`. Shadow probes reuse the turn's tenant, agent and user scope. They record content-free `memory.associative_recall.<outcome>` traces for hits, empty results, skips, errors, timeouts and cancellations. They leave the prompt, reply and stored memories unchanged. The default mode is `off`. Shadow accepts 1–4 probes and a 200–5,000 ms timeout. In stable v3.65.0, active recall requires both agent mode `active` and installation-wide operator opt-in. The operator can set the feature flag or use `DEWEE_ASSOCIATIVE_RECALL_ENABLE=1` as its default. The feature flag overrides that default. The kill switch `DEWEE_ASSOCIATIVE_RECALL_KILL` takes precedence over both.

## Consolidation

When a run completes, background workers turn it into long-term memory. Consolidation is on by default (`consolidation_enabled`).

1. **Episodic.** Summarises the session, reusing the compaction summary when there is one, and writes an abstract of about 50 tokens.
2. **Semantic.** Extracts entities and relations from the summary into the knowledge graph.
3. **Dedup.** Merges entities that embeddings show to be the same thing.
4. **Dreaming.** Waits 10 minutes after new summaries arrive, then synthesises a batch of summaries (10 by default) into longer-term knowledge. Each batch becomes its own memory document under `_system/dreaming/`, which records the exact session summaries it came from, so two batches on the same day never overwrite each other. The summaries are marked as consolidated only after the document is saved and searchable; if either step fails, the batch is retried later.

Set `DEWEE_EPISODIC_SCREEN=1` to screen **new** episode summaries during consolidation. Eligible summaries use one background model call. Flagged episodes stay out of recall, existing episodes are untouched and a failed model call lets normal consolidation continue. Screening is off by default.

With learned facts active, ask “What have you learned?” in a direct conversation. The agent's `memory_fact` tool can `list` facts you may see. Groups receive only eligible shared facts. If private facts were omitted or the list was truncated, the tool marks the result partial. Listing is unavailable in customer conversations.

### Fact corrections

From Gateway v3.66.0, set an agent's `memory_config.facts.corrections` to record who replaced which fact value, why and from when. It is off by default. List the records with `dewee memory facts corrections --agent <agent>` or `GET /v1/agents/{id}/memory/facts/corrections`; the workspace MCP op `memory_fact_corrections` lists a user's own. While it is on, an operator who accepts a disputed value that replaces the current one is recorded, so that accept needs a credential bound to a person; a gateway token without a user gets 403. The `memory_fact` tool can also take an `evidence` handle from `vault_search`. Such a fact is shown by `memory_search` and the fact list only to runs that may read the cited document, and is never injected automatically.

## Group chats and passive channel memory

In a Telegram group, memory and workspace files belong to the group, so every member builds on the same context. Permission checks, audit entries and ownership still follow the individual sender.

Passive channel memory lets an agent learn from group conversation that was not addressed to it. A channel admin turns it on per channel instance in `passive_memory`.

| Setting | Default |
|---|---|
| `enabled` | Off |
| `review_mode` | On, so extracted items wait in a review queue |
| `interval_minutes` | 360 (15 to 10,080) |
| `message_cap` / `min_messages` | 100 per run, and at least 5 new messages |
| `allowed_types` | people, projects, decisions, todos, preferences, events |
| Scope | Group chats only |

Messages are redacted before extraction: secrets, tokens, connection strings, payment-like numbers, email addresses, phone numbers, and any users or patterns you exclude. Approved items become session summaries and reach the knowledge graph the same way as session memory.

## <span id="knowledge-vault">The knowledge vault</span>

The vault, shown in the console as **Knowledge Base**, is a registry of documents. It keeps each document's path, title, type, hash and embedding; the content stays in the file.

| Scope | Visible to |
|---|---|
| `personal` | The owning agent |
| `team` | Members of one agent team |
| `shared` | Every agent in the tenant |
| `custom` | A scope you define |

An agent sees its own documents and shared ones, plus team documents when it works for that team.

**Wikilinks.** Writing `[[notes/pricing.md]]` or `[[SOUL.md|persona]]` in a document creates a link, and the target records a backlink. `.md` is added when missing, and a target is matched by exact path, then by file name. You can also link documents yourself:

```bash
dewee vault search --query "renewal terms" --agent <agent-id>
dewee vault link create --from <doc-id> --to <doc-id>
```

**Agent tools.** `vault_search` queries vault documents, session summaries and graph entities in parallel, weighted 0.4, 0.3 and 0.3, and returns 10 results by default. `vault_read` returns a document's full text by ID, including shared and team documents outside the agent's workspace, up to 500,000 bytes by default. There is no agent tool for creating links.

**Saved documents (v3.65.0).** Use `vault_search` to find a document and `vault_read` to read its text. By default, a private document is available only to its verified owner in a direct chat. Ordinary file tools cannot browse, edit, send or share files in the vault store. For a saved image, PDF or audio file, a supported media tool can open the current version when the run has `vault_read` permission, the viewer can read the document and the path is in the run's allowed workspace.

The vault keeps saved files outside tenant workspaces. The Docker sandbox isolates tenant commands from the store, as does Linux host confinement with Landlock ABI 3 or later. On a host without confinement, the gateway refuses **new tenant shell commands** once **any** tenant or master store contains saved documents. Previously started processes can continue. On these hosts master commands are trusted. Use the Docker sandbox for shell-enabled agents that need isolation.

When upgrading from an earlier store layout, stop all replicas running the old version and mount every tenant volume before starting the new gateway. It migrates the old stores at startup.

### Search inside a document

In v3.65.0, keyword search indexes text, Markdown, PDF text layers, DOCX, XLSX and PPTX without an LLM. Results can include a `snippet` around the matching passage, with the page or slide when known. `vault_search` can cite that passage. `vault_read` can return the extracted text of indexed PDF and Office files. PostgreSQL can also search passages by meaning with an embedding provider. Lite matches terms and gives exact phrases priority.

Extraction limits are 50 MiB on disk, 500 pages, 5,000 rows per spreadsheet sheet, 60 seconds and 2 MB of extracted text. Private documents are indexed for the owner's permitted viewer and receive no generated summary or document links. Optional OCR sends scanned PDFs and images to the workspace's document-reading provider and consumes usage. It is off by default. Set `GOCLAW_VAULT_OCR=true` (or `vault.ocr`) and restart to enable it.

Upload a document with `dewee vault upload --file ./guide.pdf`, then run **Vault → Rescan** or `dewee vault rescan` to index existing documents. Use `dewee vault search --query "renewal terms"` to find a passage and `dewee vault get <doc-id>` to inspect **Index**. `GET /v1/vault/documents/{docID}` exposes `index_status` (`not_attempted`, `extracting`, `indexed`, `extract_failed`, `index_failed` or `stale`) and `index_error`. For example, `no_text_layer` means ordinary PDF extraction found no text. Once a changed file is detected, its old passages stop matching while the new version is indexed.

A document outside the viewer's access appears missing. `vault_read` reports “document not found”, and a document read over HTTP returns 404.

### Open a citation

With `vault.evidence_handles` or `GOCLAW_VAULT_EVIDENCE_HANDLES=true` enabled at restart, a matching passage can include an `ev1_` handle. In chat, `vault_read` can use that handle or read one page by document ID. An authorized runtime operator can use **Vault → Open a citation**, `dewee vault evidence <handle> --context 1` (optionally `--agent <id>`), or `GET /v1/vault/evidence/{handle}`. One neighbouring passage on each side is the default, up to three on each side.

Each open rechecks access. A current accessible passage is `resolved` (200), a malformed handle is `invalid` (400), an unreadable or missing document is `not_found` (404), and changed evidence is `stale` (409). Search again for a current citation. The HTTP endpoint requires runtime operator access. Private citations are opened in the owner's eligible conversation.

#### Open a citation in chat

When evidence handles are enabled, a workspace member with Vault read access can select **Source** on a citation in chat. In the customer console, you can also open **Knowledge Base → Open a citation** and paste the handle. Access is checked every time. If the citation is stale, ask the agent to find the source again. If it is unavailable, check the Vault permission and feature setting. A passage withheld by the console stays hidden. Available from v3.66.0. On earlier releases, use the CLI/API above.

### Choose the audience for a new document

The changes below are available from Gateway v3.66.0. When creating or importing a Vault document, choose who can read it. Pick an agent for **Personal**, a team for **Team**, or **Shared** for the workspace. For a document imported earlier with too broad an audience, an admin can inspect candidates with `dewee vault import-review list` and check `dewee vault import-review reclassify --help` for the required options, then run `reclassify` for one document at a time. Check the document and its intended readers, supply a reason and confirm before applying the change. The review only shows documents the caller is authorized to see.

## <span id="knowledge-graph">The knowledge graph</span>

The graph holds entities such as people, organisations, projects, tasks and locations, and the relations between them. Each fact carries a validity window (`valid_from`, `valid_until`), so an outdated fact is closed instead of deleted. Each entity has at most one current version; an update changes that version in place. Agents query it with `knowledge_graph_search`, which suits multi-hop questions such as who works on which project.

```bash
dewee kg entities --agent <agent-id> --query "Acme"
dewee kg traverse --agent <agent-id> --entity <entity-id> --depth 2
dewee kg extract --agent <agent-id> --file ./meeting-notes.md --provider <provider> --model <model>
dewee kg dedup scan --agent <agent-id>
```

Manual extraction keeps entities with confidence of at least 0.75, and the dedup scan flags pairs at 0.90 similarity or above for you to merge or dismiss. The console's graph view is in beta. Per agent, `knowledge_graph_enabled` and `knowledge_vault_enabled` in `other_config` are on by default.

Batch writes (vault bulk upload, graph ingest, memory batch upsert) fail as a whole on the first invalid ID.

## Storage and editions

| | Standard (PostgreSQL) | Lite (SQLite) |
|---|---|---|
| Memory and vault search | Full-text and vector (pgvector) | Keyword only |
| Episodic memory and vault | Yes | Yes |
| Knowledge graph | Yes | Off in the Lite edition |

Vector search also needs an embedding provider. Without one, search falls back to full-text.

## Related

- [Look up product knowledge for your build](/docs/resources/product-knowledge).

- [Memory and knowledge in the console](/docs/console/memory-and-knowledge): browsing memory, the Knowledge Base and the graph.
- [The agent loop](/docs/concepts/agent-loop): compaction and how the prompt is built.
- [Providers, fallback and reasoning](/docs/concepts/providers-and-routing): embedding providers.
- [Multi-tenant isolation](/docs/concepts/multi-tenancy): how memory stays inside a tenant.
- [CLI reference](/docs/runtime/cli): all `dewee memory`, `dewee vault` and `dewee kg` commands.
