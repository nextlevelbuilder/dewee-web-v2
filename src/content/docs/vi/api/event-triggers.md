---
title: Kích hoạt agent bằng sự kiện
description: Cho agent chạy khi GitHub gắn nhãn hoặc máy chủ MCP phát sự kiện. Kiểm tra quy tắc, theo dõi lần chạy qua trace và khôi phục kết nối khi gián đoạn.
section: api
order: 8
updated: 2026-11-30
---

Dùng event trigger khi bạn muốn Dewee quyết định sự kiện nào cần chạy agent. **Nguồn** nhận sự kiện từ một nhà cung cấp. **Quy tắc** lọc sự kiện và chỉ định agent cùng nhiệm vụ. Mỗi **dispatch** ghi lại quyết định xử lý và liên kết tới trace nếu đã bắt đầu chạy. Để ứng dụng gọi trực tiếp một agent, xem [Webhook và MCP](/vi/docs/api/webhooks-and-mcp).

Chủ sở hữu hoặc quản trị viên workspace quản lý nguồn và quy tắc. Gateway cần `GOCLAW_ENCRYPTION_KEY` để cung cấp các API quản lý. Chạy `dewee triggers providers` để biết gateway của bạn hỗ trợ nhà cung cấp nào.

Trong console của workspace, mở **Connect → Event triggers**. Dùng **Sources** để kết nối nhà cung cấp, **Rules** để đặt điều kiện và **Activity** để xem hoạt động gửi nhận. Quản trị viên gateway có các tab tương ứng trong **System → Event Triggers**.

## <span id="github-setup-walkthrough">Kích hoạt từ nhãn GitHub</span>

1. Tạo nguồn và chỉ định kho mã được phép gửi sự kiện. Ví dụ, chạy `dewee triggers sources create --provider github --name team-repo --repo example/project --credential-stdin`. Truyền thông tin xác thực GitHub có phạm vi giới hạn trong kho mã qua đầu vào chuẩn. Dewee dùng thông tin này để kiểm tra quyền của người gửi. Nếu quy tắc cần đăng bình luận, hãy cấp quyền ghi phù hợp cho issue hoặc pull request.
2. Trong **Settings → Webhooks** của kho mã, ghép địa chỉ công khai của gateway với đường dẫn bộ nhận trả về lúc tạo nguồn. Chọn `application/json`, nhập secret ký được hiển thị một lần rồi chọn hai loại sự kiện **Issues** và **Pull requests**. Gateway trả HTTP 200 cho ping, chuyển thao tác gắn nhãn thành `resource.label.added` và bỏ qua loại sự kiện không liên quan.
3. Tạo quy tắc cho nhãn và chọn agent có quyền trên kho mã:

```bash
dewee triggers rules create --source <source-id> --name "Tom tat issue" --event-type resource.label.added --subject-type issue --match "data.label == 'needs-summary'" --agent <agent-key> --task "Tóm tắt issue cho nhóm phân loại" --on-complete source.comment
```

<strong id="security">Chỉ gắn đúng nhãn chưa đủ để chạy agent.</strong> Dewee kiểm tra chữ ký webhook, danh sách kho mã của nguồn và quyền của người gửi. Hãy coi tiêu đề, mô tả issue và dữ liệu sự kiện MCP là đầu vào không đáng tin cậy. Khi xoay secret ký của nguồn GitHub, cập nhật giá trị mới trong webhook GitHub.

## <span id="policy-defaults">Chính sách mặc định</span>

Người gửi sự kiện GitHub cần quyền triage, write, maintain hoặc admin trong kho mã. Nếu nguồn chưa có thông tin xác thực, quy tắc cần danh sách `allowed_actors` cụ thể. Mặc định bot không được kích hoạt quy tắc. Mỗi cặp quy tắc và tài nguyên cho phép mười dispatch mỗi giờ theo mặc định. Số vượt hạn mức bị bỏ qua với lý do `rate_limited`. Ở chế độ `per_resource`, các sự kiện tiếp theo dùng chung hội thoại. Chọn `isolated` để mở phiên riêng cho từng dispatch.

## Nhận sự kiện từ máy chủ MCP

Máy chủ bên ngoài có thể kích hoạt agent Dewee qua phần mở rộng MCP Events. Nhà cung cấp này **mặc định tắt**. Người vận hành cần bật `GOCLAW_MCP_EVENTS_CLIENT_ENABLED=true`. Chọn máy chủ Streamable HTTP đang bật, hỗ trợ Events và có kết nối cấp workspace đã xác thực nếu cần. Máy chủ chỉ dùng thông tin xác thực cá nhân không xuất hiện trong danh sách.

1. Chạy `dewee triggers mcp-events servers`, rồi `dewee triggers mcp-events catalog --mcp-server <server-id>`. Chọn tên sự kiện, đối số bắt buộc và một cách nhận mà danh mục hỗ trợ cho sự kiện đó.
2. Tạo một nguồn cho sự kiện. Ví dụ sau giả sử máy chủ cung cấp `incident.created` với đối số `service`:

```bash
dewee triggers sources create --provider mcp_events --name incidents --mcp-server <server-id> --event incident.created --arg service=api --delivery webhook
```

3. Với **webhook**, máy chủ phải truy cập được gateway qua địa chỉ HTTPS công khai (`GOCLAW_PUBLIC_URL`). Dewee tự tạo secret ký, xác minh đăng ký nhận sự kiện và gia hạn. Bạn không cần sao chép secret. Với **poll**, chọn `--delivery poll`; gateway chủ động hỏi máy chủ qua HTTPS (hoặc loopback) và không cần địa chỉ nhận công khai. Lần đầu bắt đầu từ vị trí hiện tại. Những lần sau tiếp tục từ con trỏ đã lưu nếu máy chủ vẫn còn giữ sự kiện.
4. Tạo quy tắc với `--event-type mcp.event --subject-type mcp_event`. Biểu thức `--match` đọc được `data.event_name`, `data.event_id`, `data.timestamp` và các trường dữ liệu cấp đầu của sự kiện dưới dạng chuỗi. Ví dụ, dùng `data.event_name == 'incident.created'` và mô tả cụ thể việc agent cần làm khi có sự cố đó.

Giới hạn mặc định là 120 sự kiện mỗi giờ cho từng đăng ký (`max_events_per_hour`). Nếu ngừng nhận sự kiện, xem trạng thái đăng ký (`active`, `paused`, `failed` hoặc `terminated`) và `last_error` của nguồn. Sau khi khắc phục lỗi xác thực hoặc kết nối, chạy `dewee triggers sources refresh <source-id>`. Tắt nguồn để tạm ngừng nhận. Khi bật lại, nguồn tiếp tục từ con trỏ gần nhất nếu máy chủ cho phép phát lại. Nếu máy chủ chấm dứt đăng ký, nguồn sẽ tắt cho đến khi bạn bật lại. Khoảng trống trong luồng cho biết máy chủ đã không thể gửi đủ sự kiện. Xoay secret webhook sẽ làm mới secret trên máy chủ; nếu thất bại, secret cũ vẫn có hiệu lực. Xóa nguồn cũng xóa các quy tắc, sự kiện và dispatch của nguồn đó.

Qua API, dùng `GET /v1/event-triggers/mcp-events/servers` để tìm máy chủ, `GET /v1/event-triggers/mcp-events/catalog?server_id=<id>` để đọc danh mục và `POST /v1/event-triggers/sources/{id}/refresh` để thử lại.

## Kiểm tra quy tắc và theo dõi kết quả

Với ví dụ GitHub, lưu sự kiện đã chuẩn hóa này vào `event.json`:

```json
{
  "event_type": "resource.label.added",
  "subject": {"type": "issue", "id": "issue-42", "scope": "example/project", "ref": "#42"},
  "actor": {"type": "external_user", "id": "example-user"},
  "data": {"label": "needs-summary"}
}
```

Chạy `dewee triggers rules test <rule-id> --event-file event.json`. Kết quả xem trước cho biết quy tắc có khớp không và sự kiện sẽ được xếp hàng hay bỏ qua. Bước này không tạo dispatch. Khi nhận sự kiện thật, hệ thống còn kiểm tra quyền của người gửi, hạn mức theo giờ và việc gộp các sự kiện lặp lại.

Dùng `dewee triggers events list --source <source-id>` và `dewee triggers dispatches get <dispatch-id>` để xem sự kiện thật, kết quả và trace. Mở trace bằng `dewee traces get <trace-id>` hoặc [trang Traces trong console](/vi/docs/concepts/tracing). Nếu gateway khởi động lại giữa chừng, agent có thể đã thay đổi dữ liệu bên ngoài. Kiểm tra kết quả trước khi chạy `dewee triggers dispatches retry <dispatch-id>`. Tắt quy tắc hoặc nguồn để ngừng nhận việc mới. Dùng `dewee triggers dispatches cancel <dispatch-id>` để hủy việc đang chờ hoặc đang chạy.

## <span id="troubleshooting">Khắc phục sự cố</span>

Khi không thấy lượt chạy từ GitHub, mở **Settings → Webhooks → Recent Deliveries**. HTTP 401 báo lỗi chữ ký. Hãy kiểm tra secret. HTTP 404 nghĩa là nguồn đã tắt hoặc không tồn tại. Với 429, thử lại sau khi lưu lượng giảm. Với lỗi 5xx hoặc sau khi gateway ngừng hoạt động, gửi lại lần giao thất bại trong GitHub. Dewee nhận biết và bỏ qua lần giao đã lưu. Mã 202 cùng trạng thái `ignored` cho biết loại sự kiện hoặc thao tác nằm ngoài phạm vi hỗ trợ.

Nếu đã nhận sự kiện, xem lý do trong **Activity** hoặc chạy `dewee triggers events get <event-id>`. Với `repository_not_allowed`, kiểm tra danh sách kho mã của nguồn. Với `actor_unverified`, kiểm tra thông tin xác thực dùng để xác minh người gửi. Với `actor_not_allowed`, xem lại danh sách người gửi của quy tắc. Nếu sự kiện đã được chấp nhận nhưng không có dispatch, kiểm tra quy tắc đã bật, loại đối tượng và biểu thức lọc.

## <span id="api-routes">API quản lý</span>

Xem nhóm **Event Triggers** trong [tài liệu API](https://dewee.sh/api-docs) để quản lý nguồn và quy tắc, xem sự kiện và dispatch, xoay secret, chạy thử, hủy hoặc thử lại. API trả danh sách nhận `limit` (mặc định 50, tối đa 200) và `offset`. Tiếp tục phân trang cho đến khi số kết quả ít hơn số đã yêu cầu.

## Gửi sự kiện Dewee cho client

[Workspace MCP](/vi/docs/api/workspace-mcp) cũng có thể gửi `agent.run.completed` và `agent.run.failed` cho client bên ngoài. Tính năng phía máy chủ này mặc định tắt, cần endpoint workspace, `GOCLAW_MCP_EVENTS_SERVER_ENABLED=true` và khóa mã hóa của gateway. Dùng `server/discover` để phát hiện phần mở rộng và `events/list` để xem các loại sự kiện. Muốn đăng ký, cần là chủ sở hữu hoặc quản trị viên, cấp quyền cấu hình cho client và bật thao tác ghi cấu hình. Dewee gửi sự kiện qua webhook có chữ ký. Thu hồi quyền OAuth sẽ chặn lần gọi mới. Để ngừng gửi sự kiện tới một đăng ký hiện có, tìm đăng ký bằng `dewee triggers mcp-events subscriptions`, rồi chạy `dewee triggers mcp-events revoke <subscription-id>`. Tiến trình gửi sự kiện có thể mất tới 30 giây để nhận thay đổi.
