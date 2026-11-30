---
title: Chia sẻ dữ liệu sử dụng
description: Chọn số liệu sản phẩm mà workspace chia sẻ, xem trước báo cáo trước khi lưu và kiểm tra cấu hình gửi báo cáo hằng ngày trên hệ thống Dewee tự triển khai.
section: security
order: 4
updated: 2026-11-30
---

Hệ thống Dewee mới cài hoặc vừa nâng cấp bắt đầu ở mức `local_only`. Với bản ổn định v3.65.0, bạn có thể xem trước chính xác phần số liệu mà workspace sẽ đóng góp rồi mới quyết định chia sẻ. Cài đặt này áp dụng cho báo cáo sản phẩm. Việc theo dõi tình trạng dịch vụ, tính phí và xuất dữ liệu giám sát theo cấu hình riêng có cơ chế kiểm soát riêng.

## <span id="levels">Các mức chia sẻ</span>

| Mức | Phạm vi cho phép |
|---|---|
| `local_only` | Giữ số liệu sản phẩm trong runtime. Bạn vẫn có thể tự xem hoặc xuất số liệu tại chỗ. |
| `basic` | Đếm lượt chạy gốc đã kết thúc theo kết quả và đếm lỗi theo mã định sẵn, tổng hợp theo ngày UTC, bản phát hành và hình thức triển khai. Báo cáo tổng hợp không chứa mã định danh người dùng, workspace hay bản cài đặt. |
| `extended` | Bổ sung số lần dùng từng nhóm tính năng và phân bố thời lượng chạy. Người vận hành nền tảng cũng có thể xem hoạt động sản phẩm của riêng workspace trong Insights. |

Ở mọi mức, báo cáo đều loại trừ prompt, tin nhắn, nội dung tệp, tên, thông tin xác thực và nội dung lỗi dạng văn bản tự do.

Workspace dùng mức mặc định của hệ thống cho tới khi có người chọn mức riêng. Nếu chọn rõ `local_only`, workspace tiếp tục áp dụng lựa chọn đó kể cả khi mức mặc định tăng. Mức có hiệu lực là mức thấp nhất trong ba giá trị: lựa chọn của workspace (hoặc mức mặc định kế thừa), mức trần của hệ thống và mức trần đặt qua biến môi trường. Ví dụ, khi mức trần là `basic`, chọn `extended` cũng chỉ cho phép chia sẻ ở mức `basic`.

Khi hạ mức, runtime ngừng chia sẻ phần chi tiết vượt quá mức mới và xóa số liệu tổng hợp tương ứng tại chỗ. Khi nâng mức, phần chi tiết mới được phép chỉ bắt đầu tính từ thời điểm đó. Khoảng thời gian bạn từng từ chối chia sẻ sẽ không được tính bù.

## <span id="who-can-change-it">Ai có thể thay đổi</span>

Trong bảng điều khiển khách hàng, mở **Workspace → Chia sẻ dữ liệu sử dụng**, kiểm tra **mức có hiệu lực** rồi xem trước mức muốn chọn. Thao tác xem trước không gửi báo cáo và không đổi cài đặt. Chủ sở hữu có thể lưu lựa chọn, kể cả chọn `local_only` để dừng chia sẻ. Quản trị viên workspace có thể đọc và xem trước trong bảng điều khiển khách hàng.

Quản trị viên workspace dùng bảng điều khiển runtime có thể mở **Chia sẻ dữ liệu sử dụng**. Với thông tin xác thực có quyền tương ứng trên runtime, họ cũng có thể dùng CLI:

```bash
dewee metrics-sharing get --json
dewee metrics-sharing preview --level basic --days 7 --json
```

Để lưu lựa chọn, chạy `dewee metrics-sharing set <level>` rồi dùng `get` để kiểm tra lại. Mỗi lần thay đổi đều ghi nhận người thực hiện và thời gian. Gateway API hỗ trợ `GET /v1/metrics-sharing`, `GET /v1/metrics-sharing/preview?level=basic&days=7` và `PUT /v1/metrics-sharing` với phần thân JSON như `{"level":"local_only"}`. Workspace MCP cung cấp `metrics_sharing_read`, `metrics_sharing_preview` và `metrics_sharing_write` qua quy trình phê duyệt dành cho thao tác quản trị workspace.

## Đọc báo cáo

Báo cáo dùng schema `dewee.product_metrics.v1`. Mỗi lượt chạy gốc đã kết thúc được tính một lần, kể cả khi phải thử lại hoặc giao việc cho agent khác. Tỷ lệ lỗi kỹ thuật là `failed / (succeeded + failed)`. Các lượt bị hủy và những lượt chưa xác định được kết quả có bộ đếm riêng. Một lượt chạy gọi mô hình nhiều lần vẫn chỉ đóng góp một kết quả.

Kiểm tra `coverage.errors_supported` và `coverage.features_supported` trước khi diễn giải một danh sách rỗng. Trên SQLite hoặc khi tắt tính năng tổng hợp hoạt động, hệ thống không thu thập các số liệu này. Bản xem trước cũng có thể báo một nhóm số liệu chưa khả dụng nếu workspace chưa thu thập dữ liệu ở mức tương ứng.

## <span id="feature-flags">Cờ tính năng</span>

Người vận hành có quyền trên toàn hệ thống (master scope) có thể xem mức mặc định và mức trần bằng `dewee metrics-sharing install get --json`. Để thay đổi, dùng `dewee metrics-sharing install set --default-level <level>` hoặc `--ceiling <level>`. Mức trần đặt qua biến môi trường vẫn có hiệu lực.

| Cấu hình | Tác dụng trong v3.65.0 |
|---|---|
| `DEWEE_APP_METRICS_SHARING=true` | Hiện trang chia sẻ dữ liệu trong bảng điều khiển khách hàng cho chủ sở hữu và quản trị viên. Mặc định trang này được ẩn. |
| `DEWEE_METRICS_SHARING_WRITE=true` | Cho phép thay đổi trên runtime. Khi tắt, vẫn đọc được cài đặt trên runtime và yêu cầu ghi trả về `409 feature_disabled`. Tắt quyền ghi vẫn giữ mức đang có hiệu lực. |
| `DEWEE_METRICS_SHARING_CEILING` | Giới hạn tất cả workspace. Khi biến chưa được đặt, môi trường không áp thêm mức trần. Giá trị không hợp lệ sẽ giới hạn ở `local_only`. Để ngừng chia sẻ trên toàn hệ thống, đặt `local_only`, khởi động lại từng bản sao runtime rồi kiểm tra mức có hiệu lực. |
| `DEWEE_DEPLOYMENT_KIND` | Ghi hình thức triển khai trong báo cáo: `shared_saas`, `cloud_dedicated`, `on_prem` hoặc `self_install`. Giá trị khác được ghi là `unknown`. |

## <span id="sending-from-a-dedicated-or-self-hosted-install">Gửi từ hệ thống dành riêng hoặc tự triển khai</span>

Bên nhận trên dịch vụ hosted chấp nhận báo cáo khi người vận hành bật `DEWEE_APP_PRODUCT_METRICS_RECEIVER=true`. Khi tắt, bên nhận trả về 404. Hãy dùng thông tin xác thực riêng cho báo cáo với tiền tố `dpm_`. Bên gửi từ chối token của gateway và khóa vận hành.

Hệ thống dành riêng hoặc tự triển khai có thể gửi báo cáo tổng hợp ẩn danh cho từng ngày UTC đã kết thúc. Người vận hành cần bật `DEWEE_METRICS_REPORTING=true`, cấu hình địa chỉ HTTPS của bên nhận qua `DEWEE_METRICS_REPORT_URL` và cung cấp thông tin xác thực dành riêng cho việc gửi báo cáo qua `DEWEE_METRICS_REPORT_TOKEN`. Ngày đủ điều kiện đầu tiên là ngày UTC trọn vẹn đầu tiên sau khi bật gửi. Báo cáo rỗng sẽ được bỏ qua.

Người vận hành có đủ quyền trên bản cài đặt có thể dùng `dewee metrics-sharing outbox --json` để xem trạng thái gửi và nội dung báo cáo đang chờ. Để ngừng gửi và hủy các báo cáo đang chờ, bỏ đặt `DEWEE_METRICS_REPORTING` rồi khởi động lại runtime.
