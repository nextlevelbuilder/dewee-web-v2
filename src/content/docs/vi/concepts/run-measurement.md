---
title: Đo chi phí và kết quả của lượt chạy agent
description: Theo dõi chi phí model và định tuyến, số lần thử lại, token cache và thời gian hoàn thành tác vụ. Tìm hiểu cách đọc kết quả ước tính và các khoản chưa có giá.
section: concepts
order: 20
updated: 2026-11-30
---

Để so sánh chi phí hoàn thành tác vụ giữa các model hay nhà cung cấp, hãy đo các lượt chạy gốc đã kết thúc. Mỗi phép đo tính cả lần gọi model bị lỗi, lần thử lại và lượt chạy của agent con. Chi phí của model ra quyết định định tuyến được tách thành một khoản và đã tính vào tổng. Báo cáo cũng cho biết số token đọc và ghi cache.

## Bật phép đo

Tính năng mặc định tắt. Trên gateway dùng PostgreSQL hoặc bản Lite, đặt `run_measurement.enabled` thành `true` trong cấu hình gateway rồi khởi động lại. Tiến trình nền sẽ tính số liệu từ trace. Khi tắt, `GET /v1/usage/runs` trả HTTP 404 với mã `feature_disabled`.

## Xem báo cáo

```bash
dewee usage runs --group-by model
dewee usage runs --agent-id <agent-uuid> --outcome failure --include-runs -o json
```

Dùng `--from` và `--to` (định dạng RFC 3339) để chọn khoảng thời gian kết thúc lượt chạy, mặc định là 14 ngày. Có thể lọc theo UUID của agent, nhà cung cấp, model, ID tuyến, kênh hoặc kết quả. Dùng `--group-by agent|provider|model|route` để xem số liệu theo từng nhóm. Phiên bản này còn chấp nhận `cohort` để nhóm theo thử nghiệm, qua `--group-by` hoặc trường `group_by` của API và MCP.

API đã xác thực nhận cùng bộ lọc tại `GET /v1/usage/runs`. Dùng dấu gạch dưới cho `agent_id`, `route_id`, `group_by` và `include_runs`. Ví dụ, `GET /v1/usage/runs?group_by=model&include_runs=true` trả về số tổng hợp, các nhóm và tối đa 200 lượt chạy gần nhất. Mặc định, báo cáo tổng hợp 1.000 kết quả mới nhất khớp bộ lọc. Nếu `truncated` là true, hãy thu hẹp khoảng thời gian hoặc tăng `--limit` (tối đa 10.000).

Khi bật Workspace MCP, công cụ `usage_runs` yêu cầu quyền `customer.observability.read`. Công cụ báo cáo các lượt chạy trong toàn workspace đã xác thực, dùng cùng bộ lọc và cấu trúc JSON như API. Khi phép đo tắt, công cụ vẫn có trong danh mục nhưng trả `FEATURE_DISABLED` nếu được gọi.

Kiểm tra `summary.unpriced_runs` cùng `unpriced_calls` và `decision_unpriced_calls` của từng lượt chạy. Nếu số đếm lớn hơn 0, tổng chi phí chưa xác định.

## Đọc kết quả

| Chỉ số | Cách hiểu |
|---|---|
| Tỷ lệ thành công | Số lượt thành công chia cho tổng số lượt thành công và thất bại. Các lượt đang chờ hoặc chưa rõ kết quả không tính vào mẫu số. |
| Chi phí trên một tác vụ thành công | Tổng chi phí của các lượt được chọn chia cho số lượt thành công. Nếu có lần gọi chưa có giá, tổng chi phí chưa xác định. Bạn vẫn xem được phần đã có giá. |
| Thời gian đến khi thành công | Từ lúc bắt đầu tác vụ đến khi lần thử thành công kết thúc, bao gồm những lần thử trước có liên kết. Nếu không có thời điểm bắt đầu tác vụ sớm hơn, dùng thời lượng của lượt chạy. Báo cáo hiển thị phân vị p50 và p95. |

Kết quả thành công là ước tính. Lượt chạy bị lỗi, hết thời gian hoặc bị hủy được tính là thất bại. Nếu cùng người dùng gửi lại, diễn đạt lại hoặc sửa yêu cầu trong hai lượt nhắn tiếp theo của cùng phiên và trong vòng 30 phút, lượt chạy cũng được tính là thất bại. Nếu không, kết quả ở trạng thái chờ đến khi có đủ hai lượt nhắn hoặc hết 30 phút, rồi được tính là thành công. Trên PostgreSQL, đánh giá trực tiếp của người dùng được ưu tiên hơn ước tính.

Lượt chạy theo lịch, qua webhook hoặc thiếu đầu vào đã ghi từ người dùng có thể có kết quả `unknown` (`no_signal`) vì thiếu tín hiệu hội thoại. Nếu sau bảy ngày vẫn chưa xác định được kết quả, lượt chạy được ghi `unknown` (`expired`). Khi cần tìm nguyên nhân, hãy tra ID của trace trong [Theo dõi và quan sát](/vi/docs/concepts/tracing).
