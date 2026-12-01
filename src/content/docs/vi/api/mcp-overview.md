---
title: MCP trong Dewee
description: MCP làm gì trong Dewee, Agent MCP khác Workspace MCP thế nào, khi nào dùng loại nào, cách kết nối Claude, Cursor, ChatGPT và xử lý lỗi thường gặp.
section: api
order: 3
updated: 2026-12-01
---

Model Context Protocol (MCP) cho phép một ứng dụng AI gọi công cụ trên hệ thống khác. Dewee dùng MCP theo ba hướng. Trang này nói về hai hướng mà Dewee **là máy chủ**, để các ứng dụng như Claude, Cursor hay ChatGPT làm việc với workspace của bạn.

| Bạn muốn… | Dùng | Địa chỉ |
|---|---|---|
| Cho trợ lý lập trình dùng bộ nhớ, skill và bản nháp workflow của một agent | **Agent MCP** | `/mcp/server` |
| Quản lý workspace bằng chính danh tính của bạn: agent, lịch chạy, workflow, kênh, mức dùng và nhiều hơn | **Workspace MCP** | `/mcp/workspace` (Cloud: `https://app.dewee.sh/mcp/workspace`) |
| Cho agent Dewee dùng công cụ từ máy chủ MCP của bên khác | Máy chủ MCP bên ngoài | Xem [Công cụ, MCP và hook](/vi/docs/console/tools-mcp-and-hooks) |

## So sánh Agent MCP và Workspace MCP

| | Agent MCP | Workspace MCP |
|---|---|---|
| Hoạt động với tư cách | Một agent của workspace, chọn bằng `X-Dewee-Agent` hoặc `?agent=`, mặc định là `default` | Chính bạn, người đã đăng nhập, trong một workspace |
| Đăng nhập | API key MCP (`mcp.tools.read`, có thể thêm `mcp.tools.write`) hoặc đăng nhập bằng Dewee (OAuth) | Chỉ đăng nhập bằng Dewee (OAuth). API key MCP và token của Agent MCP bị từ chối |
| Mức quyền | Đọc; quyền ghi thêm tạo và sửa bản nháp workflow | `workspace.read`, `workspace.configure`, `workspace.privileged`, và `workspace.operator` cho quản trị nền tảng |
| Công cụ | Bộ nhỏ cố định: `memory_search`, `memory_get`, `skill_search`, `web_search` và `workflow` | Tối đa 312 thao tác dành cho khách hàng. Xem [danh mục công cụ](/vi/docs/api/workspace-mcp-tools) |
| Người duyệt | Không có. Bộ công cụ không chạy lệnh, không gửi tin, không xuất bản | Thao tác nhạy cảm trả về `approval_id` để chủ workspace hoặc quản trị viên quyết định trong hộp thư của console |
| Mặc định khi tự cài | Tắt cho đến khi đặt `GOCLAW_MCP_PUBLIC_ENABLED=1`; sau đó mỗi workspace được bật | Tắt; cần PostgreSQL, địa chỉ công khai, OAuth issuer và các công tắc Workspace MCP |
| Hướng dẫn đầy đủ | [Webhook và MCP](/vi/docs/api/webhooks-and-mcp) | [Workspace MCP](/vi/docs/api/workspace-mcp) |

Chọn **Agent MCP** khi trợ lý trong trình soạn thảo cần tra cứu như một agent, với một key có thể giao cho script. Chọn **Workspace MCP** khi bạn muốn ứng dụng AI vận hành workspace thay bạn, mọi thay đổi gắn với một người và, ở thao tác được đánh dấu, được người khác duyệt.

## Kết nối client

Console hiện địa chỉ chính xác của runtime ở **Administration → API Keys & Docs → Connect an MCP client**. Hãy dùng địa chỉ đó thay vì tự gõ.

| Client | Agent MCP | Workspace MCP |
|---|---|---|
| Claude Code | Key: `dewee mcp connect-config --client claude`. OAuth: thêm `--auth oauth`, rồi xác thực trong `/mcp` | `claude mcp add --transport http dewee-workspace <url>`, rồi xác thực trong `/mcp` |
| Claude Desktop và claude.ai | Chưa có cấu hình tạo sẵn | Thêm URL làm custom connector và đăng nhập |
| Cursor | Cấu hình key từ `dewee mcp connect-config --client cursor`. Đăng nhập OAuth thất bại vì redirect `cursor://` không được chấp nhận | Không dùng được: cùng giới hạn redirect, và key bị từ chối |
| ChatGPT | Chưa có cấu hình tạo sẵn | Thêm custom connector với URL và OAuth. Máy chủ phải truy cập được từ internet |
| VS Code, Gemini CLI | `--client vscode` hoặc `--client gemini` | Xem [Workspace MCP](/vi/docs/api/workspace-mcp) |

Dewee không hỗ trợ đăng ký client động (dynamic client registration). Client OAuth phải hỗ trợ Client ID Metadata Document hoặc dùng client ID đăng ký trước. Claude Code, Cursor, VS Code với Copilot và Gemini CLI đã được kiểm tra thủ công với Agent MCP.

## Xác thực

- **API key MCP** tạo ở trang **API keys & docs** hoặc bằng `dewee api-keys create`. Key chỉ dùng cho Agent MCP, thuộc về một người, chỉ hiện một lần và bị từ chối ngay ở yêu cầu kế tiếp sau khi thu hồi. Lưu key trong `DEWEE_MCP_TOKEN`; cấu hình tạo sẵn chỉ tham chiếu biến này, không chứa key.
- **OAuth grant** dùng cho cả hai endpoint. Chọn phạm vi nhỏ nhất khi đồng ý. Khi bật tự gia hạn, grant Workspace MCP phải làm mới ít nhất 30 ngày một lần và tồn tại tối đa 90 ngày. Xem và thu hồi bằng `dewee mcp authorizations list` và `dewee mcp authorizations revoke <grant-id>`, hoặc trong **Connected apps**.
- Token cấp cho endpoint này không dùng được ở endpoint kia.

## Lỗi thường gặp

| Hiện tượng | Nguyên nhân thường gặp | Cách xử lý |
|---|---|---|
| `401` | Key hoặc token không tồn tại, đã thu hồi, hết hạn, hoặc là token của endpoint kia | Cấp key mới hoặc kết nối lại ứng dụng. `dewee mcp test` báo `key_rejected` |
| `403 workspace_inactive` | Truy cập MCP công khai đang tắt cho workspace | Chủ workspace hoặc quản trị viên chạy `dewee mcp activate` hoặc bật trong console |
| `404` khi chọn agent | Agent không tồn tại, hoặc chủ key không được dùng agent đó | Kiểm tra agent key hoặc chọn agent khác |
| `429` | Giới hạn theo key (120 yêu cầu mỗi phút) hoặc ngân sách chung của workspace | Chờ theo `Retry-After`. `tenant_rate_limited` và `tenant_too_many_concurrent_calls` nghĩa là cả workspace đã vượt ngân sách |
| OAuth lỗi trước bước đồng ý | Client không dùng được metadata document hay client ID đăng ký trước, hoặc dùng redirect riêng | Dùng client được hỗ trợ, hoặc API key MCP với Agent MCP |
| Lệnh gọi Workspace MCP trả về `approval_id` | Thao tác cần người quyết định | Mở `decision_url`, rồi gọi lại y hệt kèm `approval_id` |
| Thiếu công cụ | Phạm vi, vai trò, công tắc tính năng hoặc quyền trên đối tượng | Ủy quyền lại với phạm vi cần thiết, làm mới danh sách công cụ và kiểm tra `tools/list` |

Với Agent MCP, `dewee mcp test` và `POST /v1/mcp/public/diagnose` chạy bước bắt tay như client và cho biết bước nào lỗi.
