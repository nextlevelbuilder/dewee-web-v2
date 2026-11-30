import { readFileSync, writeFileSync } from "node:fs";
import { taggedRuntime } from "./lib/tagged-runtime.ts";

const tools = ["product_info", "providers_type_models", "providers_model_retirements", "router_status", "traces_list", "usage_runs"];
type Property = { type: string; enum?: string[] };
type Operation = {
  id: string; scope: string; status: string; class: string; read_only: boolean; secret_exposure: string;
  input_schema: { type: string; additionalProperties: boolean; required?: string[]; properties: Record<string, Property> };
};
const code = (s: string) => "\u0060" + s + "\u0060";
const [checkout, mode, ...extra] = process.argv.slice(2);
if (!checkout || checkout.startsWith("-") || (mode && mode !== "--check") || extra.length) {
  throw new Error("Usage: pnpm docs:mcp <runtime-checkout> [--check]");
}
const { read, date, tag, commit } = taggedRuntime(checkout);
const catalog: Operation[] = JSON.parse(read("internal/workspaceops/operations.json"));
for (const locale of ["en", "vi"]) {
  const vi = locale === "vi";
  const title = vi ? "Danh mục công cụ đọc của Workspace MCP" : "Workspace MCP read reference";
  const description = vi
    ? "Tra cứu các công cụ đọc của Workspace MCP theo bản phát hành Dewee, gồm quyền cần có và tham số để xem mô hình, trạng thái router, trace và mức sử dụng."
    : "Look up released Workspace MCP read tools, their permission scopes and input fields for product information, provider models, router status, traces and usage.";
  const guide = vi ? "[Kết nối Workspace MCP](/vi/docs/api/workspace-mcp)" : "[Connect Workspace MCP](/docs/api/workspace-mcp)";
  const intro = vi
    ? guide + " và gọi " + code("tools/list") + " để lấy danh mục cùng schema đầy đủ cho kết nối hiện tại. Quyền của workspace và cấu hình trên máy chủ quyết định thao tác nào thực hiện được."
    : guide + " and call " + code("tools/list") + " for the available tools and complete schemas on your connection. Workspace permissions and server settings determine which calls can run.";
  const source = (vi ? "Nguồn cho các công cụ dưới đây" : "Source for the tools below") + ": " + code(tag) + ", commit " + code(commit) + ".";
  const lines = ["---", "title: " + JSON.stringify(title), "description: " + JSON.stringify(description), "section: api", "order: 6", "updated: " + date, "---", "", intro, "", source];
  for (const name of tools) {
    const matches = catalog.filter(op => op.id === name);
    const op = matches[0];
    if (matches.length !== 1 || op.status !== "implemented" || op.class !== "read" || op.read_only !== true ||
        op.secret_exposure !== "none" || !/^customer\.[a-z_]+\.[a-z]+$/.test(op.scope) ||
        op.input_schema.type !== "object" || op.input_schema.additionalProperties !== false) throw new Error("Review changed tool " + name);
    lines.push("", "## " + name, "", (vi ? "Quyền cần có" : "Required permission") + ": " + code(op.scope) + ".");
    const properties = Object.entries(op.input_schema.properties);
    if (!properties.length) {
      lines.push("", vi ? "Truyền một đối tượng rỗng `{}`." : "Pass an empty object `{}`.");
      continue;
    }
    lines.push("", vi ? "| Trường | Kiểu | Bắt buộc |" : "| Field | Type | Required |", "|---|---|---|");
    for (const [key, field] of properties) {
      if (!/^[a-z][a-z0-9_]*$/.test(key) || !["integer", "string", "boolean"].includes(field.type) ||
          field.enum?.some(value => !/^[a-z][a-z0-9_]*$/.test(value))) throw new Error("Review changed input on " + name);
      const type = field.enum ? field.enum.map(code).join(", ") : code(field.type);
      const required = op.input_schema.required?.includes(key);
      lines.push("| " + code(key) + " | " + type + " | " + (required ? (vi ? "Có" : "Yes") : (vi ? "Không" : "No")) + " |");
    }
    if (name === "router_status") lines.push("", vi
      ? "Công cụ này cần người phê duyệt. Gửi yêu cầu đầu tiên không kèm `approval_id`, chờ người có quyền duyệt, rồi gọi lại với cùng tham số và mã `approval_id` được trả về."
      : "This tool requires human approval. Omit `approval_id` on the first call, wait for an authorized person to approve it, then repeat the same call with the original arguments and the returned `approval_id`.");
    if (name === "usage_runs") lines.push("", vi
      ? "Công cụ đọc dữ liệu toàn workspace. Khi tính năng đo lượt chạy bị tắt, công cụ vẫn có thể xuất hiện và trả về `FEATURE_DISABLED` khi gọi."
      : "This tool reads workspace-wide data. When run measurement is disabled, the tool can remain discoverable and return `FEATURE_DISABLED` on invocation.");
  }
  const file = new URL("../src/content/docs/" + locale + "/api/workspace-mcp-reads.md", import.meta.url);
  const content = lines.join("\n") + "\n";
  if (mode === "--check") {
    if (readFileSync(file, "utf8").replaceAll("\r\n", "\n") !== content) throw new Error("Workspace MCP reference drift in " + locale);
  } else writeFileSync(file, content);
}
console.log("Verified " + tools.length + " workspace read tools in EN/VI for " + tag + " (" + commit + ").");
