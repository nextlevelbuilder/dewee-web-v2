---
title: Tài khoản, khóa và tín dụng trả trước của Dewee Router
description: Liên kết workspace với tài khoản Dewee Router, chọn dự án, quản lý khóa gọi model và theo dõi chi phí hoặc nạp tín dụng trả trước qua bảng điều khiển hay CLI.
section: integrations
order: 20
updated: 2026-11-30
---

Dewee Router trừ chi phí gọi model vào số dư trả trước. Mỗi workspace liên kết với một tài khoản thanh toán và một dự án Router. Cấp khóa gọi model của dự án (`dwr_sk_…`) cho ứng dụng. Token tài khoản (`dwr_at_…`) cấp quyền quản lý và do chủ tài khoản giữ.

## <span id="availability">Điều kiện sử dụng</span>

Trên gateway có cơ sở dữ liệu, người vận hành cấu hình `DEWEE_ROUTER_URL`, `GOCLAW_ENCRYPTION_KEY`, rồi chọn `ROUTER_OPERATOR_TOKEN` để mở tài khoản hoặc `DEWEE_ROUTER_TOKEN_LINK_ENABLED=true` để liên kết tài khoản có sẵn. Có thể bật cả hai. Khi chưa cấu hình, `dewee router status --json` trả về `configured: false`. Chế độ CLI trực tiếp dùng token tài khoản riêng và độc lập với cấu hình gateway.

## <span id="in-the-dashboard">Trên bảng điều khiển</span>

Chủ sở hữu hoặc quản trị viên mở **Router** trong workspace để xem dự án đang liên kết, số dư và sao kê. Thẻ **Usage** cho biết số yêu cầu, lỗi, token, lượt trúng cache và chi phí trong 24 giờ, 7 ngày hoặc 30 ngày, có thống kê theo model và ngày UTC. Thẻ **Requests** hiển thị ID yêu cầu, khóa, độ trễ, trạng thái và mã lỗi của từng lần gọi. Bạn có thể lọc theo khóa hoặc trạng thái để kiểm tra chi phí bất thường. Nhật ký không chứa nội dung đầu vào hay câu trả lời. Workspace vẫn hiển thị liên kết khi chưa lấy được số dư.

## <span id="from-the-cli">Dùng CLI</span>

Bắt đầu với `dewee router status`. Nếu gateway cho phép mở tài khoản, `dewee router link --yes` sẽ mở hoặc kết nối lại tài khoản do gateway quản lý. Để dùng tài khoản có sẵn, bật liên kết bằng token rồi nhập token ở lời nhắc ẩn hoặc chuyển qua stdin từ trình quản lý bí mật. Cờ `--account-token` không nhận giá trị token trên dòng lệnh.

```bash
dewee router link --account-token --project-id <project-id> --yes
dewee router status --json
dewee router statement
dewee router usage --period 30d
dewee router calls --status error --limit 50
```

Nếu bỏ `--project-id`, Router dùng lại dự án đã liên kết của tài khoản đó hoặc tạo dự án. Gateway mã hóa token trước khi lưu. Để chuyển từ tài khoản do gateway mở sang tài khoản khác, dùng thêm `--replace-account` cùng `--account-token`. Tài khoản cũ vẫn giữ số dư, dự án và các khóa còn hiệu lực. Những khóa này vẫn có thể phát sinh chi phí. `dewee router unlink --yes` ngắt kết nối workspace. Muốn thu hồi quyền của token, hãy thu hồi ngay tại Router.

## Quản lý khóa và chi phí

Tạo khóa riêng cho từng ứng dụng và lưu ngay giá trị bí mật. Giá trị này chỉ hiện một lần khi tạo hoặc đổi khóa. Hãy thu hồi khóa khi ứng dụng không còn cần truy cập.

```bash
dewee router keys create --label ci
dewee router keys list
dewee router keys rotate <key-id> --yes
dewee router keys revoke <key-id> --yes
dewee router project set-cap --spend-cap-micros 25000000 --yes
```

Ví dụ trên đặt hạn mức 25 tín dụng mỗi tháng (một tín dụng bằng một triệu micro-credit). Lệnh `project set-cap` cũng nhận `--cache-ttl-seconds` để thay đổi thời gian lưu phản hồi. Dùng `dewee router cache purge --yes` để xóa các phản hồi trong cache.

## Gọi trực tiếp Router

Nạp `DEWEE_ROUTER_ACCOUNT_TOKEN` từ trình quản lý bí mật vào môi trường chạy CLI. Với `--direct`, các lệnh xem trạng thái, sao kê, mức sử dụng, lần gọi, dự án, khóa và đường dẫn nạp tiền làm việc trực tiếp với Router. Địa chỉ mặc định là `https://router.dewee.sh`. Dùng `DEWEE_ROUTER_URL` trong môi trường CLI nếu cần kết nối một Router khác mà bạn tin cậy. Liệt kê dự án trước rồi truyền `--project-id` cho các lệnh quản lý khóa ở chế độ trực tiếp.

```bash
dewee router projects --direct
dewee router keys list --direct --project-id <project-id>
dewee router usage --direct --project-id <project-id> --period 7d
```

## Nạp tín dụng

`dewee router topup` in đường dẫn đến trang thanh toán khi người vận hành đặt `DEWEE_ROUTER_TOPUP_URL` thành URL HTTPS của trang đó. Ở chế độ trực tiếp, đặt biến này trong môi trường CLI và chạy `dewee router topup --direct`. Việc mở trang chưa phát sinh giao dịch.

Khi dùng dịch vụ thanh toán do Dewee vận hành qua gateway, `dewee router topup --amount 25` yêu cầu nạp 25 USD (được phép từ 5 đến 1.000 USD). Cả người yêu cầu và người duyệt phải là chủ sở hữu hoặc quản trị viên workspace có quyền `billing.manage`. Hai người phải khác nhau. Chạy lại lệnh kèm `--approval-id <id>` để lấy đường dẫn thanh toán. Số dư được cập nhật sau khi thanh toán được xác nhận.

## <span id="from-mcp">Dùng MCP</span>

Tùy quyền và các công cụ đã bật cho workspace, bạn có thể dùng `router_status`, `router_link`, `router_unlink`, `router_statement`, `router_usage`, `router_calls`, `router_project_write`, `router_cache_purge`, `router_keys_list`, `router_keys_revoke` và `router_topup`. Hãy tạo và đổi khóa trong bảng điều khiển hoặc CLI để nhận trực tiếp giá trị bí mật. Xem [MCP của workspace](/vi/docs/api/workspace-mcp).
