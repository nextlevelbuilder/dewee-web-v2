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

The legacy check compares the tagged Starlight collection and standalone Astro pages with the redirect map. It requires a unique element in each rendered language for every cross-page link, every linked CLI command family, the DevBox availability link and the event-trigger security link. The JSON inventory includes the tagged Markdown headings, customer changelog release IDs and locally linked fragments. For each it records which rendered languages preserve the ID. Server-rendered changelog targets are flagged for a separate live check. Inbound bookmarks from other sites require a separate traffic or backlink inventory.

## Cutover (operator steps, needs owner approval)

The redirect code ships dark: it answers only when a request arrives with host `docs.dewee.sh`,
which today is still served by the Cloudflare Pages project `dewee-docs`.

**CLI deep links block a whole-host switch.** At v3.65.0 the source has 2,183 CLI heading IDs. The canonical CLI guide retains the 78 command and subcommand IDs that the legacy articles link to. The other 2,105 headings lack a matching section there. HTTP requests omit the fragment, so the edge cannot distinguish a working command link from an unresolved one.

Keep the legacy Pages project serving its current domain while this gap exists. To cut over in stages, first prove a page-level exception on a preview hostname: legacy HTML requests for both `/products/cli` and `/products/cli/` must reach a stable, reviewed copy of the CLI reference that serves the original sections. The CLI Markdown twin must continue to return Markdown. An archive must be tied to a release and digest, with examples and defaults reviewed for sensitive data. Verify its rendered IDs against the full inventory and open representative deep links in a browser before changing domain ownership. The current Worker route has no archive exception.

Before any approved switch record the active Pages deployment ID, its immutable deployment URL and the current domain binding. Keep that deployment and project available. If the CLI, its Markdown twin or another smoke check fails, remove the new Worker's custom-domain binding, restore the hostname to the recorded Pages project and restore the recorded deployment as its production version. Verify the restored HTML and Markdown on the legacy hostname, including a command-family fragment and a deep subcommand fragment in a browser.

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

## Migration coverage

The route map links every legacy topic to its canonical destination. Run `pnpm docs:health` to check bilingual coverage and count any entries marked for migration. The [CLI guide](https://dewee.sh/docs/runtime/cli) indexes the generated reference for the stable release.

The former Advocates page now leads to the personal account connection guide, including the old self-hosted and personal-grant section anchors. Hosted enrollment, public offers and payout availability remain subject to the separate program rollout tracked in [#186](https://github.com/nextlevelbuilder/dewee-web-v2/issues/186).
