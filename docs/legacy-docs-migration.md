# Retiring docs.dewee.sh

`dewee.sh/docs` (EN) and `dewee.sh/vi/docs` (VI) are the only canonical public documentation for
Dewee. The Starlight app that served `docs.dewee.sh` (source: `apps/dewee-docs` in the dewee repo)
is frozen: no new content goes there, and its hostname becomes redirect infrastructure served by
this worker.

| Owner | Owns |
|---|---|
| `nextlevelbuilder/dewee-web-v2` | public docs content (EN + VI), navigation, search, `.md` twins, `llms.txt`, Docs MCP, docs proposals, the legacy-host redirects |
| `nextlevelbuilder/dewee` | runtime behaviour, internal docs and ADRs, OpenAPI spec, CLI command metadata (`scripts/ci/export_cli_docs.go`), MCP registries, release metadata, the API docs worker on `dewee.sh/api-docs*` |

## Migration map

The map is code, not prose: [`src/lib/legacy-docs-map.ts`](../src/lib/legacy-docs-map.ts). It lists
every legacy page and machine-readable asset with its canonical target and disposition
(`redirect`, `migrate`, `generated`, `retire`). `tests/legacy-docs-redirects.test.ts` fails when a
target does not exist in both languages, when a route is listed twice, or when site content links to
`docs.dewee.sh`. `pnpm docs:health` prints the pages whose unique content is still to migrate.

Behaviour on the legacy host (`src/lib/server/legacy-docs-redirect.ts`):

- `GET`/`HEAD` → `301` to the canonical page on `SITE_URL`, query string kept.
- `<page>.md` and `/index.md` → the canonical page's `.md` twin; `llms.txt`, `llms-full.txt`,
  sitemaps and `robots.txt` → their canonical equivalents; the OpenAPI file → `/api-docs/openapi.json`.
- Unknown paths → `/docs` (no inbound link dead-ends). The retired search index `/pagefind/*` → `410`.
- Any other method → `405` with `Allow: GET, HEAD`. Writes are never redirected to an HTML page.
- Fragments never reach the server, so `#anchor` links land on the top of the mapped page. Links we
  control (README, apps, CLI) are rewritten to canonical URLs instead of relying on the redirect.

The interactive API console and its confirmation-nonce proxy are a separate worker
(`dewee-api-docs`, route `dewee.sh/api-docs*`). It is not part of the docs website and is unaffected.

## Cutover (operator steps, needs owner approval)

The redirect code ships dark: it answers only when a request arrives with host `docs.dewee.sh`,
which today is still served by the Cloudflare Pages project `dewee-docs`.

1. Confirm the `migrate` pages that matter for inbound traffic have canonical content
   (`pnpm docs:health`), or accept the interim targets.
2. Remove the `docs.dewee.sh` custom domain from the Pages project `dewee-docs`.
3. Add `{ "pattern": "docs.dewee.sh", "custom_domain": true }` to the production `routes` in
   `wrangler.jsonc` and deploy through the normal `dev` → `main` promotion.
4. Smoke test: `curl -sI https://docs.dewee.sh/start/install/` → `301` to
   `https://dewee.sh/docs/get-started/self-install`; repeat for `/llms.txt`, `/index.md`,
   `/products/cli/?x=1`, and `curl -sI -X POST https://docs.dewee.sh/` → `405`.
5. Observe for at least two weeks (404s on dewee.sh, search console coverage) before removing
   `apps/dewee-docs` and its workflow (`.github/workflows/docs.yaml`) from the dewee repo. Keep the CLI
   exporter and OpenAPI validation.

**Rollback:** remove the `docs.dewee.sh` route from `wrangler.jsonc` and redeploy, then re-attach the
custom domain to the Pages project `dewee-docs`; its last deployment is still live there until the
project is deleted.

## Content still to migrate

Unique content is migrated topic by topic in focused PRs (EN + VI, verified against the released
build, flags and editions), never as a mechanical copy of all legacy pages. When a page lands, change
its entry in the map to `redirect` and point it at the new page. Grouped by journey:

| Journey | Legacy pages |
|---|---|
| Operations and billing | `/ops/billing`, `/ops/security`, `/ops/troubleshooting`, `/ops/usage-data-sharing` |
| Build with Dewee | `/api/ws`, `/api/event-triggers`, `/products/cli-credentials`, generated CLI reference |
| Agent collaboration | `/capabilities/team-rooms` |
| Runtime capabilities | `/capabilities/devbox`, `/capabilities/sandboxing`, `/capabilities/packages`, `/capabilities/vault`, `/capabilities/resource-archives`, `/capabilities/decision-policies` |
| Router and providers | `/products/router`, `/capabilities/atlas-cloud` |
| Console | `/products/rgd` |
| Advocates | `/products/advocates` (publish only once the programme is released) |
| Cookbook | `/guides/tutorials` |
