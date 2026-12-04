---
title: Xác thực
description: "Cách xác thực với API của dewee: tạo API key, chọn scope phù hợp, gửi key qua HTTP và WebSocket, và xử lý khi key hết hạn, bị thu hồi hoặc tenant thay đổi."
section: api
order: 2
updated: 2026-12-04
---

Mọi lời gọi tới runtime, trừ các endpoint kiểm tra sức khoẻ, đều mang theo credential. Với script, tích hợp và CLI, credential đó là **API key**: gắn với một tenant, bị giới hạn bởi scope, và thu hồi được bất cứ lúc nào. Trang này giải thích cách tạo và cách gửi key.

## Các loại credential

| Credential | Ai dùng | Ghi chú |
|---|---|---|
| API key | Script, tích hợp, CI, CLI, client MCP | Có scope, gắn với tenant, có thể hết hạn. Đây là loại nên dùng |
| Gateway token | Người vận hành runtime On-Premises | Toàn quyền admin trên gateway. Giữ trên máy chủ, đừng giao cho tích hợp |
| Secret của webhook | Hệ thống gọi vào webhook | Chỉ có hiệu lực với webhook đó. Xem [Webhook và MCP](/docs/api/webhooks-and-mcp) |

Gateway lắng nghe trên địa chỉ loopback mà không có gateway token sẽ không đòi credential nào, để phục vụ việc phát triển trên máy cá nhân. Khi gateway nằm sau reverse proxy trên cùng máy, hãy đặt `GOCLAW_REQUIRE_AUTH=1` để mọi bên gọi đều phải xác thực; xem [Cài đặt và chạy gateway](/docs/runtime/install-and-run#sau-reverse-proxy-trên-cùng-máy).

## Tạo API key

**Trong console**, mở **API key & tài liệu**, chọn **Tạo key**, chọn mức **Quyền truy cập** và thời hạn, rồi tạo key. Các mức là **Đọc**, **Đọc và ghi**, **MCP đọc** và **MCP đọc và ghi**; thời hạn có thể là 1 giờ, 1 ngày, 30 ngày, 90 ngày hoặc không hết hạn. Key chỉ hiện một lần, hãy chép ngay vào trình quản lý secret. Việc tạo hoặc xoay vòng key giới hạn 20 lần mỗi giờ, còn thu hồi là 30 lần mỗi giờ.

**Bằng CLI**, admin có thể tạo key với scope cụ thể:

```bash
dewee api-keys create --name "ci-deploy" --scopes operator.read,operator.write
```

**Qua HTTP**, gửi `POST /v1/api-keys` kèm `name`, danh sách `scopes` và, tuỳ chọn, `expires_in` tính bằng giây. Quản lý key cần quyền admin.

Key có dạng `goclaw_` theo sau là 32 ký tự hexa. Runtime chỉ lưu hash SHA-256, nên key bị mất không khôi phục được, chỉ thay thế được.

## Scope

| Scope | Cho phép | Vai trò tương ứng |
|---|---|---|
| `operator.read` | Quyền đọc | Viewer |
| `operator.write` | Đọc và ghi cho công việc hằng ngày | Operator |
| `operator.approvals` | Phê duyệt các lệnh đang bị giữ | Operator |
| `operator.pairing` | Quản lý thiết bị trình duyệt đã ghép nối | Operator |
| `operator.admin` | Mọi thứ, kể cả API key và cấu hình hệ thống | Admin |
| `mcp.tools.read`, `mcp.tools.write` | Chỉ endpoint MCP công khai | Không có vai trò nào ngoài `/mcp/server` |

Key nhận vai trò cao nhất mà các scope của nó cho phép. Key chỉ có scope MCP bị từ chối ở mọi nơi trừ `POST /mcp/server`, và phải gắn với một owner, là người có quyền truy cập agent mà key sẽ dùng.

## Key cá nhân để đăng nhập Runtime Gateway Dashboard

**API key cá nhân** gắn với một người (`--owner-id`) và một tenant (`--tenant-id`). Một số cài đặt của agent chỉ nhận chủ sở hữu hoặc quản trị viên workspace thao tác với tư cách chính mình, nên gateway token dùng chung không đổi được. Ở giai đoạn beta, từ Gateway v3.68.0-beta.4, Runtime Gateway Dashboard có nút **Đăng nhập bằng chính bạn** trên các cài đặt đó: dán key cá nhân vào để thẻ trình duyệt chuyển sang dùng key ấy, hoặc nhờ chủ sở hữu gateway tạo key cho bạn ngay tại đó (scope admin, hiệu lực 12 giờ, chỉ hiện một lần). Chỉ chủ sở hữu gateway mới gắn được key với một người; người khác sẽ bị từ chối. Bằng CLI, chủ sở hữu gateway chạy:

```bash
dewee api-keys create --name "dashboard" --scopes operator.admin --tenant-id <tenant> --owner-id <user-id> --expires-in 86400
```

Dùng `operator.admin` để đổi Yêu cầu thông tin xác thực và các công tắc MCP trong cuộc trò chuyện. Nếu chỉ cần Quyền dùng thông tin xác thực, `operator.read` cho phép xem và `operator.write` cho phép đổi. Hãy đặt thời hạn cho key và thu hồi khi không còn cần. Kiểm tra một key được đổi những gì bằng `dewee auth settings-authority`; ý nghĩa từng nguyên nhân từ chối có trong [Những cài đặt chỉ người thật được đổi](/docs/console/agents#những-cài-đặt-chỉ-người-thật-được-đổi).

## Gửi key

Qua HTTP, gửi key dưới dạng bearer token:

```http
GET /v1/agents HTTP/1.1
Host: dewee.example.com
Authorization: Bearer <api-key>
```

Trên WebSocket, đặt key vào trường `token` của request `connect` đầu tiên. Nếu gửi `connect` lần nữa trên cùng socket, credential mới thay hẳn credential cũ, và một `connect` thất bại sẽ đưa socket về trạng thái chưa đăng nhập. Đường dẫn tới file và media cũng có thể mang token qua tham số `?token=`, cho những chỗ không đặt được header.

Các header tuỳ chọn giúp request rõ ràng hơn:

| Header | Mục đích |
|---|---|
| `X-GoClaw-User-Id` | Người dùng cuối mà request thay mặt, tối đa 255 ký tự |
| `X-GoClaw-Tenant-Id` | Tenant cần thao tác, khi credential truy cập được nhiều tenant |
| `Accept-Language` | Ngôn ngữ cho thông báo và lỗi |

Chữ `GoClaw` trong tên header là tên gốc của runtime; hãy dùng đúng như trên.

`X-GoClaw-User-Id` chỉ cho biết request làm việc trên dữ liệu của ai. Header này không bao giờ thay đổi việc key được phép làm: với key không gắn owner, ghi tên owner của workspace hay một admin cũng không cho request vai trò của họ. Key giữ vai trò mà các scope của nó cho phép, trong chính tenant của nó. Để thao tác với vai trò của owner hay admin, hãy dùng key gắn với đúng người đó.

Khi quản trị tenant, API key gắn owner và phiên khách hàng dùng owner đã được ràng buộc; phiên khách hàng còn cần scope riêng của endpoint. Header người dùng do bên gọi cung cấp không cấp quyền quản trị tenant cho key không có owner. Quyền quản trị bằng gateway token và phạm vi toàn cục hoặc tenant là những bước kiểm tra riêng.

## Kiểm tra key

`GET /v1/auth/token/status` cho biết key hoặc token có hợp lệ không, là cách nhanh để thử một tích hợp mới. Từ terminal, bất kỳ lệnh đọc nào cũng làm được việc tương tự:

```bash
DEWEE_SERVER=https://dewee.example.com DEWEE_API_KEY=<api-key> dewee agent list --json
```

## Hết hạn, thu hồi và thay đổi tenant

- Key hết hạn hoặc đã thu hồi bị từ chối ngay từ request tiếp theo.
- Các session WebSocket đang mở được kiểm tra lại trước mỗi thao tác. Nếu key bị thu hồi hoặc hết hạn, hay tenant bị tạm ngưng, session nhận `TENANT_ACCESS_REVOKED`. Thay đổi scope sẽ cập nhật vai trò của session.
- Thu hồi key trong console, bằng `dewee api-keys revoke`, hoặc bằng `POST /v1/api-keys/{id}/revoke`. Thu hồi không thể hoàn tác.

Với bản cài SQLite, quá trình nâng cấp giữ nguyên thời điểm hết hạn key cũ và thời gian gia hạn của secret trước đó được tạo trên máy không dùng UTC. Scope của key không thay đổi. Hãy sao lưu trước khi nâng cấp và dùng quy trình sao lưu đã hướng dẫn để rollback; xem [Cài đặt và vận hành](/docs/runtime/install-and-run#sao-lưu-và-khôi-phục).

> [!TIP]
> Cấp cho mỗi tích hợp một key riêng, với scope hẹp nhất đủ dùng và có thời hạn. Khi có sự cố, bạn thu hồi một key mà không làm hỏng các key khác.

## Thử nghiệm danh tính và liên kết Connect

Khi chế độ thử danh tính được bật trên bản development, hãy dùng người dùng thử mô phỏng cho cả trao đổi session lẫn xác minh Connect handoff hoặc OIDC. Chế độ thử từ chối danh tính thật; để thử với người thật, dùng ứng dụng đã tắt chế độ thử. Nếu liên kết Connect hết hạn, hãy bắt đầu lại quy trình kết nối. Thời điểm dọn dẹp không thay đổi cách khôi phục này.

## Lỗi thường gặp

| Mã | Ý nghĩa |
|---|---|
| `401` | Thiếu credential, credential không tồn tại, đã hết hạn hoặc bị thu hồi |
| `403` | Key hợp lệ nhưng scope không cho phép thao tác, ví dụ ghi bằng key Read |
| `409` | Trong console, workspace chưa khởi tạo xong nên chưa tạo được key |
| `429` | Quá nhiều request; chờ theo thời gian trong `Retry-After`. Ở các endpoint MCP, mã lỗi bắt đầu bằng `tenant_` nghĩa là cả workspace đã vượt ngân sách, không riêng key của bạn; xem [Giới hạn, hạn mức và thu hồi key](/docs/api/webhooks-and-mcp#giới-hạn-hạn-mức-và-thu-hồi-key) |
