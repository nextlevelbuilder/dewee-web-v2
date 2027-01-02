/**
 * MCP tools for dewee.sh content: the same services as the REST API, exposed to agents.
 * A tool only appears in tools/list when the caller's API key has the scope it needs.
 */
import { z } from "zod";
import writingGuide from "../../../../docs/skills/dewee-blog-writing/SKILL.md?raw";
import { POST_WIDGETS_HELP } from "../../blocks/post-widgets/widget-directives";
import { blockJsonSchema, listBlocks } from "../../blocks/registry";
import { notFound } from "../api/api-errors";
import { leadsQuerySchema, listLeads } from "../api/leads-query";
import { requireScope } from "../auth/request-auth";
import { mediaJsonBody, uploadFromJson } from "../media/media-upload";
import { getPage, listPages, listQuerySchema } from "../pages/page-queries";
import { listRevisions, restoreRevision } from "../pages/page-revisions";
import { createPageInput, kindSchema, updatePageInput, type PageKind } from "../pages/page-schema";
import { changeStatus, createPage, updatePage } from "../pages/page-service";
import { DOCS_MCP_TOOLS } from "../docs/docs-mcp-tools";
import { PUBLIC_DOCS_TOOLS } from "../docs/public-docs-mcp-tools";
import type { McpServer } from "./json-rpc";
import { adminTools } from "./mcp-admin-tools";
import { getRevisionTool, lifecycleTools, statusInput } from "./mcp-lifecycle-tools";
import { has, idField, lookupLocale, refInput, resolveId, scopeFor, type McpCtx, type Tool } from "./mcp-tool-kit";

export type { McpCtx } from "./mcp-tool-kit";

const getInput = refInput.extend({ kind: kindSchema.default("page").describe("page (default) or post.") }).strict();
const updateInput = z.object({ id: idField, lookup_locale: lookupLocale, ...updatePageInput.shape }).strict();

function contentTools(kind: PageKind): Tool[] {
  const read = scopeFor(kind, "read");
  const write = scopeFor(kind, "write");
  const noun = kind === "page" ? "custom page" : "blog post";
  const tools: Tool[] = [
    {
      name: `list_${kind}s`,
      title: `List ${kind}s`,
      description: `List or search ${noun}s (newest first). Filters: locale, status, q (text search), tag. Listings omit blocks and body_md; use get_page${kind === "post" ? " with kind post" : ""} for the full record.`,
      input: listQuerySchema,
      annotations: { readOnlyHint: true },
      enabled: has(read),
      run: (args, ctx) => listPages(ctx.env.DB, kind, listQuerySchema.parse(args)),
    },
    {
      name: `create_${kind}`,
      title: `Create a ${kind}`,
      description:
        kind === "page"
          ? "Create a custom page (served at /p/<slug>, or /vi/p/<slug>). Compose `blocks` from list_blocks / get_block_schema; the first block may be PageHero. Created as a draft unless status is published."
          : `Create a blog post (served at /blog/<slug>). Write the article in \`body_md\` (Markdown); set tags, author (duy, cuong or viet link to a founder), cover and description. ${POST_WIDGETS_HELP} Created as a draft unless status is published.`,
      input: createPageInput,
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false },
      enabled: has(write),
      run: (args, ctx) => createPage(ctx.env.DB, kind, args, { actor: ctx.principal.actor }),
    },
    {
      name: `update_${kind}`,
      title: `Update a ${kind}`,
      description: `Partially update a ${kind}: send only the fields to change, plus \`version\` from your last read to avoid overwriting someone else's edit. Every update keeps a revision.${kind === "post" ? " Set seo.featured to true or false to manage the carousel. When you add ::widget{id} lines to body_md, send the matching blocks in the same call." : ""}`,
      input: updateInput,
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false },
      enabled: has(write),
      run: async (args, ctx) => {
        const { id, lookup_locale, ...patch } = updateInput.parse(args);
        return updatePage(ctx.env.DB, kind, await resolveId(ctx, kind, id, lookup_locale), patch, { actor: ctx.principal.actor });
      },
    },
    {
      name: `publish_${kind}`,
      title: `Publish a ${kind}`,
      description: `Publish a ${kind} so it is publicly visible. Returns the record with its public url.`,
      input: statusInput,
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true },
      enabled: has(write),
      run: async (args, ctx) => {
        const a = statusInput.parse(args);
        return changeStatus(ctx.env.DB, kind, await resolveId(ctx, kind, a.id, a.lookup_locale), "publish", { actor: ctx.principal.actor, ifMatch: a.version, note: a.note });
      },
    },
  ];
  if (kind === "page") {
    tools.splice(1, 0, {
      name: "get_page",
      title: "Get a page or post",
      description: "Fetch one custom page (kind page, default) or blog post (kind post) with its blocks, Markdown body, status and version. This is also how to read a post: get_page with kind post.",
      input: getInput,
      annotations: { readOnlyHint: true },
      enabled: (ctx) => has("pages:read")(ctx) || has("posts:read")(ctx),
      run: async (args, ctx) => {
        const a = getInput.parse(args);
        requireScope(ctx.principal, scopeFor(a.kind, "read"));
        return getPage(ctx.env.DB, a.kind, a.id, a.lookup_locale);
      },
    });
  }
  return [...tools, ...lifecycleTools(kind)];
}

const listBlocksInput = z.object({ context: z.enum(["page", "post"]).optional().describe("Only blocks usable in a page or in a post.") }).strict();
const blockTypeInput = z.object({ type: z.string().min(1).max(40).describe("A block type from list_blocks, e.g. FeatureGrid.") }).strict();
const revisionsInput = z.object({ kind: kindSchema.default("page"), id: idField, lookup_locale: lookupLocale }).strict();
const restoreInput = revisionsInput.extend({ revision_id: z.number().int().positive(), version: z.number().int().positive().optional() }).strict();

const blogSkill = {
  uri: "skill://dewee-blog-writing/SKILL.md",
  name: "dewee-blog-writing",
  description: "Read the editorial workflow before writing a blog post. Covers research, SEO, GEO, backlinks, widgets, visual assets, translation and publishing checks.",
  mimeType: "text/markdown",
  text: writingGuide,
  enabled: (ctx: McpCtx) => has("posts:read")(ctx) || has("posts:write")(ctx),
};

export const MCP_TOOLS: readonly Tool[] = [
  {
    name: "list_blocks",
    title: "List page-builder blocks",
    description:
      'Block types with where they can be used (`contexts`), a description and a valid example. Pages are an ordered array of { type, props, section? }; posts take blocks whose contexts include "post" as { id?, type, props }, placed inline with ::widget{id="…"} lines. Pass context to filter.',
    input: listBlocksInput,
    annotations: { readOnlyHint: true },
    run: async (args) => ({ blocks: listBlocks(listBlocksInput.parse(args).context) }),
  },
  {
    name: "get_block_schema",
    title: "Get a block's JSON Schema",
    description: "JSON Schema of one block type's props, its contexts and envelope (page section options or post id), and an example.",
    input: blockTypeInput,
    annotations: { readOnlyHint: true },
    run: async (args) => {
      const { type } = blockTypeInput.parse(args);
      const schema = blockJsonSchema(type);
      if (!schema) throw notFound(`Unknown block type "${type}". Call list_blocks for the catalogue.`);
      return schema;
    },
  },
  {
    name: "get_blog_writing_skill",
    title: "Read the blog writing skill",
    description: blogSkill.description,
    input: z.object({}).strict(),
    annotations: { readOnlyHint: true },
    enabled: blogSkill.enabled,
    run: async () => ({ uri: blogSkill.uri, markdown: blogSkill.text }),
  },
  ...adminTools,
  ...contentTools("page"),
  ...contentTools("post"),
  {
    name: "upload_media",
    title: "Upload an image or video",
    description: "Store a PNG, JPEG, WebP, GIF or AVIF image (up to 10 MB) or an MP4 or WebM video (up to 50 MB by source_url, 10 MB as base64). Prefer source_url, a public https link to the file, over data_base64. Returns a CDN url and a /media/ fallback to use as a src in blocks (Video for videos) or, for images, as a post cover.",
    input: mediaJsonBody,
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false },
    enabled: has("media:write"),
    run: async (args, ctx) => uploadFromJson(ctx.env, mediaJsonBody.parse(args), ctx.principal.actor),
  },
  {
    name: "list_leads",
    title: "List leads",
    description: "Read-only list of contact and partner form submissions, newest first. Filter by kind or search q (email, name, company).",
    input: leadsQuerySchema,
    annotations: { readOnlyHint: true },
    enabled: has("leads:read"),
    run: (args, ctx) => listLeads(ctx.env.DB, leadsQuerySchema.parse(args)),
  },
  {
    name: "list_revisions",
    title: "List revisions",
    description: "Revision history of a page or post (newest first): id, version, actor, note, time.",
    input: revisionsInput,
    annotations: { readOnlyHint: true },
    enabled: (ctx) => has("pages:read")(ctx) || has("posts:read")(ctx),
    run: async (args, ctx) => {
      const a = revisionsInput.parse(args);
      requireScope(ctx.principal, scopeFor(a.kind, "read"));
      return { revisions: await listRevisions(ctx.env.DB, a.kind, await resolveId(ctx, a.kind, a.id, a.lookup_locale)) };
    },
  },
  getRevisionTool,
  {
    name: "restore_revision",
    title: "Restore a revision",
    description: "Copy a revision's content back onto the page or post as a new version (status unchanged; the restore itself can be undone).",
    input: restoreInput,
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false },
    enabled: (ctx) => has("pages:write")(ctx) || has("posts:write")(ctx),
    run: async (args, ctx) => {
      const a = restoreInput.parse(args);
      requireScope(ctx.principal, scopeFor(a.kind, "write"));
      const id = await resolveId(ctx, a.kind, a.id, a.lookup_locale);
      return restoreRevision(ctx.env.DB, a.kind, id, a.revision_id, { actor: ctx.principal.actor, ifMatch: a.version });
    },
  },
  ...DOCS_MCP_TOOLS,
  // Published docs, readable by every caller (no scope); also served to callers of /mcp without credentials.
  ...(PUBLIC_DOCS_TOOLS as readonly Tool[]),
];

export const MCP_SERVER: McpServer<McpCtx> = {
  name: "dewee-web",
  title: "dewee.sh content",
  version: "1.0.0",
  instructions:
    "Manage dewee.sh custom pages (/p/<slug>) and blog posts (/blog/<slug>) in English (en) and Vietnamese (vi). " +
    "Call get_admin_capabilities to check permissions. Publishing requires posts:write or pages:write. Reconnect with the missing scope if necessary. " +
    "Before writing posts, call get_blog_writing_skill. Use seo.featured on a post to curate the carousel. Before composing a page, call list_blocks and get_block_schema. Posts are Markdown and may place widgets inline: call list_blocks with context post, then put ::widget{id} lines in body_md. New content is a draft until published. " +
    "Read one record with get_page (kind page or post). Check a write first with validate_page / validate_post (dry run, nothing saved). " +
    "Pass the `version` you last read when updating or changing status to avoid overwriting other edits; delete_* requires it. Prefer archive_* over delete_*. Link EN and VI versions with the same translation_key. " +
    "To answer questions from the published docs, use search_docs and fetch_doc (what is deployed on dewee.sh). To change docs, which live in Git: list_docs and get_doc read the Git source with blob SHAs, validate_doc previews a change, and create_doc / update_doc open a pull request for review instead of publishing.",
  resource: blogSkill,
  tools: MCP_TOOLS,
};
