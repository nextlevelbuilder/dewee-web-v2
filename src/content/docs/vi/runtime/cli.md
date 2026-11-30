---
title: Tham chiếu CLI
description: "Dòng lệnh dewee: global flag, cách CLI tìm gateway và key của bạn, định dạng đầu ra, và mọi nhóm lệnh cho agent, skill, workflow, bộ nhớ và quản trị."
section: runtime
order: 2
updated: 2026-11-30
---

Chính binary `dewee` dùng để chạy gateway cũng là client dòng lệnh của nó. Phần lớn lệnh nói chuyện với một gateway đang chạy qua HTTP hoặc WebSocket, trên máy hay từ xa, nên người vận hành có thể viết script cho gần như mọi việc làm được trong console. Một vài lệnh bảo trì làm việc trực tiếp với cơ sở dữ liệu và chỉ dùng trên máy chủ.

## Tra cứu lệnh

Các trang sau giới thiệu một số lệnh trong bản ổn định. Mỗi trang ghi rõ phiên bản và commit dùng để lấy cú pháp.

- [Agent, nhóm, phiên làm việc và kỹ năng](/vi/docs/runtime/cli-workspace)
- [Quy trình và lịch chạy](/vi/docs/runtime/cli-automation)
- [Bộ nhớ, kho tài liệu và tệp](/vi/docs/runtime/cli-knowledge)
- [Trace và mức sử dụng](/vi/docs/runtime/cli-observability)
- [Tình trạng runtime, thông báo nhóm, ghép đôi và cấp quyền miễn phí](/vi/docs/runtime/cli-operations)

Chạy `dewee meta commands -o json` để xem toàn bộ danh mục lệnh của bản CLI đang cài. Trước khi dùng một gateway khác, chạy `dewee version --check-server -o json` để kiểm tra phiên bản giao thức CLI mà gateway chấp nhận. Các thao tác bạn thực hiện được phụ thuộc vào quyền truy cập, phiên bản sản phẩm và những tính năng đã bật.

### Tra cứu theo nhóm lệnh

| Nhóm lệnh | Hướng dẫn |
|---|---|
| <span id="dewee-admin-access-grants"></span>`dewee admin access-grants` | Xem quy trình cấp quyền ở cuối trang. |
| <span id="dewee-decisions"></span>`dewee decisions` | Xem [chính sách quyết định](/vi/docs/concepts/decision-layer). |
| <span id="dewee-mcp-connect-config"></span>`dewee mcp connect-config` | Xem cách [kết nối ứng dụng MCP](/vi/docs/api/webhooks-and-mcp). |
| <span id="dewee-referral"></span>`dewee referral` | Dùng `dewee referral --help` để xem các lệnh giới thiệu có trong bản CLI đang cài. |
| <span id="dewee-rooms"></span>`dewee rooms` | Xem [phòng làm việc của nhóm](/vi/docs/concepts/agent-teams). |
| <span id="dewee-router"></span>`dewee router` | Xem [trạng thái và quyền truy cập Dewee Router](/vi/docs/integrations/dewee-router). |
| <span id="dewee-triggers"></span>`dewee triggers` | Xem [sự kiện và webhook](/vi/docs/api/webhooks-and-mcp). |
| <span id="dewee-work-requests"></span>`dewee work-requests` | Dùng `dewee work-requests --help` để xem các thao tác xử lý yêu cầu công việc. |

### Tìm thêm nhóm lệnh

Thêm `--help` sau tên nhóm để xem các lệnh và tùy chọn trong bản CLI đang cài, ví dụ `dewee fleet --help`.

| Chủ đề | Nhóm lệnh |
|---|---|
| CLI và runtime | <span id="dewee-cli-credentials"></span>`dewee cli-credentials`, <span id="dewee-meta"></span>`dewee meta`, <span id="dewee-product"></span>`dewee product`, <span id="dewee-version"></span>`dewee version`, <span id="dewee-selfhost"></span>`dewee selfhost`, <span id="dewee-rgd"></span>`dewee rgd` |
| Workspace và công cụ của agent | <span id="dewee-workspace"></span>`dewee workspace`, <span id="dewee-teams"></span>`dewee teams`, <span id="dewee-devbox"></span>`dewee devbox`, <span id="dewee-browser"></span>`dewee browser`, <span id="dewee-tools"></span>`dewee tools`, <span id="dewee-identity"></span>`dewee identity`, <span id="dewee-interactions"></span>`dewee interactions` |
| Kênh và tích hợp | <span id="dewee-bitrix-portal"></span>`dewee bitrix-portal`, <span id="dewee-broadcast"></span>`dewee broadcast`, <span id="dewee-webchat-integrations"></span>`dewee webchat-integrations` |
| Cụm máy và vận hành | <span id="dewee-admin"></span>`dewee admin`, <span id="dewee-fleet"></span>`dewee fleet`, <span id="dewee-fleet-worker"></span>`dewee fleet-worker`, <span id="dewee-ops"></span>`dewee ops`, <span id="dewee-staff"></span>`dewee staff`, <span id="dewee-tenant"></span>`dewee tenant`, <span id="dewee-feature-flags"></span>`dewee feature-flags` |
| Giá và định tuyến | <span id="dewee-license"></span>`dewee license`, <span id="dewee-metrics-sharing"></span>`dewee metrics-sharing`, <span id="dewee-optimize"></span>`dewee optimize`, <span id="dewee-pricing"></span>`dewee pricing`, <span id="dewee-routing"></span>`dewee routing` |

## Global flag

Các flag này dùng được với mọi lệnh, đặt trước hay sau subcommand đều được.

| Flag | Ý nghĩa |
|---|---|
| `--server` | URL của gateway cần gọi |
| `--token` | Bearer token cho gateway đó: gateway token hoặc một API key |
| `--tenant` | ID hoặc slug của tenant sẽ thao tác |
| `--user-id` | User ID ghi nhận cho mục đích truy vết. Mặc định: `system` |
| `--config` | File cấu hình cho các lệnh đọc cấu hình trên máy |
| `--request-id` | ID dùng để đối chiếu các yêu cầu gửi tới gateway trong lần chạy này |
| `--timeout` | Thời gian tối đa cho một yêu cầu tới gateway, ví dụ `30s` |
| `-v`, `--verbose` | Log ở mức debug |

Chạy `dewee` không kèm subcommand sẽ khởi động gateway; không có lệnh start riêng. `dewee version` in ra phiên bản và số hiệu protocol, và mỗi lệnh đều tự mô tả flag của mình trong phần help đi kèm.

## Gọi một gateway từ xa

Đặt `DEWEE_API_KEY` bằng công cụ quản lý bí mật mà bạn dùng với shell, rồi trỏ CLI tới gateway đã cấp key. Ví dụ:

```bash
export DEWEE_SERVER=https://dewee.example.com
dewee agent list --json
```

CLI xác định từng giá trị theo thứ tự sau:

- **Server:** `--server`, rồi `DEWEE_SERVER`, rồi `GOCLAW_SERVER` hoặc `GOCLAW_GATEWAY_URL`, rồi host và cổng trong cấu hình trên máy. Giá trị cuối cùng là `http://127.0.0.1:18790`.
- **Key:** `--token`, rồi `DEWEE_API_KEY`, rồi `GOCLAW_GATEWAY_TOKEN`, rồi cấu hình trên máy.
- **Tenant:** `--tenant`, rồi `DEWEE_TENANT_ID`, rồi `GOCLAW_TENANT_ID`. Giá trị được gửi trong header `X-GoClaw-Tenant-Id`.

> [!NOTE]
> Để an toàn, CLI không gửi `DEWEE_API_KEY` trong biến môi trường tới một `--server` khác với `DEWEE_SERVER`. Hãy truyền `--token` rõ ràng khi bạn cố ý trỏ tới một gateway khác.

Tạo API key ở trang **API key & tài liệu** trong console, hoặc bằng `dewee api-keys create`. Xem [Xác thực](/docs/api/authentication) để biết về phạm vi quyền.

## Định dạng đầu ra

Ở chế độ JSON, đọc kết quả thành công từ stdout. Khi lệnh thất bại, dòng cuối của stderr chứa lỗi theo định dạng `dewee.error.v1`. Dùng `error.code` để chọn cách xử lý. Mã thoát 2 báo đầu vào không hợp lệ, 3 là lỗi xác thực, 4 là thiếu quyền, 5 là không tìm thấy tài nguyên, 6 là xung đột và 7 là lỗi kết nối hoặc hết thời gian chờ phía CLI. Các lỗi khác, kể cả phiên bản CLI không tương thích, dùng mã 1.

Không có flag đầu ra chung. Phần lớn lệnh đọc dữ liệu nhận `--json` để xuất dạng máy đọc được. `traces`, `usage`, `fleet` và `cli-credentials` dùng `-o table` hoặc `-o json`, còn `workflows`, `memory`, `vault`, `kg` và `files` nhận cả hai. Với `backup`, `tenant-backup` và `skills export`, `-o` là đường dẫn file đầu ra.

```bash
dewee usage summary --period 7d -o json
dewee mcp list --json
```

## Thiết lập và chẩn đoán

| Lệnh | Tác dụng |
|---|---|
| <span id="dewee-onboard"></span>`dewee onboard` | Thiết lập lần đầu trên máy chủ: cơ sở dữ liệu, secret, migration, `.env.local` |
| <span id="dewee-setup"></span>`dewee setup` | Trình hướng dẫn cho provider, model, agent và channel. Cần gateway đang chạy |
| <span id="dewee-workspace-setup"></span>`dewee workspace-setup` | `next` thực hiện lượt tiếp theo của quy trình thiết lập workspace có hướng dẫn trong console; `--replace-key`, có thể kèm `--step <id>`, yêu cầu nhập key mới cho một provider đã lưu. Xem [Trang Tổng quan](/docs/console/overview#trang-tổng-quan) |
| <span id="dewee-doctor"></span>`dewee doctor` | In phiên bản, đường dẫn cấu hình và trạng thái cơ sở dữ liệu |
| <span id="dewee-config"></span>`dewee config` | `show` (đã che secret), `path`, `validate` |
| <span id="dewee-auth"></span>`dewee auth` | `status` và `logout` cho tài khoản ChatGPT kết nối qua gateway |

## Agent và hội thoại

| Lệnh | Subcommand |
|---|---|
| <span id="dewee-agent"></span>`dewee agent` | `list`, `get`, `status`, `add`, `update`, `delete`, `chat`; `files` để đọc và đặt các file ngữ cảnh của agent; `evolution` cho các đề xuất cải thiện; `access` cho quyền chia sẻ agent |
| <span id="dewee-sessions"></span>`dewee sessions` | `list`, `get`, `history`, `status`, `send`, `rename`, `reset`, `delete` |
| <span id="dewee-contacts"></span>`dewee contacts` | `list`, `get`, `merge`, `unmerge` |
| <span id="dewee-pairing"></span>`dewee pairing` | `list`, `approve`, `revoke` cho người gửi từ ứng dụng chat đang chờ được cấp quyền |
| <span id="dewee-tasks"></span>`dewee tasks` | `comments list` và `comments add` trên task của nhóm agent |

Lệnh `merge` và `unmerge` contact nhận tối đa 500 ID mỗi yêu cầu, tính cả ID trùng. Lựa chọn lớn hơn trả lỗi kiểm tra mà không thay đổi một phần contact; hãy chia thành nhiều yêu cầu và kiểm tra từng kết quả.

Dùng `dewee contacts merge --contact <id> --contact <id>` để gộp liên hệ hoặc `dewee contacts unmerge --contact <id>` để tách một liên hệ. Với Vault, `dewee vault link batch <doc-id>... -o json` trả về mảng liên kết đi từ các tài liệu được phép xem trong tenant hiện tại. Dùng UUID đầy đủ của tài liệu. Chia danh sách dài hơn 500 mục trước khi gửi. Nếu yêu cầu bị từ chối, lệnh không trả kết quả từng phần. Dùng `dewee vault links <doc-id>` để xem cả liên kết đi và đến.

`dewee agent chat` mở một cuộc trò chuyện tương tác với agent có tên trong `--name` (mặc định `default`). Thêm `--message` để hỏi đáp một lần, và `--session` để tiếp tục một session.

Với `dewee agent chat`, ngữ cảnh người gọi được chọn theo thứ tự: `--user-id` tường minh, `GOCLAW_GATEWAY_USER_ID`, `GOCLAW_USER_ID` cũ, rồi `system`. Biến môi trường rỗng được coi là chưa đặt; cờ rỗng tường minh, giá trị chỉ có khoảng trắng hoặc chứa ký tự điều khiển ASCII bị từ chối trước khi kết nối. Khoảng trắng hai đầu được bỏ. Lệnh HTTP không dùng giá trị dự phòng cũ. Ngữ cảnh này không chứng minh danh tính hay quyền: gateway vẫn kiểm tra ràng buộc credential, vai trò, tenant và tư cách thành viên.

```bash
dewee agent chat --name support-bot --message "Summarise today's open tickets"
```

## Năng lực

| Lệnh | Subcommand |
|---|---|
| <span id="dewee-providers"></span>`dewee providers` | `list`, `add`, `update`, `delete`, `verify`; `access` cho quyền và chế độ mở/giới hạn |
| <span id="dewee-skills"></span>`dewee skills` | `list`, `show`, `upload`, `export`, `promote`, `metrics`, `activity`; cùng `access`, `grant`, `revoke`, `deps`, `evolve` và `suggestions` |
| <span id="dewee-mcp"></span>`dewee mcp` | `list`, `get`, `tools`, `test`, `reload`, `connect-config` (`--auth oauth` cho client đăng nhập bằng Dewee thay vì dùng key); `access`, `grant`, `revoke`; `oauth` cho server đăng nhập bằng OAuth; `authorizations` (`list`, `revoke`) cho quyền OAuth đã cấp với Agent MCP và Workspace MCP, xem [Webhook và MCP](/docs/api/webhooks-and-mcp#xem-và-thu-hồi-ứng-dụng-đã-kết-nối) |
| <span id="dewee-packages"></span>`dewee packages` | `list`, `get`, `runtimes`, `install`, `remove`, `verify`, `logs`; `approvals` để phê duyệt hoặc từ chối yêu cầu cài đặt; `access` cho quyền và chế độ mở/giới hạn |
| <span id="dewee-hooks"></span>`dewee hooks` | Chỉ có `access`: hook chạy cho những agent nào và ai được sửa nó |
| <span id="dewee-channels"></span>`dewee channels` | `list`, `add`, `delete` |
| <span id="dewee-tts"></span>`dewee tts`, <span id="dewee-stt"></span>`dewee stt` | Provider giọng nói và `config` của chúng |

Mỗi nhóm `access` có `list`, `grant`, `set-level`, `revoke` và `activity`; riêng provider và package có thêm `mode get` và `mode set`. Các mức quyền, chế độ và những gì được kiểm tra được giải thích ở [Cấp quyền theo tài nguyên](/docs/security/access-grants).

### Writer của nhóm kênh

`dewee channels writers groups <instance-id>` liệt kê nhóm và số writer theo thứ tự. `list <instance-id> --group <scope>` liệt kê writer (nhóm trống trả `[]` với `-o json`), còn `test <instance-id> --group <scope> --user <id>` trả `allowed` và `reason`. Dùng `add <instance-id> --group <scope> --user <id>`, có thể thêm `--display-name`, `--username` hoặc `--dry-run`. Dùng `remove <instance-id> --group <scope> --user <id> --yes`, hoặc `--dry-run` để xem trước; lệnh xóa không hỏi lại và bắt buộc một trong hai cờ.

Mọi lệnh đều nhận `-o json`. Phạm vi nhóm là `group:<channel>:<chatId>`, hoặc `guild:<guildId>:*` trên Discord. Thêm và xóa yêu cầu quyền admin. Mã thoát là 2 khi dữ liệu không hợp lệ, 4 khi không đủ quyền, 5 khi không tìm thấy instance hoặc writer, và 6 khi xóa writer cuối cùng.

## Tự động hoá

| Lệnh | Subcommand |
|---|---|
| <span id="dewee-cron"></span>`dewee cron` | `list`, `get`, `create`, `update`, `toggle`, `run`, `runs`, `status`, `delete` |
| <span id="dewee-workflows"></span>`dewee workflows` | `list`, `show`, `create`, `validate`, `apply`, `export`, `publish`, `rollback`, `enable`, `disable`, `trigger`, `delete`, `node-types`; `runs` để liệt kê, xem, theo dõi, huỷ hoặc chạy lại |
| <span id="dewee-heartbeat"></span>`dewee heartbeat` | `get`, `set`, `toggle`, `test`, `logs`, `targets` |
| <span id="dewee-reflex"></span>`dewee reflex` | `status`, `config` (`set`, `set-key`, `reset`), `settings`, `overrides` (`set`, `reset`), `decisions`, `test`, `eval`; xem [Lớp quyết định](/docs/concepts/decision-layer) |

Dùng `workflows create <slug> <name> --agent <id-or-key>` hoặc `workflows set-agent <workflow> <agent>` để gắn workflow với agent. `workflows set-agent <workflow> --clear` gỡ liên kết. Xem [quyền trên agent và cách workflow chạy](/vi/docs/concepts/workflows).

Workflow có thể được giữ dưới dạng file và áp dụng từ CI:

```bash
dewee workflows validate -f workflow.json
dewee workflows apply -f workflow.json
```

Để tránh ghi đè chỉnh sửa đồng thời của bản nháp, dùng `--expected-version <updated_at>` như hướng dẫn trong [Workflow](/docs/concepts/workflows). CLI phiên bản cũ vẫn được hỗ trợ; riêng cập nhật có điều kiện cần gateway tương thích.

Để xem danh sách lịch theo trang, dùng `dewee cron list --limit 20 --json`; truyền `nextCursor` được trả về qua `--cursor` để xem tiếp, và giữ `--all` nếu đã dùng. Khi không có cờ phân trang, JSON vẫn là mảng đầy đủ. Nếu gateway cũ không cung cấp metadata phân trang, CLI báo lỗi tương thích thay vì thử lại bằng yêu cầu không giới hạn.

## Bộ nhớ, tri thức và file

| Lệnh | Subcommand |
|---|---|
| <span id="dewee-memory"></span>`dewee memory` | `list`, `get`, `search`, `chunks`, `put`, `delete`, `index`, `index-all`. Cần `--agent` |
| <span id="dewee-vault"></span>`dewee vault` | `list`, `get`, `search`, `tree`, `links`, `graph`, `upload`, `rescan`, `link`, `enrichment` |
| <span id="dewee-kg"></span>`dewee kg` | Knowledge graph: `entities`, `entity`, `traverse`, `stats`, `extract`, `dedup`, `merge` |
| <span id="dewee-files"></span>`dewee files` | `list`, `get`, `upload`, `delete`, `move`, `size` |

## Quan sát và quản trị

| Lệnh | Subcommand |
|---|---|
| <span id="dewee-traces"></span>`dewee traces` | `list`, `get`, `follow`, `timeline`, `export` |
| <span id="dewee-usage"></span>`dewee usage` | `summary`, `list`, `timeseries`, `events`, `runs`, `route-choices`, `snapshots` |
| <span id="dewee-activity"></span>`dewee activity` | `list` |
| <span id="dewee-api-keys"></span>`dewee api-keys` | `list`, `create`, `revoke` |
| <span id="dewee-settings"></span>`dewee settings`, <span id="dewee-system-config"></span>`dewee system-config` | `list`, `get`, `set` (và `reset` cho settings) |
| <span id="dewee-import-export"></span>`dewee import-export` | `preview`, `import` |
| <span id="dewee-workstations"></span>`dewee workstations` | `list`, `create`, `delete` |

Khi đọc hoặc xuất trace, lỗi lưu trữ tạm thời không chứng minh trace đã bị xóa; hãy thử lại sau khi dịch vụ phục hồi. Nếu tải xuống bị gián đoạn, hãy thử lại. `dewee traces export <id>` không ghi file khi cây vượt quá mười cấp con hoặc có vòng lặp; hãy xuất trace con sâu hơn bằng ID riêng. Xem [Tracing](/docs/concepts/tracing) để biết mã lỗi và trace con đã được dọn.

## Bảo trì máy chủ

Người vận hành nền tảng có thể dùng `dewee tenant members list|add|remove` với gateway token và owner ID nền tảng đã cấu hình. Credential khác nhận `PERMISSION_DENIED` (mã thoát 4). `list` hỗ trợ `--role`, `--limit` (1–500), `--offset`, `-o json` và trả `{users, total, limit, offset}`. `add` thêm thành viên hoặc đổi vai trò qua `--role` (mặc định `member`), hỗ trợ `--dry-run`. `remove` cần `--yes` hoặc `--dry-run`; thành viên không tồn tại trả `NOT_FOUND` (mã 5). Tenant ngoài tenant nền tảng phải giữ ít nhất một owner: hãy thêm owner khác trước khi gỡ hoặc hạ vai trò owner cuối, nếu không lệnh trả `CONFLICT` (mã 6). Workspace khách hàng tự quản lý lời mời và vai trò trong ứng dụng. Credential của workspace thông thường không thể quản lý tenant khác.

### Cấp quyền miễn phí cho người vận hành

Super admin có thể xem trước một lô bằng tệp chứa tối đa 100 địa chỉ, mỗi dòng một địa chỉ. Dùng idempotency key mới cho mỗi lô mới.

```bash
dewee admin access-grants bulk-issue --emails-file recipients.txt --mode shared_saas --days 90 --reason "Partner access" --idempotency-key <batch-key> --dry-run
```

Kiểm tra kết quả từng dòng. Hệ thống bỏ qua địa chỉ sai, mục trùng lặp và người đã có quyền cùng loại còn hiệu lực. Để cấp quyền, chạy lại đúng lệnh CLI sau khi bỏ `--dry-run` và xác nhận. Với REST hoặc MCP, đặt `dryRun: false` và chuyển `previewDigest` ban đầu vào `confirmDigest`. Kết quả từng dòng là `issued` (vừa cấp), `already_issued` (đã cấp), `skipped` (bỏ qua), `failed` (lỗi) hoặc `not_attempted` (chưa xử lý). Nếu hết thời gian chờ hoặc chỉ một phần lô hoàn tất, hãy dùng lại danh sách và key cũ để xử lý tiếp. Thêm `--notify` để gửi email. Người nhận cũng có thể [nhận quà bằng địa chỉ email đã xác minh](/vi/docs/console/support-and-billing). Mỗi người vận hành được xác nhận tối đa 10 lô mới mỗi giờ.

Khi xác nhận ở chế độ không tương tác hoặc đọc danh sách từ đầu vào chuẩn (`--emails-file -`), thêm `--yes`. Các dòng trống và dòng bắt đầu bằng `#` được bỏ qua. CLI trả `PARTIAL_FAILURE` nếu có dòng lỗi hoặc chưa được xử lý. Nếu yêu cầu khác với bản xem trước, CLI báo xung đột (mã thoát 6). Hãy xem trước yêu cầu đã thay đổi rồi mới xác nhận.

Thêm `--until-done` để tự động xử lý tiếp các dòng `not_attempted`, với số vòng tối đa do `--max-rounds` quy định (mặc định 5, tối đa 20). Dùng `--csv <file>` để lưu kết quả từng người nhận. Tệp có địa chỉ email trong danh sách bạn cung cấp và lược bỏ token nhận quà. Với REST hoặc MCP, đặt `resultDetail: "exceptions"` để nhận số liệu tổng hợp cùng các dòng cần xử lý.

Các công cụ ghi của ACP Operations MCP gồm `ops_access_grants_issue`, `ops_access_grants_bulk_issue`, `ops_access_grants_revoke` và `ops_access_grants_extend`. Các công cụ này yêu cầu scope `access_grants:admin` của super admin và `DEWEE_ADMIN_ACCESS_GRANT_MCP_WRITES_ENABLED=true`. Cấp theo lô còn yêu cầu `DEWEE_ADMIN_ACCESS_GRANT_BULK_ENABLED=true`. Kết nối chỉ đọc không thể tìm thấy hoặc gọi các công cụ này. Với REST, dùng `POST /api/access-grants/bulk`. Xem [các tùy chọn CLI của bản phát hành](/vi/docs/runtime/cli-operations#dewee-admin-access-grants-bulk-issue).

### Kiểm tra tình trạng runtime

Dùng Gateway token có master scope để chạy `dewee ops status` và xem bản tóm tắt. Chạy `dewee ops status -o json` để đọc kết quả có cấu trúc. Kết quả gồm phiên bản runtime và schema, thời gian hoạt động, số CPU và mức tải, bộ nhớ và dung lượng đĩa còn trống, độ trễ cơ sở dữ liệu, số workspace, số lượt chạy và số lượt lỗi gần đây cùng số lượt đang chờ. JSON còn trả về dung lượng cơ sở dữ liệu khi đo được. Nếu thiếu số liệu, kết quả liệt kê những mục chưa thu thập được.

Nếu nhận mã `503` với thông báo “not configured”, quản trị viên cần cấu hình cặp khóa chỉ đọc dành riêng cho trạng thái runtime. Xem [biến môi trường runtime](/vi/docs/runtime/environment-variables).

Để đọc lần lấy mẫu gần nhất của nền tảng quản trị, dùng `dewee admin cells list --cell <cell-key> -o json` với thông tin xác thực quản trị có scope `ops:read`. Bỏ `--cell` để liệt kê mọi cell. Công cụ ACP MCP tương ứng là `ops_cells_list`, có thể lọc theo `cellKey`. Kết quả cho biết cell có kết nối được và còn nhận workspace mới hay không, cảnh báo nào đang tắt thông báo, cảnh báo nào đang diễn ra và số liệu lần cuối thu thập thành công. Nếu mất kết nối, kiểm tra `snapshot.collected_at` để biết tuổi của số liệu. Lần thăm dò gần nhất có thể mới hơn. Cell key sai định dạng cho mã thoát 2, còn cell không tồn tại cho mã 5. Client MCP dùng số liệu đã lấy mẫu. Lệnh đọc trực tiếp runtime yêu cầu Gateway token.

### Bảo trì dữ liệu

Phần lớn các lệnh này chạy trên máy chủ gateway và làm việc trực tiếp với cơ sở dữ liệu và thư mục dữ liệu. Riêng `tenant-transfer` đi qua gateway và cần key của owner hoặc admin.

| Lệnh | Tác dụng |
|---|---|
| <span id="dewee-upgrade"></span>`dewee upgrade` | Nâng cấp schema và dữ liệu. `--status` và `--dry-run` để kiểm tra trước |
| <span id="dewee-migrate"></span>`dewee migrate` | `up`, `down`, `version`, `force`, `goto` để khắc phục sự cố |
| <span id="dewee-backup"></span>`dewee backup` | Sao lưu toàn bộ cơ sở dữ liệu và file |
| <span id="dewee-restore"></span>`dewee restore` | Khôi phục bản sao lưu. `--dry-run` để xem trước, `--force` để áp dụng, `smoke` để thử trên cơ sở dữ liệu tạm |
| <span id="dewee-tenant-backup"></span>`dewee tenant-backup`, <span id="dewee-tenant-restore"></span>`dewee tenant-restore` | Tương tự cho một tenant; xem trước [giới hạn khôi phục dữ liệu riêng tư](/vi/docs/concepts/multi-tenancy) |
| <span id="dewee-tenant-transfer"></span>`dewee tenant-transfer` | Xem trước, sao chép hoặc di chuyển tài nguyên giữa các tenant. Đang beta; chỉ với PostgreSQL |

Cách dùng an toàn được hướng dẫn trong [Cài đặt và chạy gateway](/docs/runtime/install-and-run#sao-lưu-và-khôi-phục).

Nếu `tenant-transfer` bị gián đoạn và bạn có operation ID, hãy kiểm tra `dewee tenant-transfer status <operation-id> --json` trước khi thử lại. Yêu cầu dùng cùng `--idempotency-key` báo lỗi đã phục hồi nếu lần chuyển dừng trước khi lấy được runtime lease; sau khi xem kết quả, hãy tạo thao tác mới nếu cần. Xem [Chuyển giữa các tenant](/vi/docs/concepts/multi-tenancy).
