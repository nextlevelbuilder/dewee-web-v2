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
- Unmapped paths return `404` so broken inbound links can be identified. The retired search index `/pagefind/*` → `410`.
- `/manifest.json` maps to `/docs/markdown-manifest.json`. Legacy topic keys resolve to the current Markdown twin. Each content hash and token estimate is computed from the published Markdown.
- `/changelog.json` maps to the archived customer feed at `/changelog/legacy.json`. The archive preserves the entries published by the stable v3.65.0 legacy application. New releases use the Atom feed at `/changelog/feed.xml`.
- Any other method → `405` with `Allow: GET, HEAD`. Writes are never redirected to an HTML page.
- Browsers retain the fragment across a redirect that omits it. Verify matching heading IDs before switching the hostname. Links we
  control (README, apps, CLI) are rewritten to canonical URLs instead of relying on the redirect.

The interactive API console and its confirmation-nonce proxy are a separate worker
(`dewee-api-docs`, route `dewee.sh/api-docs*`). It is not part of the docs website and is unaffected.

## Check the release references and deep links

Run the following from the website checkout with a runtime checkout containing the stable tag declared in `src/content/facts.ts`.

```sh
pnpm docs:cli ../dewee --check
pnpm docs:mcp ../dewee --check
pnpm build
pnpm docs:legacy ../dewee
pnpm docs:legacy ../dewee --inventory
```

The CLI and Workspace MCP generators publish selected command syntax, read-tool input fields and permission scopes from the tagged commit. Drop `--check` to regenerate both languages, then review the diff. Gateway policy and feature availability apply at invocation time.

The legacy check compares the tagged Starlight collection and standalone Astro pages with the redirect map. It verifies that each cross-page Markdown fragment, each linked CLI command family and the DevBox availability fragment resolves to exactly one element in the rendered English and Vietnamese targets. The JSON inventory includes the tagged Markdown headings, customer changelog release IDs and locally linked fragments. For each it records which rendered languages preserve the ID. Inbound bookmarks from other sites require a separate traffic or backlink inventory.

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
| Operations and billing | `/ops/billing`, `/ops/security`, `/ops/troubleshooting` |
| Build with Dewee | `/api/ws`, `/api/event-triggers`, `/products/cli-credentials`, generated CLI reference |
| Runtime capabilities | `/capabilities/sandboxing`, `/capabilities/packages`, `/capabilities/resource-archives`, `/capabilities/decision-policies` |
| Router and providers | `/capabilities/atlas-cloud` |
| Console | `/products/rgd` |
| Advocates | `/products/advocates` (publish only once the programme is released) |
| Cookbook | `/guides/tutorials` |
