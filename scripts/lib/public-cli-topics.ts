/** Reviewed public command paths. Listing exact paths prevents new operator commands from being published automatically. */
export const cliTopics = [
  {
    slug: "cli-workspace",
    paths: ["version", "meta commands", "agent list", "agent get", "teams list", "teams get", "sessions list", "sessions get", "skills list", "skills show", "rooms list", "devbox list", "mcp list", "product info", "providers models list", "providers retirements", "router status"],
    example: "dewee meta commands --command \"sessions list\" -o json",
    en: {
      title: "CLI commands for workspace discovery",
      description: "Find the commands available in your installed Dewee CLI and look up the released syntax, arguments and flags for listing agents, teams, sessions and skills.",
      intro: "Start with the local command manifest. The example prints the entry for listing sessions, including the flags your installed CLI accepts. To inspect live workspace data, use a credential with access to that workspace.",
    },
    vi: {
      title: "Tra cứu workspace bằng CLI",
      description: "Tra cứu các lệnh trong bản Dewee CLI đang dùng và xem cú pháp, tham số cùng tùy chọn để liệt kê agent, nhóm, phiên làm việc và kỹ năng trong workspace.",
      intro: "Trước hết, hãy tra cứu danh mục lệnh ngay trên máy. Ví dụ dưới đây in thông tin về lệnh liệt kê phiên làm việc, gồm các tùy chọn mà bản CLI đang dùng hỗ trợ. Để đọc dữ liệu của workspace, bạn cần thông tin xác thực có quyền truy cập workspace đó.",
    },
  },
  {
    slug: "cli-automation",
    paths: ["workflows list", "workflows show", "workflows validate", "workflows runs list", "cron list", "cron get", "cron runs"],
    example: "dewee cron list --limit 10 --json",
    en: {
      title: "CLI commands for workflows and schedules",
      description: "Look up Dewee CLI syntax and flags for listing workflows, checking a workflow file, inspecting schedules and reading the execution history of a scheduled job.",
      intro: "List a page of schedules to find a job, then use its ID or name with `cron runs` to inspect its history. To check a workflow definition before applying it, use `workflows validate`.",
    },
    vi: {
      title: "Lệnh CLI cho quy trình và lịch chạy",
      description: "Tra cứu cú pháp và tùy chọn của Dewee CLI để liệt kê quy trình, kiểm tra tệp định nghĩa quy trình, xem lịch chạy và đọc lịch sử thực thi của một tác vụ.",
      intro: "Liệt kê một trang lịch chạy để tìm tác vụ, sau đó dùng ID hoặc tên tác vụ với `cron runs` để xem lịch sử. Dùng `workflows validate` để kiểm tra tệp định nghĩa quy trình trước khi áp dụng.",
    },
  },
  {
    slug: "cli-knowledge",
    paths: ["memory list", "memory search", "vault list", "vault get", "vault search", "kg entities", "kg stats", "files list"],
    example: "dewee memory search --help",
    en: {
      title: "CLI commands for memory, vault and files",
      description: "Look up Dewee CLI syntax and flags for searching agent memory, reading vault documents, exploring the knowledge graph and listing files in your workspace.",
      intro: "Use `memory` for an agent’s stored memories, `vault` for documents and `kg` for entities in the knowledge graph. The example shows the memory search options on your machine.",
    },
    vi: {
      title: "Lệnh CLI cho bộ nhớ, kho tài liệu và tệp",
      description: "Tra cứu cú pháp và tùy chọn của Dewee CLI để tìm trong bộ nhớ của agent, đọc tài liệu trong kho, xem đồ thị tri thức và liệt kê các tệp trong workspace.",
      intro: "Dùng `memory` cho bộ nhớ của agent, `vault` cho tài liệu và `kg` cho các thực thể trong đồ thị tri thức. Ví dụ dưới đây hiển thị các tùy chọn tìm kiếm bộ nhớ của bản CLI trên máy.",
    },
  },
  {
    slug: "cli-observability",
    paths: ["traces list", "traces get", "traces timeline", "usage summary", "usage list", "usage runs", "reflex health"],
    example: "dewee traces list --limit 5 -o json",
    en: {
      title: "CLI commands for traces and usage",
      description: "Find the syntax and filters to list Dewee traces, inspect the timeline of an agent run and read usage totals or individual records through the command line.",
      intro: "List recent traces, then pass a returned trace ID to `traces timeline` to follow events in order. Use `usage summary` for totals and `usage list` for records.",
    },
    vi: {
      title: "Lệnh CLI để xem trace và mức sử dụng",
      description: "Tra cứu cú pháp và các bộ lọc để liệt kê trace trong Dewee, xem diễn biến của một lượt chạy và đọc số liệu sử dụng tổng hợp hoặc từng bản ghi qua dòng lệnh.",
      intro: "Liệt kê các trace gần đây, rồi dùng một ID trong kết quả với `traces timeline` để xem diễn biến theo thứ tự. Dùng `usage summary` để xem tổng số và `usage list` để xem từng bản ghi.",
    },
  },
  {
    slug: "cli-operations",
    paths: ["ops status", "admin cells list", "pairing list", "broadcast targets", "broadcast get", "admin access-grants bulk-issue"],
    example: "dewee admin access-grants bulk-issue --help",
    en: {
      title: "CLI commands for runtime operations",
      description: "Look up released CLI flags for runtime health, pairing requests, channel broadcasts and issuing complimentary access to a list of recipients.",
      intro: "Choose a command for the operation you need. Runtime health requires master scope. Complimentary access requires a super admin. Use the CLI guide for the preview and confirmation steps before issuing a grant.",
    },
    vi: {
      title: "Lệnh CLI cho người vận hành runtime",
      description: "Tra cứu các tùy chọn CLI để kiểm tra runtime, liệt kê yêu cầu ghép đôi, xem thông báo nhóm và cấp quyền truy cập miễn phí cho danh sách người nhận.",
      intro: "Chọn lệnh cho thao tác bạn cần. Kiểm tra tình trạng runtime yêu cầu master scope. Cấp quyền truy cập miễn phí yêu cầu super admin. Xem hướng dẫn CLI để biết cách xem trước và xác nhận trước khi cấp quyền.",
    },
  },
] as const;
