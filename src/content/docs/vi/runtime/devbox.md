---
title: Môi trường phát triển DevBox
description: Tạo môi trường phát triển cho workspace, lưu các phiên bản script khởi tạo, cài công cụ lập trình và khôi phục DevBox khi khởi động lỗi trên máy chủ gVisor.
section: runtime
order: 20
updated: 2026-11-30
---

DevBox là môi trường Linux dành cho chủ sở hữu hoặc quản trị viên workspace. Hãy lưu mã nguồn, công cụ tự cài và dữ liệu làm việc trong `/home/dev`. Thư mục này được giữ lại khi cho box ngủ, dừng hoặc tạo lại. Khi xóa box, bạn cũng xóa thư mục này.

## Điều kiện sử dụng

<strong id="availability">DevBox mặc định tắt trên cả PostgreSQL và SQLite.</strong> Người vận hành gateway đặt `DEWEE_DEVBOX=true` để mở `/v1/devboxes`. Khi tắt, các đường dẫn này trả 404. Để chạy box, cần đặt thêm `DEWEE_DEVBOX_BACKEND=docker-gvisor` và chuẩn bị máy Linux có Docker, gVisor (`runsc`), image và mạng dành cho DevBox. Nếu backend chưa sẵn sàng, bạn vẫn lưu được thông tin box và script. Thao tác cần chạy box trả HTTP 503 với mã `DEVBOX_BACKEND_UNAVAILABLE`.

## <span id="how-it-runs">Môi trường bên trong box</span>

Hệ thống tệp gốc chỉ cho đọc. Mỗi box dùng tài khoản không có đặc quyền, chịu giới hạn CPU, bộ nhớ, số tiến trình và có thể truy cập Internet công cộng. Box không truy cập được máy chủ gateway, mạng riêng, dịch vụ metadata của hạ tầng đám mây hay các box khác. Hãy cài công cụ cá nhân dưới `~/.local`.

## <span id="presets">Chọn cấu hình</span>

Chọn cấu hình trước lần khởi động đầu tiên. Các mức `small` (mặc định), `medium`, `large`, `xlarge` lần lượt cấp 1, 2, 4, 8 vCPU và 2, 4, 8, 16 GiB RAM. Nếu vượt tài nguyên của máy chủ, lệnh wake bị từ chối. Phiên bản này chưa hỗ trợ hạn mức đĩa riêng, đổi cấu hình sau lần chạy đầu, chụp hay phục hồi snapshot hoặc tự ngủ khi nhàn rỗi.

## CLI

Tạo box, gán ID trả về cho biến `BOX_ID`, rồi dùng tệp Bash trên máy của bạn để chuẩn bị môi trường:

```bash
dewee devbox create --name api-dev --preset medium --json
BOX_ID='<returned-id>'
dewee devbox scripts preview "$BOX_ID" initial --file setup.sh
dewee devbox scripts set "$BOX_ID" initial --file setup.sh --expected-revision 0
dewee devbox wake "$BOX_ID" --json
```

## <span id="lifecycle">Vòng đời</span>

Ở lần đánh thức đầu tiên, box chạy các script đang bật theo thứ tự `initial`, rồi `wakeup`. Những lần sau chỉ chạy `wakeup`. Nếu script khởi tạo trả mã lỗi hoặc hết thời gian, box chuyển sang `failed`. Hãy sửa script rồi đánh thức box lần nữa. Ngoài trạng thái của box, hãy kiểm tra mã thoát, cờ hết thời gian và đầu ra của từng script (tối đa 64 KiB).

Chạy `dewee devbox sleep "$BOX_ID"` hoặc dùng lệnh `stop` khi xong việc. Lệnh `recreate` thay container, giữ thư mục nhà và chạy khởi tạo lại. Để xóa vĩnh viễn cả container lẫn thư mục nhà, xác nhận bằng chính ID của box trong `dewee devbox delete "$BOX_ID" --confirm "$BOX_ID"`.

## <span id="scripts">Quản lý script</span>

Mỗi lần lưu tạo một phiên bản bất biến. Truyền số phiên bản đã sửa vào `--expected-revision` (dùng 0 cho lần đầu). Nếu bị xung đột, đọc phiên bản đang dùng và xem lại phần khác biệt. Mỗi script tối đa 64 KiB, thời gian chạy từ 1 đến 3.600 giây (mặc định 600). Gateway ghi nhật ký số phiên bản và mã băm, giữ kín nội dung script.

```bash
dewee devbox scripts history "$BOX_ID" initial
dewee devbox scripts rollback "$BOX_ID" initial --to 1 --expected-revision 2
dewee devbox scripts run "$BOX_ID" initial
```

Rollback lưu nội dung cũ thành phiên bản mới. Các tệp đã bị script thay đổi vẫn giữ nguyên. Khi box ở trạng thái `ready`, lệnh `run` hoặc `apply` chạy phiên bản hiện hành kể cả khi script đang tắt.

## <span id="coding-agents-in-a-box">Công cụ lập trình trong box</span>

Image mặc định có Node.js, Python với uv, Git, bộ công cụ C và Claude Code. Khi box đang chạy, bạn có thể cài Claude Code (`claude`), Codex (`codex`), Pi (`pi`) và Antigravity (`agy`) vào thư mục nhà. Bạn dùng thông tin đăng nhập riêng của từng nhà cung cấp. Phiên bản này chưa có terminal tương tác cho DevBox.

```bash
dewee devbox runtimes list "$BOX_ID"
dewee devbox runtimes install "$BOX_ID" codex pi agy
dewee devbox runtimes update "$BOX_ID" --max-age 24h
```

Để cập nhật công cụ khi đánh thức box, thêm `dewee-devbox-runtimes update all --max-age 86400` vào script wakeup. Công cụ bỏ qua các runtime đã cập nhật trong một ngày qua. Bản cài trong thư mục nhà được ưu tiên hơn bản có sẵn trong image và vẫn còn khi tạo lại box. Trình cài tải qua HTTPS từ nhà cung cấp. Riêng Pi còn kiểm tra mã băm của bản phát hành.

### Bản phát triển — đăng nhập tài khoản runtime

Luồng này cần Gateway, bảng điều khiển và image DevBox chứa [thay đổi về tài khoản DevBox](https://github.com/nextlevelbuilder/dewee/commit/e316394b17965bd0d3e23916289b62981767301b). Luồng chưa có trong v3.65.0 và v3.66.0-beta.1. Image cũ có thể cần tạo lại box.

Mở bảng DevBox hoặc dùng `dewee devbox accounts list <box-id>` để kiểm tra runtime nào có thể đăng nhập. Bạn cần quyền cấu hình box để đăng nhập hoặc đăng xuất. Mở liên kết nhà cung cấp mà thao tác đăng nhập trả về. Khi cần chuyển mã Claude qua CLI, xem `dewee devbox accounts code --help` rồi truyền mã qua stdin hoặc tệp. Nếu phiên chuyển mã đã hết hạn hoặc Gateway vừa khởi động lại, dùng thao tác đăng xuất để hủy phiên rồi bắt đầu lại. Kiểm tra trạng thái tài khoản sau khi đăng xuất.

Tài khoản đã đăng nhập nằm trong thư mục home được lưu lâu dài của box. Bất kỳ ai có quyền chạy mã trong box đều có thể dùng tài khoản đó. Hãy kiểm tra danh sách người có quyền trước khi đăng nhập.

## API

Bạn chỉ truy cập được các box trong workspace đã xác thực. ID của workspace khác trả 404. Dùng `GET` hoặc `POST /v1/devboxes` để liệt kê hoặc tạo box. Dưới `/v1/devboxes/{id}`, dùng `GET`, `PATCH` hoặc `DELETE ?confirm={id}` để đọc, sửa hoặc xóa box. Gửi `POST` đến `wake`, `sleep`, `stop` hoặc `recreate` để đổi trạng thái.

Dưới `scripts/{initial|wakeup}`, dùng `GET` để đọc, `PUT` kèm `expectedRevision` để lưu, đọc `history` hoặc gửi `POST` đến `preview`, `rollback`, `run`, `apply`. Dưới `runtimes`, đọc phiên bản đã cài hoặc gửi `POST` đến `install` hay `update`. Xem cách thiết lập thông tin truy cập trong [Xác thực API](/vi/docs/api/authentication).
