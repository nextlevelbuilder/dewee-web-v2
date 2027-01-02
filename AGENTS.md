# AGENTS.md

Instructions for AI agents (and humans) working on **dewee-web-v2**: the dewee.sh marketing
site, the public docs (`dewee.sh/docs`, `dewee.sh/vi/docs`) and the page builder. Read
`DESIGN.md` before touching UI and `REVIEW.md` before opening a pull request. The product-wide
rules these adapt live in the gateway repo's
[AGENTS.md](https://github.com/nextlevelbuilder/dewee/blob/dev/AGENTS.md).

## Product philosophy: Dewee owns the complexity

**Readers come to dewee.sh to solve their own problem, not to learn Dewee.** The site and docs
carry the complexity so a busy, non-technical owner never has to study internals first.

- **Plain language.** No jargon, internal names, UUIDs or table/field names in the main path;
  technical detail goes in a clearly marked reference or collapsed section.
- **Every guide ends in a working outcome.** A page states what the reader will have at the end
  and walks there without detours to another page, person or ticket.
- **Fastest path first.** Lead with the preset or default and the chat-first way ("ask your
  agent to …"), then CLI/MCP, then advanced options.
- **Four experiences, judged together:** **UX** (a visitor understands and starts in minutes),
  **CX** (an integrator finds one canonical contract), **AX** (agents read the site: every page
  has a `.md` twin, `llms.txt` / `llms-full.txt`, the docs MCP tools and WebMCP stay accurate
  and machine-readable), **DX** (a contributor finds one obvious way to build, test and ship).
- **Describe defaults accurately.** Every feature flag is on by default. The workspace owner
  or admin turns any flag on or off for their own workspace in CCP, the API, MCP, the `dewee`
  CLI and in chat, with its description and risk note shown; gateway-wide flags are toggled by
  the install's operator (on a self-hosted install, its owner). Device and page control
  (desktop Computer Use, extension page reading) is a user consent step, not a flag. Never tell a reader
  to open a ticket for something they can turn on themselves, and never promise one they
  cannot.

## Parity with the gateway

- **Docs track the real contracts.** CLI, REST/OpenAPI, MCP tools and release facts come from
  the dewee repo or a verified release, preferably through the generators (`pnpm docs:cli`,
  `docs:mcp`, `docs:mcp-catalog`, `releases:check`), not hand-copied.
- **Never document behaviour that does not exist.** Publish only released behaviour; mark beta,
  experimental and flag-required features as such. When the site and the product disagree,
  fix the doc or file an issue; do not describe intent as shipped.
- **Follow-ups arrive as `ai-handle` issues** filed here by the dewee repo for user-visible
  changes. Claim one like any other issue, verify against the gateway's released behaviour,
  and update EN and VI together.
- `dewee.sh/docs` (EN) and `dewee.sh/vi/docs` (VI) are the only canonical public docs; new
  pages go in `src/content/docs/{en,vi}/`. `docs.dewee.sh` is redirect-only: map every migrated
  legacy route in `src/lib/legacy-docs-map.ts` in the same PR (`docs/legacy-docs-migration.md`).
  `pnpm docs:health` reports parity, staleness and legacy content.

## Where things live

Pages in `src/pages/[...lang]/` (empty for EN, `vi`); copy in `src/content/` as `{ en, vi }`;
blocks in `src/components/blocks/`; worker-only code in `src/lib/server/`; the `dewee-web` CLI
in `cli/`; D1 migrations in `migrations/`; pre-registered A/B tests (hypothesis, sample size,
stopping rule, flag switch) in `docs/experiments/`; plans and reports in `plans/` (not shipped). Stack:
Astro on Cloudflare Workers (`src/worker.ts`, bindings in `wrangler.jsonc`), vanilla TS
islands, pnpm, Node ≥ 22.

Content platform (pages, posts, widgets, docs proposals, REST, MCP, OAuth, WebMCP, admin): the
owning code is `src/lib/blocks/` and `src/lib/server/{api,auth,mcp,pages,media,docs,post-widget-votes}/`; the REST
contract is `/api/v1/openapi.json`. Rules that bind it:

- One route table drives REST dispatch and the spec. Writes take an `Idempotency-Key`; admin
  browser calls send the session plus `X-CSRF-Token`; API keys never reach the browser, are
  shown once and stored hashed. Scopes are defined in `src/lib/server/auth/api-key-format.ts`.
  Only signed-in super-admins complete key creation. MCP proposals and previews expire after ten minutes.
- Widget answers (`src/lib/server/post-widget-votes/`) store a salted voter hash only, never
  the cookie or IP; survey results are visible in `/admin/widgets` and through explicitly scoped `widgets:read` MCP tools.
- Docs edits through the API open a branch and pull request, never a direct push. GitHub
  access comes only from worker secrets; without them the docs tools answer 503.
- A live demo (`src/content/live-demos.ts`) appears only when `/api/dewee/config` lists its
  agent, so adding the agent to the "Website chat" integration switches it on with no deploy;
  never point one at the advisor agent.
- To operate content (not code) with an agent, use `docs/skills/dewee-web-content/SKILL.md`.

## Commands

See `package.json` scripts. For anything touching the worker (chat, API, MCP, redirects, `.md`
twins) run `pnpm build && pnpm exec wrangler d1 migrations apply DB --local && pnpm exec
wrangler dev --port 4389 --var ENVIRONMENT:development`; outside production the sign-in code
is logged to the console when `RESEND_API_KEY` is unset. `pnpm dev` has no bindings. Before a PR: `pnpm test`, `pnpm check`, `pnpm build`. TypeScript
stays on 6.x (`astro check`); worker types shadow some DOM types; add bindings to
`src/env.d.ts` and `wrangler.jsonc` together.

## Conventions

- **Bilingual by default.** Every public page exists in EN and VI; paths are English and
  unprefixed, `localePath()` adds `/vi`.
- **Copy never lives in `.astro` files**; it goes in `src/content/pages/<page>.ts`.
- **Facts are verified** against the dewee repo, the changelog or `src/content/site.ts`. Never
  invent customers, metrics or testimonials. VI pricing uses `plansFor(locale)`; its rules are in `REVIEW.md` and `DESIGN.md`.
- **Tokens only** for colours, sizes and durations (`DESIGN.md`).
- kebab-case TS files, PascalCase Astro components; split at real boundaries.
- Comments explain *why*. Conventional commits; no plan IDs or ticket numbers in code or commits.

## Safety

- **This repo is public.** Never commit or print secrets, internal hostnames, tenant or account
  IDs, customer names or unreleased security details. Pipe secrets into `wrangler secret put`
  or `gh secret set` without echoing them; `.env` and `.dev.vars` stay ignored.
- **Never force-push, never `--no-verify`.**
- **Production boundary.** `main` deploys dewee.sh; it changes only through a reviewed PR from
  `dev`. Never deploy production by hand, run remote production migrations, or claim a
  release is live without evidence. Staging may be used freely.
- Super-admin rights come only from the server allowlist (`src/lib/server/auth/allowlist.ts`);
  do not widen it. Page-builder content is data: render it through `inlineMarkup()` and block
  components, never as raw HTML.

## Issues, branches and deploys

- **Claim before coding:** check assignees, labels, linked PRs and branches; then assign
  yourself and add `in progress`. If someone holds it, comment instead.
- **One lifecycle label at a time:** `in progress` → `blocked` (comment says what unblocks) →
  `in review` → `done` (PR open, findings resolved) → `shipped` (in `main`). New findings
  become new issues.
- Feature branch → PR into `dev` (deploys `staging.dewee.sh`) → PR `dev` → `main` (deploys
  `dewee.sh`). CI and deploy gates are owned by `.github/workflows/`: deploy jobs need
  `DEPLOY_ENABLED=true` and the Cloudflare secrets; `release-metadata.yml` fails when
  `FACTS.stableRelease` in `src/content/facts.ts` (see `docs/marketing-facts.md`) is behind the latest stable dewee release; set
  worker secrets per environment with `wrangler secret put [--env staging]`.

## Definition of done

Deployed to staging, checked in a real browser at 375, 768 and 1440 px in both themes and both
languages, and `REVIEW.md` passes.
