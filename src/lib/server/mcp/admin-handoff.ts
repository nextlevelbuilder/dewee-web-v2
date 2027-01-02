import { z } from "zod";
import { API_SCOPES } from "../auth/api-key-format";
import { kindSchema, updatePageInput } from "../pages/page-schema";
import type { McpCtx } from "./mcp-tool-kit";

export const keyRequest = z.object({
  name: z.string().trim().min(1).max(80),
  scopes: z.array(z.enum(API_SCOPES)).min(1).max(API_SCOPES.length),
  expires_days: z.enum(["30", "90", "365", "never"]).default("90"),
}).strict();
export const previewRequest = z.object({ kind: kindSchema, content: updatePageInput }).strict();

// The link itself grants nothing. Restrict its short-lived payload to the same signed-in admin.
export async function handoff(ctx: McpCtx, path: "keys" | "preview", data: unknown) {
  const id = crypto.randomUUID();
  await ctx.env.KV.put(`admin:mcp:${path}:${id}`, JSON.stringify({ email: ctx.principal.email, data }), { expirationTtl: 600 });
  return { url: `/admin/${path}?request=${id}`, status: "requires_admin", expires_in: 600 };
}

export async function readHandoff<T extends z.ZodType>(kv: KVNamespace, path: "keys" | "preview", id: string | null, email: string, schema: T): Promise<z.output<T> | null> {
  if (!id || !z.uuid().safeParse(id).success) return null;
  const raw = await kv.get(`admin:mcp:${path}:${id}`);
  if (!raw) return null;
  const envelope = z.object({ email: z.literal(email), data: z.unknown() }).safeParse(JSON.parse(raw));
  if (!envelope.success) return null;
  const value = schema.safeParse(envelope.data.data);
  return value.success ? value.data : null;
}
