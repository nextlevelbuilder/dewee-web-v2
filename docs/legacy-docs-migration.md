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

- `GET`/`HEAD` redirect to the canonical page on `SITE_URL` and retain the query string. A trial uses `302` with `Cache-Control: no-store`. Only `LEGACY_DOCS_REDIRECT_MODE=permanent` enables cacheable `301` redirects.
- `<page>.md` and `/index.md` → the canonical page's `.md` twin; `llms.txt`, `llms-full.txt`,
  sitemaps and `robots.txt` → their canonical equivalents. OpenAPI GET goes to `/api-docs/openapi.json`. The canonical API Worker currently answers HEAD with 404. HEAD on the exact legacy spec path therefore uses a temporary redirect to the same public file on `dewee-docs.pages.dev`. Both methods preserve the query. Keep that Pages asset until the canonical endpoint also passes HEAD. [API Worker follow-up](https://github.com/nextlevelbuilder/dewee/issues/3289)
- Unmapped paths return `404` so broken inbound links can be identified. The Worker returns `410` for the retired search index. During the trial, a more-specific zone route keeps the original index on Pages for cached legacy documents.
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

The legacy check compares the tagged Starlight collection and standalone Astro pages with the redirect map. It requires a unique element in each rendered language for every cross-page link, every linked CLI command family and all 196 published non-CLI headings. The JSON inventory includes the tagged Markdown headings, customer changelog release IDs and locally linked fragments. For each it records which rendered languages preserve the ID. Server-rendered changelog targets are flagged for a separate live check. Inbound bookmarks from other sites require a separate traffic or backlink inventory.

## Cutover (operator steps, needs owner approval)

The redirect code ships dark: it answers only when a request arrives with host `docs.dewee.sh`,
which today is still served by the Cloudflare Pages project `dewee-docs`.

Old non-CLI bookmarks land on the matching section when the canonical page has one. For the remaining sections, visiting the fragment reveals a keyboard-accessible link to the original English heading on the [pinned v3.65.0 Pages deployment](https://6a40eb67.dewee-docs.pages.dev/). The link works with JavaScript disabled. When two old pages shared the same bookmark on a combined destination, the notice names both. Keep this deployment available after detaching the legacy custom domain. The referral program and deployment environment bookmarks lead to current public guidance.

**CLI archive.** The dark redirect maps both legacy HTML spellings of `/products/cli` to `/archive/cli/v3-65-0`. Its Markdown twin maps to the versioned Markdown twin. Both languages retain all 2,183 original IDs and 989 command entries. The usual CLI guide remains at `/docs/runtime/cli`. The archive uses the English command schema in both languages. It retains syntax, short summaries and flag names and types. Examples use local help or selected lookups without literal identifiers. The archive omits source scripts, original flag defaults and deployment-specific examples.

The successful runtime [stable docs build](https://github.com/nextlevelbuilder/dewee/actions/runs/45868274785) published the [immutable CLI artifact](https://6a40eb67.dewee-docs.pages.dev/products/cli/) and [Markdown twin](https://6a40eb67.dewee-docs.pages.dev/products/cli.md). Download the two files to a temporary directory and run `node scripts/archive-cli-release.mjs <public-html> <public-markdown> --check`. The script verifies both SHA-256 digests before reading any fields and compares the reviewed result with the checked-in snapshot. The build checks every heading in both rendered HTML pages and Markdown twins.

### Prove the route and its rollback

During the trial, retain two more-specific zone routes without an assigned Worker:
`docs.dewee.sh/_astro/*` and `docs.dewee.sh/pagefind/*`. Cloudflare lets these requests
continue to the existing Pages origin. Cached pages need their original same-origin scripts,
CSS, logo and search files. The November 30 preflight found requests in both directories.
Create the exceptions before attaching the wildcard, and keep them out of the website
Worker's Wrangler routes, which assign a script. Verify the original asset bodies and MIME
types, including with query strings, after each deployment. To roll back, remove the website
wildcard first and verify direct Pages responses before removing the two trial exceptions.

After a local production build, run `pnpm exec wrangler dev --local --port 4412 --local-upstream docs.dewee.sh` and request `http://127.0.0.1:4412/start/install.md` to exercise the legacy hostname handler. The local upstream sets the request hostname for the Worker. Stop the preview before running another test on that port.

1. Read the current Cloudflare zone configuration. On 30 November 2026, `docs.dewee.sh` had a proxied CNAME to `dewee-docs.pages.dev` and an active Pages custom domain on project `dewee-docs`. No Workers route covered the docs hostname. The separate `dewee.sh/api-docs*` route served the API console. Record the current Pages production deployment ID, immutable deployment URL, DNS record, custom domain status and matching route patterns privately before the change. Confirm the hostname and the Pages origin both serve the installation guide, CLI Markdown and OpenAPI metadata.
2. Deploy the reviewed website Worker with the default trial behavior through the normal release process. Keep the Pages project, its production deployment, custom domain and CNAME active. Cloudflare routes run in front of an existing proxied hostname. A Worker Custom Domain would instead make the Worker the origin and conflicts with the Pages CNAME. [Cloudflare route precedence](https://developers.cloudflare.com/workers/configuration/routing/routes/) · [Cloudflare Custom Domain requirements](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)
3. With owner approval, attach one exact production **zone route** to the existing website Worker, for example `{"pattern":"docs.dewee.sh/start/install.md","zone_name":"dewee.sh"}`. Record the route ID and ensure the same pattern is represented in the production Wrangler configuration for as long as it should remain active. Test this exact URL without a query. Both GET and HEAD must return 302 with `no-store` and the canonical Markdown destination. Follow each redirect to 200 and verify the media type. Adjacent `/start/install/` must still serve the old HTML directly.
4. Remove that one route and confirm both GET and HEAD of the same Markdown URL again return 200 directly from Pages. The production DNS and Pages custom-domain records should match the saved baseline. Record the observed responses and time. A local Worker run verifies response handling; this public rehearsal verifies Cloudflare actually switches back to Pages.
5. Once the CLI archive, its fragments, the release references and the machine representations below have passed on production, obtain owner approval for `{"pattern":"docs.dewee.sh/*","zone_name":"dewee.sh"}` in the production routes of the website Worker. Publish through the normal reviewed deployment and keep the trial mode active. The host wildcard covers paths on this hostname only. Do not change the apex API Worker or its nonce and proxy handlers.

### Verify the full-host trial

| Request on the legacy host | Acceptance |
|---|---|
| `GET` and `HEAD /start/install/?x=1`, `/index.md` and the CLI Markdown twin | 302, `no-store`, original query retained, HTML or Markdown at the final URL as appropriate. Check representative CLI deep links in a browser. |
| `/manifest.json` and `/changelog.json` | GET and HEAD reach JSON. Compare the 47 legacy topic keys and validate their Markdown targets. The archived release entries match the old JSON. |
| `/openapi/dewee.openapi.3.1.json?x=1` | GET reaches the canonical JSON spec. HEAD reaches the retained Pages JSON asset with status 200 and an empty body. Compare the two GET representations as parsed OpenAPI documents. |
| `/llms.txt`, `/llms-full.txt`, `/robots.txt`, `/changelog.md` and the three sitemap aliases | GET and HEAD reach the corresponding text, Markdown or XML representations from the migration map. |
| A missing article, a published `/pagefind/` asset and POST to a legacy docs path | 404, direct 200 from Pages during the trial, and 405 respectively. The 405 includes `Allow: GET, HEAD` and no redirect. |

On regression, remove only the site Worker route for this hostname and reconcile the reviewed configuration so a later deploy cannot restore it. Recheck Pages 200 for HTML, Markdown, JSON and the saved deep links, plus the unchanged apex API console. If the Pages deployment itself changed, compare it with the recorded immutable deployment before considering a Pages rollback.

After the successful trial the owner can promote the setting to `permanent` and repeat the checks, expecting 301 for ordinary redirects. Permanent redirects are cacheable for 24 hours and existing browser caches can outlast a route removal. Observe legacy-host 404s, canonical traffic and search coverage for at least two weeks before retiring the old hostname configuration or build workflow. Keep the `dewee-docs` Pages project and its pinned `6a40eb67` deployment online while the canonical pages link to its 158 archived sections per language. Before removing the deployment or project, replace every archive link and verify all 196 released fragments in both languages against the replacement, including the server-rendered changelog. Project retirement also requires a verified replacement for the legacy OpenAPI HEAD fallback. Preserve the independently owned API Docs Worker, its deployment and its interactive proxy tests.

## Migration coverage

The route map links every legacy topic to its canonical destination. Run `pnpm docs:health` to check bilingual coverage and count any entries marked for migration. The [CLI guide](https://dewee.sh/docs/runtime/cli) indexes the generated reference for the stable release.

The former Advocates page now leads to the personal account connection guide, including the old self-hosted and personal-grant section anchors. Hosted enrollment, public offers and payout availability remain subject to the separate program rollout tracked in [#186](https://github.com/nextlevelbuilder/dewee-web-v2/issues/186).
