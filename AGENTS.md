# AGENTS.md

Instructions for AI agents (and humans) working on **dewee-web-v2**, the dewee.sh marketing
site, docs and page builder. Read `DESIGN.md` before touching UI and `REVIEW.md` before
opening a pull request.

## Stack

- **Astro 7** (`output: "server"`, pages opt in to `prerender = true`) on **Cloudflare Workers**
  via `@astrojs/cloudflare`. Custom worker entry: `src/worker.ts`.
- Cloudflare bindings (`wrangler.jsonc`): D1 `DB`, KV `KV` + `SESSION`, R2 `MEDIA` (served at
  `cdn.dewee.sh`), Durable Object `CHAT_ROOM`, static `ASSETS`, an hourly cron for the changelog sync and the daily chat digest.
- No UI framework on public pages. Islands are small vanilla TypeScript modules.
- Package manager: **pnpm**. Node ≥ 22.

## Map

| Path | What lives there |
|---|---|
| `src/pages/[...lang]/` | public pages; `[...lang]` is empty for EN and `vi` for Vietnamese |
| `src/content/` | all copy as `Bi<T>` (`{ en, vi }`); `pages/<page>.ts` per page |
| `src/components/blocks/` | reusable sections (also used by the page builder) |
| `src/components/layout/` | header, footer, SEO head, theme, cookie badge, page actions |
| `src/components/mascot/` | the ink-drop mascot |
| `src/i18n/` | locale helpers (`langPaths`, `localePath`, `pick`) and UI strings |
| `src/lib/` | shared helpers; `lib/server/` runs only in the worker |
| `src/styles/` | `tokens.css` (design tokens), `global.css` (utilities) |
| `src/lib/blocks/`, `src/lib/server/{api,auth,mcp,pages,media}/` | content platform (see below) |
| `cli/` | the `dewee-web` CLI |
| `migrations/` | D1 SQL migrations, applied in order |
| `public/` | static files served as-is |
| `plans/` | plans and reports (not shipped) |
| `docs/experiments/` | pre-registered A/B tests (e.g. `homepage-h1.md`: hypothesis, sample size, stopping rule, flag switch) |

## Content platform (API, MCP, CLI, WebMCP)

Pages at `/p/<slug>` and blog posts at `/blog/<slug>` are rows in D1, built from the registered
blocks. Everything else is code. `/developers` is the public guide.

| Surface | Where | Notes |
|---|---|---|
| Blocks | `src/lib/blocks/registry.ts` | the only block types the builder accepts; each has a schema |
| Post widgets | `src/lib/blocks/post-widgets/` | blocks with `contexts` incl. `post`, placed in `body_md` by `::widget{id="…"}`; one renderer for page, preview, RSS and `.md` (how to add one: `post-widget-registry.ts`) |
| Widget answers | `src/lib/server/post-widget-votes/` | Poll/Quiz/Survey forms post to `/api/post-widgets/vote`; `/api/post-widgets/results` gives aggregates; D1 `widget_responses` keeps a salted hash per voter, never the cookie or IP; survey results only in `/admin/widgets` |
| Page service | `src/lib/server/pages/` | validation, slugs, versions (stale writes get 409), revisions |
| Docs proposals | `src/lib/server/docs/` | `/docs` Markdown stays in Git: reads come from `DOCS_GITHUB_BASE` (default `dev`) and writes open a branch plus a pull request, never a direct push; checks shared with the build (`src/lib/docs-schema.ts`); stale `expected_sha` gets 409 |
| REST | `/api/v1/*`, spec at `/api/v1/openapi.json` | one route table drives both dispatch and the spec (`src/lib/server/api/`) |
| MCP | `POST /mcp` (JSON-RPC, streamable HTTP) | bearer API key, or OAuth 2.1 for connector clients (Claude, ChatGPT): discovery at `/.well-known/oauth-*`, DCR `/oauth/register` (10 per IP per hour), super-admin consent `/admin/oauth/authorize` (pick each scope; only the read scopes are ticked by default, the grant never exceeds the request), PKCE token `/oauth/token` (edge route), revoke at `/admin/connections`; clients, codes and tokens live in D1 (`src/lib/server/auth/oauth-*.ts`) and the hourly cron purges expired codes and tokens (registered clients are kept so a revoked connector can reconnect); `tools/list` shows only what the scopes allow; `search_docs` / `fetch_doc` read the deployed docs (`/docs/corpus.json`) with no scope, and a request with no credentials gets just those two (`?login` or calling any other tool answers 401 so OAuth clients sign in; `POST /mcp/docs` is kept as an alias) |
| CLI | `cli/` (`dewee-web`) | REST client plus an MCP stdio bridge (`dewee-web mcp`) |
| WebMCP | `src/components/webmcp/` | public tools on every page (read as Markdown, language, theme, chat); admin tools in `/admin` |
| Admin | `/admin` (noindex, English) | email code or Cloudflare Access; API keys, connected apps (OAuth grants), pages, posts, leads, widget answers, audit log |

- **Scopes:** `pages:read`, `pages:write`, `posts:read`, `posts:write`, `media:write`,
  `leads:read`, `docs:read`, `docs:write`. Keys are shown once, stored hashed, and only super-admins can create them.
- **Writes are idempotent** with an `Idempotency-Key` header. Admin browser calls send the session
  plus `X-CSRF-Token`; API keys never reach the browser.
- **Docs GitHub access** comes only from worker secrets: a GitHub App (`DOCS_GITHUB_APP_ID`,
  `DOCS_GITHUB_APP_INSTALLATION_ID`, `DOCS_GITHUB_APP_PRIVATE_KEY`; Contents and Pull requests
  read/write on this repo only) or a fine-grained `DOCS_GITHUB_TOKEN`. Without them the docs
  tools answer 503. `DOCS_GITHUB_REPO` / `DOCS_GITHUB_BASE` are plain vars in `wrangler.jsonc`.
- **Live demos** (`src/content/live-demos.ts`, `LiveDemo.astro`) swap a use case's sample chat for
  an inline sandbox conversation on `/` and `/use-cases/<slug>`. A demo appears only when
  `/api/dewee/config` lists its agent key, so it is switched on by adding that agent to the
  "Website chat" integration, not by a deploy. Never point a demo at the advisor agent.
- To operate content (not code) with an AI agent, use `docs/skills/dewee-web-content/SKILL.md`.
- Local run: `pnpm build && pnpm exec wrangler d1 migrations apply DB --local && pnpm exec wrangler dev --port 4389 --var ENVIRONMENT:development`.
  Outside production the sign-in code is logged to the console when `RESEND_API_KEY` is unset.

## Public documentation ownership

- **`dewee.sh/docs` (EN) and `dewee.sh/vi/docs` (VI) are the only canonical public docs.** All new
  public documentation goes into `src/content/docs/{en,vi}/` here, never into the dewee repo's
  retired `apps/dewee-docs` (docs.dewee.sh). The dewee repo stays the technical source (runtime, OpenAPI,
  CLI metadata, MCP registries, releases); generated references come from a verified release.
- `docs.dewee.sh` is redirect infrastructure only: `src/lib/legacy-docs-map.ts` maps every legacy
  route; see `docs/legacy-docs-migration.md` for dispositions, cutover and rollback. When a legacy
  topic is migrated, update its map entry in the same PR.
- Publish only released behaviour, and mark beta, experimental or flag-required features as such.
  Never copy private runbooks, internal operations, secrets or customer identifiers into public docs.
- `pnpm docs:health` reports EN/VI parity, stale pages and legacy content still to migrate.

## Commands

```bash
pnpm install
pnpm dev            # astro dev on :4388 (no worker bindings)
pnpm build          # production build into dist/
pnpm preview        # wrangler dev on :4389 with local D1/KV/R2/DO
pnpm check          # astro check (types)
pnpm test           # vitest (tests/**, src/**/*.test.ts)
pnpm build:staging  # build with the flattened staging config (CLOUDFLARE_ENV=staging)
pnpm docs:health    # docs parity, staleness and legacy-migration report
pnpm exec wrangler d1 migrations apply DB --local   # before `pnpm preview` if you use D1
```

Use `pnpm preview` for anything that touches the worker (chat, API, MCP, redirects, `.md` twins).
`astro build` writes the deploy config to `dist/server/wrangler.json` (staging when
`CLOUDFLARE_ENV=staging`), so a plain `wrangler deploy` after a build deploys the right worker;
`pnpm deploy:staging` / `pnpm deploy:production` do build → remote migrations → deploy.

### Toolchain notes

- **TypeScript stays on 6.x**: `astro check` does not support TypeScript 7 yet.
- **Worker types shadow some DOM types** (`@cloudflare/workers-types` is global). In client
  islands use `appendChild` instead of `append`, and treat `el.hidden` as `boolean | "until-found"`
  (compare with `!== false`).
- `env` from `"cloudflare:workers"` is typed by the global `Env` in `src/env.d.ts`; add new
  bindings or vars there and in `wrangler.jsonc` together.

## Conventions

- **Bilingual by default.** Every public page exists in EN and VI. Paths are English and
  unprefixed (`/features`); `localePath(locale, "/features")` adds `/vi`.
- **Copy never lives in `.astro` files.** Put it in `src/content/pages/<page>.ts`.
- **Facts are verified.** Numbers and claims come from the dewee repo, the changelog or
  `src/content/site.ts`. Never invent customers, metrics or testimonials.
- **VI pricing is Self-install and On-Premises only.** Use `plansFor(locale)`.
- **Tokens only.** No raw colours, sizes or durations in components (see `DESIGN.md`).
- Files are named in kebab-case for TS and PascalCase for Astro components. Keep files under
  about 200 lines and split when a real boundary appears.
- Comments explain *why*. Do not put plan IDs or ticket numbers in code or commits.
- Conventional commits (`feat:`, `fix:`, `refactor:`, …) with no AI attribution.

## Safety

- **Never print or commit secrets.** `.env` and `.dev.vars` are ignored. Pipe secrets into
  `wrangler secret put` or `gh secret set` without echoing them.
- Super-admin rights are limited to the four emails in the server allowlist. Do not widen it.
- Page-builder content is data. Render it through `inlineMarkup()` and block components, never as raw HTML.

## Issues and labels

Every issue you work on shows who owns it and where it is, so two people (or agents) never build
the same thing.

- **Claim before coding:** `gh issue edit <n> --add-assignee @me` and add `in progress`. First check
  the issue's assignees, labels, linked PRs and branches; if someone holds it, comment instead.
- **Keep exactly one lifecycle label** and remove the previous one at each step:

  | Label | When |
  |---|---|
  | `in progress` | Claimed; work under way |
  | `blocked` | Cannot continue; the latest comment says why and what unblocks it |
  | `in review` | Implementation done; reviewed in a fresh context |
  | `done` | PR open and review findings resolved; stays until the change reaches `main` |
  | `shipped` | Merged into `main` |

- **New findings become new issues**, assigned and labelled the same way if you take them on, not
  scope creep in the current PR.

## Branches and deploys

| Branch | Deploys to | How |
|---|---|---|
| `dev` | `staging.dewee.sh` (noindex) | GitHub Actions on push |
| `main` (protected) | `dewee.sh`, `www.dewee.sh` | GitHub Actions on push; PRs only |

Work on a feature branch, open a PR into `dev`, and promote `dev` to `main` with a PR.

CI (`.github/workflows/ci-deploy.yml`) runs `pnpm test`, `pnpm check` and `pnpm build` on every
PR and push. `.github/workflows/release-metadata.yml` runs `pnpm releases:check` daily
and on PRs that touch the release data; it fails when GitHub has a newer stable dewee release than
`FACTS.stableRelease`, without blocking unrelated PRs or deploys. Deploy steps (remote D1 migrations → `wrangler deploy` → smoke test of `/`, `/vi`,
`/index.md`) run only on pushes to `dev`/`main` when the repository variable
`DEPLOY_ENABLED=true` and the secrets `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` (the
account that owns dewee.sh) are set. Worker secrets (`DISCORD_WEBHOOK_URL`, `RESEND_API_KEY`,
`GITHUB_TOKEN`, …) are set once per environment with `wrangler secret put [--env staging]`.

## Definition of done

A change is done when it is deployed, checked in a real browser at 375, 768 and 1440 px in
both themes and both languages, and `REVIEW.md` passes.
