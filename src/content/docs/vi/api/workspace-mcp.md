---
title: Workspace MCP
description: Kết nối ChatGPT hoặc Claude với workspace Dewee, chọn quyền cho ứng dụng, duyệt từng yêu cầu trong hộp thư và ngắt kết nối khi không còn cần truy cập.
section: api
order: 5
updated: 2026-12-04
---

Workspace MCP cho phép ứng dụng AI quản lý một workspace **bằng danh tính Dewee của bạn**. Để xem lịch chạy hoặc sửa bản nháp workflow, hãy chọn thẻ **Workspace MCP**. Để gọi công cụ do một agent cung cấp, dùng [kết nối Agent MCP](/docs/api/webhooks-and-mcp). Để cấp cho agent Dewee công cụ từ máy chủ bên ngoài, xem <a id="1--4-managing-external-mcp-servers" href="/vi/docs/console/tools-mcp-and-hooks">Công cụ, MCP và hook</a>. <span id="3-internal-claude-cli-bridge">Khi cài đặt client, bạn không cần dùng cầu nối nội bộ hay dịch vụ quản trị nền tảng.</span>

Để chọn giữa Workspace MCP và Agent MCP, xem [MCP trong Dewee](/vi/docs/api/mcp-overview). Mọi công cụ và mức quyền có trong [danh mục công cụ](/vi/docs/api/workspace-mcp-tools). Tra cứu tên công cụ, quyền và tham số trong [danh mục công cụ đọc của Workspace MCP](/vi/docs/api/workspace-mcp-reads).

## Trước khi bắt đầu

Trên Dewee Cloud, workspace đủ điều kiện có thể kết nối với endpoint do Dewee vận hành. Chọn workspace đã liên kết với runtime và nơi bạn có quyền quản lý truy cập API. Bạn chọn ứng dụng và cấp quyền cho ứng dụng khi đăng nhập.

Nếu tự host, Workspace MCP **mặc định tắt**. Hệ thống cần PostgreSQL, địa chỉ công khai của tài nguyên, OAuth issuer và các tùy chọn bật endpoint, OAuth và quyền đọc. Bản Lite thiếu kho lưu quyền OAuth. Nếu không khai báo danh sách workspace được phép, cả workspace mới và hiện có đều có thể kết nối để đọc khi đủ điều kiện. Nếu khai báo danh sách, chỉ workspace có tên trong đó mới được truy cập. Danh sách rỗng chặn tất cả. Để ghi, cần bật nhóm thao tác cấu hình hoặc đặc quyền tương ứng và đưa workspace vào danh sách, hoặc bật `default_write` khi không khai báo danh sách. Xem [biến môi trường runtime](/docs/runtime/environment-variables).

## Kết nối client

1. Trong console Dewee, chọn workspace. Mở **Quản trị → Khóa API & tài liệu → Kết nối MCP client → Workspace MCP** và sao chép URL kết nối. Trên Cloud, URL là `https://console.dewee.sh/mcp/workspace` và OAuth issuer là `https://console.dewee.sh`.
2. Trong ChatGPT, thêm ứng dụng hoặc trình kết nối tùy chỉnh bằng URL này và chọn OAuth. Trong Claude Desktop hoặc claude.ai, thêm URL làm trình kết nối tùy chỉnh. Bắt đầu kết nối từ ứng dụng AI, đăng nhập Dewee và kiểm tra workspace đã chọn.
3. Chọn quyền vừa đủ cho tác vụ. **Đọc** (`workspace.read`) cho phép xem dữ liệu. **Cấu hình** (`workspace.configure`) cho phép thay đổi cấu hình. **Thao tác đặc quyền** (`workspace.privileged`) cho phép thực thi hoặc quản trị trong phạm vi được cấp. **Quản lý nền tảng** (`workspace.operator`) còn yêu cầu bạn là chủ sở hữu hiện tại của nền tảng, đang chọn workspace nền tảng và hệ thống đã bật quyền vận hành đó. Chủ sở hữu workspace thông thường chỉ quản lý được workspace của mình.
4. Chọn riêng việc cho phép tự động gia hạn, xác nhận và quay lại ứng dụng AI. Khi kết nối hiện có cần thêm quyền, hãy cấp lại quyền rồi làm mới danh sách công cụ. Kết nối chỉ đọc giữ nguyên phạm vi đã cấp.

### ChatGPT

Chọn OAuth cho trình kết nối tùy chỉnh và làm mới danh sách công cụ sau khi thay đổi phạm vi. ChatGPT kết nối qua Internet nên cần URL tài nguyên truy cập được công khai.

Các client HTTP từ xa khác cần hỗ trợ Client ID Metadata Document hoặc client ID đăng ký trước, cùng URI chuyển hướng được chấp nhận. Endpoint này không hỗ trợ đăng ký client động.

### Cursor

Client dùng URI riêng như `cursor://` sẽ không đăng nhập được theo cách này. Khóa MCP API dùng cho endpoint Agent MCP riêng.

### Claude Code

Dùng URL trên thẻ rồi chọn máy chủ trong `/mcp` để xác thực:

```bash
claude mcp add --transport http dewee-workspace https://console.dewee.sh/mcp/workspace
```

### VS Code

VS Code đọc `.vscode/mcp.json`. Thêm máy chủ vào `servers`, đặt `type` là `http` và `url` là URL workspace vừa sao chép. Khởi động máy chủ rồi đăng nhập khi được hỏi.

### Gemini CLI

Gemini CLI đọc `mcpServers` trong `~/.gemini/settings.json`. Đặt `httpUrl` của máy chủ là URL vừa sao chép. Nếu đặt tên máy chủ là `dewee-workspace`, bạn có thể chạy `/mcp auth dewee-workspace`.

## Client thấy được gì

Sau khi đăng nhập, gọi `tools/list` để lấy tên, chức năng và schema đầu vào của từng công cụ dành cho kết nối này. Danh sách phụ thuộc vào cấu hình triển khai, vai trò hiện tại, phạm vi OAuth và quyền trên từng đối tượng. Qua endpoint này, ngay cả chủ sở hữu cũng chỉ mở được cuộc trò chuyện cá nhân, danh sách tác vụ cá nhân và trình duyệt kết nối của chính mình.

| Việc cần làm | Cách dùng công cụ |
|---|---|
| Tìm lịch chạy | `cron_list` trả về `jobs`, `hasMore` và `nextCursor` khi còn trang tiếp theo. Mặc định mỗi trang có 20 lịch, `limit` nhận giá trị từ 1 đến 100. Khi `hasMore` còn đúng, truyền con trỏ nhận được qua `cursor` và giữ nguyên bộ lọc, kể cả `includeDisabled`. Bỏ tham số con trỏ để xem lại từ đầu và thấy lịch mới. Con trỏ rỗng hoặc sai bị từ chối. |
| Sửa bản nháp workflow | Đọc bản nháp hiện tại bằng `workflows_get`. Gọi `workflows_update` với `id`, bản `draft` đã sửa và toàn bộ giá trị `updated_at` trong `expected_version`. Nếu nhận `VERSION_CONFLICT`, tải lại và đối chiếu thay đổi trước khi gửi lại. Theo chính sách mặc định, cập nhật này cần phê duyệt. Lưu bản nháp và xuất bản là hai thao tác riêng. Xem [Workflow](/docs/concepts/workflows). |
| Quản lý người được phép chỉnh sửa từ nhóm chat | `channels_writers_read` hỗ trợ `groups`, `list` và `test`. `channels_writers_write` hỗ trợ `add` và `remove`. Dùng `instance_id` và `group_id` trả về. Theo chính sách mặc định, cả hai công cụ đều yêu cầu phê duyệt. Xem [Kênh và danh bạ](/docs/console/channels-and-contacts). |
| Quản lý trình duyệt kết nối | Xem danh sách, đổi tên trình duyệt của bạn, kiểm tra quyền còn hiệu lực hoặc yêu cầu thu hồi. Để chia sẻ tab với agent, dùng extension. Xem [Extension Chrome](/docs/integrations/chrome-extension). |

Ở giai đoạn beta, từ Gateway v3.68.0-beta.4, hai công cụ cho agent thay đổi. [Danh mục công cụ](/docs/api/workspace-mcp-tools) theo bản phát hành ổn định nên chưa liệt kê các thay đổi này.

- `agents_credential_policy_get` đọc chính sách yêu cầu thông tin xác thực của agent: đã đặt chính sách chưa, các mục tiêu, công cụ `request_credentials` có bật không và các công tắc MCP trong cuộc trò chuyện. Công cụ không bao giờ trả về giá trị thông tin xác thực. Người gọi phải là chủ sở hữu hoặc quản trị viên workspace, và lệnh gọi cần phê duyệt trừ khi bật thực thi trực tiếp.
- `agents_update` nhận `human_handoff_config` để thay các tuyến Chuyển người phụ trách (Human Handoff) của agent. Cấu hình đang bật cần ít nhất một tuyến, và mỗi tuyến phải trỏ tới một cuộc trò chuyện mà agent đã tham gia trên một kênh đang bật của nó. Cấu hình đã tắt vẫn được chấp nhận kể cả khi các cuộc trò chuyện của nó không còn, nhưng các tuyến vẫn phải đúng định dạng. Không dùng chung được với `other_config`.

Việc xem hay đổi Quyền dùng thông tin xác thực, cũng như việc đổi Yêu cầu thông tin xác thực, chính sách yêu cầu thông tin xác thực hay các công tắc MCP trong cuộc trò chuyện, không bao giờ có ở đây, vì chỉ người thật thao tác với tư cách chính mình mới được đổi. Xem [Những cài đặt chỉ người thật được đổi](/docs/console/agents#những-cài-đặt-chỉ-người-thật-được-đổi).

## Thay đổi một lịch chạy

Đọc ID và `updatedAtMs` của lịch. Gọi `cron_toggle` với `jobId`, giá trị `enabled` mong muốn và, để tránh ghi đè thay đổi vừa xảy ra, `expected_version` dưới dạng chuỗi. Nếu gateway yêu cầu xác nhận, làm theo hướng dẫn trong phản hồi.

Ví dụ, để tạm dừng một lịch, dùng `{"jobId":"<job-id>","enabled":false,"expected_version":"<updatedAtMs>"}` với các giá trị vừa đọc. Nếu phiên bản xung đột, hãy xem lịch mới nhất trước khi quyết định có tiếp tục tạm dừng hay không.

## Phê duyệt và thử lại

Khi công cụ trả về `approval_id` đang chờ, hãy mở `decision_url` trong console đã đăng nhập. Kiểm tra thao tác, đối tượng và thay đổi được đề xuất. Với phê duyệt workspace thông thường, một chủ sở hữu hoặc quản trị viên khác sẽ quyết định. Nếu bạn là người duy nhất có một trong hai vai trò đó, bạn tự quyết định yêu cầu của mình trong hộp thư console. Khóa API, tin nhắn chat và thư trả lời qua email không thể duyệt yêu cầu.

Gọi `approval_status` với `approval_id` của bạn để xem thao tác và trạng thái. Khi còn `pending`, phản hồi có hướng dẫn bước tiếp theo và liên kết tới hộp thư nếu đã cấu hình. Yêu cầu đang chờ hoặc đã duyệt hiển thị thời điểm hết hạn. Khi trạng thái là `approved`, gọi lại đúng thao tác với nguyên bộ tham số và thêm `approval_id` để chạy một lần. Quyết định đã bị từ chối (`denied`), hết hạn (`expired`) hoặc đã sử dụng (`consumed`) không thể cho phép chạy lần nữa. Nếu vai trò của bạn thay đổi hoặc có thêm người đủ quyền duyệt khi bạn đang là người duyệt duy nhất, hãy gửi yêu cầu mới và bỏ ID cũ.

Cấu hình gateway `tools.mcp.workspace.direct_execution` (`GOCLAW_MCP_WORKSPACE_DIRECT_EXECUTION`) quyết định khi nào cần người xác nhận:

| Chế độ hoặc chính sách | Cách xử lý |
|---|---|
| `off` (mặc định) | Thao tác có yêu cầu phê duyệt sẽ mở yêu cầu. Các thao tác còn lại chạy trực tiếp. |
| `shadow` | Giữ nguyên bước phê duyệt. Trace hoặc log ghi nhận các lệnh có thể chạy trực tiếp. |
| `on` và `direct_when_authorized` | Khi đã đủ quyền OAuth, vai trò và phạm vi truy cập, thao tác chạy ngay. Thao tác có bước lập kế hoạch vẫn cần gửi lại đúng `plan_hash`. Với một số thao tác quản trị, thành viên hoặc người vận hành đủ điều kiện có thể xin quyền cho đúng một lần gọi. Chủ sở hữu hoặc quản trị viên khác quyết định. Người chỉ xem không thể xin quyền này. |
| `mandatory_control` | Luôn cần người xác nhận, kể cả khi sao lưu hoặc thu hồi quyền trình duyệt cá nhân. Quyết định phê duyệt không thay thế quyền OAuth, phạm vi hoặc quyền truy cập workspace còn thiếu. |

Các thay đổi ở cấp nền tảng và thao tác đọc nhạy cảm cần xác nhận đúng yêu cầu trên console. Riêng các thao tác cá nhân `sessions_patch`, `session_tasks_ensure`, `session_tasks_update`, `session_tasks_items_add`, `session_tasks_items_update`, `native_task_update` và `browser_devices_rename` chạy trực tiếp trên bản ghi thuộc chính chủ sở hữu. Nếu chính sách cho phép, chủ sở hữu nền tảng hiện tại có thể tự xác nhận yêu cầu cấp nền tảng của mình.

Nếu schema hỗ trợ `idempotency_key`, giữ nguyên khóa khi thử lại cùng thao tác. Với `sessions_patch` đã được duyệt và chạy xong, gọi lại với đúng tham số, khóa và quyết định cũ có thể trả kết quả ban đầu ngay cả sau khi làm mới token. Hệ thống kiểm tra lại quyền hiện tại và chủ sở hữu phiên. Đổi thao tác hoặc xóa phiên sẽ không lấy lại được kết quả đó. Với công cụ khác, kiểm tra quy tắc thử lại trước khi gửi lại lệnh ghi.

Ở chế độ chạy trực tiếp, schema có thể vẫn có `approval_id` để client hoàn tất yêu cầu cũ. Hãy xem schema hiện tại và phản hồi của máy chủ. Trace của thao tác workspace ghi lại cách xử lý như chạy trực tiếp, lập kế hoạch hay phê duyệt. Với các trường hợp từ chối có mã công khai, cả MCP và đường HTTP dùng API key đều trả về gợi ý an toàn cùng mã đối chiếu.

## Ngắt kết nối client

Mở **Ứng dụng đã kết nối** trên tab MCP của workspace để xem từng kết nối có quyền **Chỉ đọc**, **Đọc và ghi** hay **Quản lý nền tảng**. Khi bật tự động gia hạn, ứng dụng phải làm mới quyền ít nhất 30 ngày một lần và phải kết nối lại sau tối đa 90 ngày. Ngày kết thúc hiển thị là hạn cuối có thể gia hạn. Nếu không bật gia hạn, quyền truy cập hết sau khoảng năm phút và bạn phải đăng nhập lại. Chọn **Ngắt kết nối** để thu hồi quyền. Yêu cầu tiếp theo sẽ bị từ chối. Bạn cũng có thể [liệt kê và thu hồi quyền OAuth qua CLI](/docs/api/webhooks-and-mcp).

## Lỗi và giới hạn

| Bạn gặp tình huống nào? | Cách xử lý |
|---|---|
| Ứng dụng không được hỗ trợ, chưa đến bước cấp quyền | Kiểm tra đăng ký client và URI chuyển hướng. Với client dùng URL, OAuth issuer phải cho phép host cung cấp metadata. Nếu danh sách host này rỗng, client sẽ bị từ chối ngay cả khi đã bật Workspace MCP. |
| Không có workspace hoặc cần quyền nền tảng | Mở hoặc tạo workspace đủ điều kiện mà bạn có quyền quản lý truy cập API. Với workspace nền tảng, chủ sở hữu hiện tại cần bắt đầu lại từ ứng dụng AI và chọn quyền nền tảng. |
| Thiếu công cụ hoặc thao tác bị từ chối | Làm mới danh sách công cụ sau khi cấp lại quyền. Đọc mã lỗi và `hint`, kiểm tra quyền hiện tại, rồi gửi `correlation_id` cho bộ phận hỗ trợ nếu cần. Chi tiết trace mà người dùng được phép xem có thể chứa `reason_code` thuộc danh sách mã công khai cho biết lý do từ chối. |
| `401` hoặc workspace từ chối truy cập | Kết nối lại từ client. Kiểm tra workspace đã chọn còn hoạt động, đã bật tính năng và tài khoản của bạn vẫn có quyền truy cập. Token Agent MCP không dùng được tại đây. |
| `429` hoặc `503` | Nếu chạm giới hạn tần suất, chờ theo `Retry-After`. Nếu dịch vụ kiểm tra OAuth tạm thời gián đoạn, thử lại khi dịch vụ phục hồi. |
