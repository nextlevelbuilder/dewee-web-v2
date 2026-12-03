// Generates the Workspace MCP tool catalog (EN + VI) from the runtime's operations.json at the
// stable tag in FACTS.stableRelease. Usage: pnpm docs:mcp-catalog <runtime-checkout> [--check]
import { readFileSync, writeFileSync } from "node:fs";
import { taggedRuntime } from "./lib/tagged-runtime.ts";

type Operation = {
  id: string; scope?: string; status: string; class: string; description?: string; reason?: string;
  requires_approval?: boolean; approval_policy?: string;
};
const code = (s: string) => "`" + s + "`";
const [checkout, mode, ...extra] = process.argv.slice(2);
if (!checkout || checkout.startsWith("-") || (mode && mode !== "--check") || extra.length) {
  throw new Error("Usage: pnpm docs:mcp-catalog <runtime-checkout> [--check]");
}
const { read, date, tag, commit } = taggedRuntime(checkout);
const ops: Operation[] = JSON.parse(read("internal/workspaceops/operations.json"));

// Areas follow the second segment of the customer scope. Operations without a scope that the
// control plane re-checks ("through the CCP") are customer-facing Cloud actions.
const AREAS: Record<string, [string, string]> = {
  agents: ["Agents, policy and optimization", "Agent, chính sách và tối ưu"],
  browser: ["Connected browsers", "Trình duyệt đã kết nối"],
  ccp: ["Members, roles and billing (Dewee Cloud)", "Thành viên, vai trò và thanh toán (Dewee Cloud)"],
  chat: ["Chat", "Chat"],
  contacts: ["Contacts", "Liên hệ"],
  identity: ["Identity and API keys", "Danh tính và API key"],
  import_export: ["Import, export and backup", "Nhập, xuất và sao lưu"],
  integrations: ["Channels, hooks, MCP servers, routing and voice", "Kênh, hook, máy chủ MCP, định tuyến và giọng nói"],
  memory: ["Memory", "Bộ nhớ"],
  observability: ["Product, usage and status", "Sản phẩm, mức dùng và trạng thái"],
  provider: ["Providers", "Nhà cung cấp"],
  sessions: ["Sessions", "Phiên"],
  skills: ["Skills", "Skill"],
  storage: ["Storage", "Lưu trữ"],
  system_config: ["Allowed paths", "Đường dẫn được phép"],
  tasks: ["Schedules, workflows and tasks", "Lịch, workflow và tác vụ"],
  teams: ["Teams", "Nhóm"],
  traces: ["Traces", "Trace"],
  vault: ["Vault and knowledge", "Vault và tri thức"],
  webchat: ["Website chat", "Chat trên website"],
  workspace_settings: ["Workspace settings and Router", "Cài đặt workspace và Router"],
  workstations: ["Workstations", "Workstation"],
};
const LEVEL: Record<string, [string, string]> = {
  read: ["Read", "Đọc"], configure: ["Configuration", "Cấu hình"],
  execute: ["Privileged", "Đặc quyền"], govern: ["Privileged", "Đặc quyền"],
};
const APPROVAL: Record<string, [string, string]> = {
  none: ["No", "Không"],
  direct_when_authorized: ["Unless direct execution is on", "Trừ khi bật thực thi trực tiếp"],
  mandatory_control: ["Always", "Luôn luôn"],
};

function area(op: Operation): string | null {
  if (op.status !== "implemented" || !LEVEL[op.class] || op.id === "approval_status") return null;
  if (op.scope?.startsWith("customer.")) return op.scope.split(".")[1];
  if (!op.scope && op.reason?.includes("through the CCP")) return "ccp";
  return null;
}
const groups = new Map<string, Operation[]>();
for (const op of ops) {
  const key = area(op);
  if (!key) continue;
  if (!AREAS[key]) throw new Error("Name the new area " + key);
  const policy = op.requires_approval ? op.approval_policy ?? "" : "none";
  if (!APPROVAL[policy]) throw new Error("Review approval policy of " + op.id);
  groups.set(key, [...(groups.get(key) ?? []), op]);
}
const total = [...groups.values()].reduce((n, list) => n + list.length, 0);

function purpose(op: Operation): string {
  const first = (op.description ?? "").trim().split(/(?<=[.;])\s/)[0].replace(/[.;]$/, "").replaceAll("|", "/");
  return first.length > 140 ? first.slice(0, 137).replace(/\s+\S*$/, "") + "…" : first;
}

for (const locale of ["en", "vi"] as const) {
  const vi = locale === "vi";
  const L = vi ? 1 : 0;
  const docs = vi ? "/vi/docs" : "/docs";
  const head = vi ? [
    "---",
    "title: Danh mục công cụ Workspace MCP",
    "description: Mọi công cụ khách hàng của Workspace MCP theo từng lĩnh vực, kèm phạm vi OAuth cần có và việc công cụ có cần người duyệt theo mặc định hay không.",
    "section: api", "order: 7", "updated: " + date, "---", "",
    `Danh mục này liệt kê ${total} thao tác dành cho khách hàng của [Workspace MCP](${docs}/api/workspace-mcp) trong Gateway ${code(tag)}, commit ${code(commit)} (${code("internal/workspaceops/operations.json")}). Các thao tác cấp nền tảng và chỉ dành cho operator không được liệt kê. Xem dữ liệu đầu vào trong schema của ${code("tools/list")} trên kết nối của bạn, hoặc [tài liệu tra cứu thao tác đọc](${docs}/api/workspace-mcp-reads). Mô tả từng công cụ có ở [bản tiếng Anh](/docs/api/workspace-mcp-tools).`,
    "",
    `Công cụ có trong danh mục không có nghĩa kết nối của bạn sẽ thấy nó. ${code("tools/list")} chỉ hiện những gì bản triển khai, các công tắc tính năng, vai trò của bạn, phạm vi OAuth bạn đã cấp và quyền trên từng đối tượng cho phép. Một số lĩnh vực như Team Room, trích dẫn vault và Router chỉ hiện khi operator hoặc workspace bật. Nhóm thành viên, vai trò và thanh toán chỉ có trên Dewee Cloud.`,
    "", "## Cách đọc bảng", "", "| Cột | Ý nghĩa |", "|---|---|",
    `| **Quyền** | Phạm vi OAuth công cụ cần. **Đọc** cần ${code("workspace.read")}, **Cấu hình** cần ${code("workspace.configure")}, **Đặc quyền** (thực thi và quản trị) cần ${code("workspace.privileged")}. |`,
    `| **Cần người duyệt** | **Không**: chạy ngay khi đủ quyền. **Trừ khi bật thực thi trực tiếp**: mặc định trả về ${code("approval_id")} trước; bản triển khai bật thực thi trực tiếp có thể chạy ngay khi sự đồng ý, vai trò và phạm vi đủ. **Luôn luôn**: cần một người quyết định ở mọi chế độ. Xem mục Phê duyệt và thử lại trong [Workspace MCP](${docs}/api/workspace-mcp). |`,
    "", `${code("approval_status")} có trên mọi kết nối để kiểm tra một yêu cầu đang chờ duyệt.`,
  ] : [
    "---",
    "title: Workspace MCP tool catalog",
    "description: Every customer tool the Workspace MCP endpoint can offer, grouped by area, with the OAuth access level it needs and whether it asks for approval by default.",
    "section: api", "order: 7", "updated: " + date, "---", "",
    `This catalog lists the ${total} customer operations of [Workspace MCP](${docs}/api/workspace-mcp) in Gateway ${code(tag)}, commit ${code(commit)} (${code("internal/workspaceops/operations.json")}). Platform and operator-only operations are left out. For inputs, read the schema in ${code("tools/list")} on your own connection, or the [read reference](${docs}/api/workspace-mcp-reads) for common reads.`,
    "",
    `A listed tool is not a promise that your connection sees it. ${code("tools/list")} shows only what the deployment, its feature switches, your role, the OAuth scopes you granted and your access to each object allow. Some areas, such as Team Rooms, vault evidence and Router, stay hidden until the operator or workspace turns them on. Members, roles and billing exist only on Dewee Cloud.`,
    "", "## How to read the tables", "", "| Column | Meaning |", "|---|---|",
    `| **Access** | The OAuth scope the tool needs. **Read** needs ${code("workspace.read")}, **Configuration** needs ${code("workspace.configure")}, and **Privileged** (execute and govern actions) needs ${code("workspace.privileged")}. |`,
    `| **Approval** | **No**: runs when your access suffices. **Unless direct execution is on**: under the default mode the call returns an ${code("approval_id")} first; a deployment with direct execution on may run it at once when consent, role and scope suffice. **Always**: a person decides in every mode. See [Approvals and retries](${docs}/api/workspace-mcp#approvals-and-retries). |`,
    `| **Purpose** | The first sentence of the tool's own description. |`,
    "", `${code("approval_status")} is available on every connection to check a pending approval.`,
  ];
  const lines = [...head];
  for (const key of [...groups.keys()].sort((a, b) => AREAS[a][0].localeCompare(AREAS[b][0]))) {
    lines.push("", "### " + AREAS[key][L], "");
    lines.push(vi ? "| Công cụ | Quyền | Cần người duyệt |" : "| Tool | Access | Approval | Purpose |", vi ? "|---|---|---|" : "|---|---|---|---|");
    for (const op of groups.get(key)!.sort((a, b) => a.id.localeCompare(b.id))) {
      const ap = APPROVAL[op.requires_approval ? op.approval_policy! : "none"][L];
      const row = [code(op.id), LEVEL[op.class][L], ap];
      if (!vi) row.push(purpose(op));
      lines.push("| " + row.join(" | ") + " |");
    }
  }
  const file = new URL("../src/content/docs/" + locale + "/api/workspace-mcp-tools.md", import.meta.url);
  const content = lines.join("\n") + "\n";
  if (mode === "--check") {
    if (readFileSync(file, "utf8").replaceAll("\r\n", "\n") !== content) throw new Error("Workspace MCP catalog drift in " + locale);
  } else writeFileSync(file, content);
}
console.log(`${mode === "--check" ? "Verified" : "Generated"} ${total} Workspace MCP tools in EN/VI for ${tag} (${commit}).`);
