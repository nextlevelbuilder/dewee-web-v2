---
title: Tra cứu kiến thức sản phẩm theo bản build
description: Kiểm tra bản Dewee đang chạy, tìm trong gói kiến thức sản phẩm chỉ đọc và dùng CLI, công cụ của agent hoặc API để tra cứu thông tin đúng với bản phát hành đó.
section: resources
order: 3
updated: 2026-11-30
---

Dùng kiến thức sản phẩm để hỏi về chính Dewee, chẳng hạn một lệnh trên gateway của bạn hỗ trợ những tùy chọn nào. Ở bản ổn định v3.65.0, runtime có thể đọc gói kiến thức dành cho đúng Git revision đang chạy. Với tài liệu và hội thoại riêng của workspace, xem [Bộ nhớ và kho tri thức](/vi/docs/concepts/memory-and-knowledge).

## Tra cứu câu trả lời

```bash
dewee product info -o json
dewee product search workspace setup approval
dewee product tree docs
```

Dùng `info` để xem trạng thái gói. Kết quả tìm kiếm chứa đường dẫn và đoạn khớp. Truyền đường dẫn tìm được cho `dewee product read <path>` để đọc phần liên quan trong ngữ cảnh. `dewee product releases` liệt kê các phiên bản đã cài. Mặc định truy vấn dùng đúng bản build đang chạy. Trang trạng thái runtime cũng trả về `git_sha` của bản đó. Nếu thiếu gói tương ứng, runtime không tự chuyển sang bản khác. Dùng `--ref` để chủ động chọn một bản đã cài. Để xem danh mục lệnh của CLI, dùng `dewee meta commands --prefix product --read-only -o json`.

## Dùng từ agent hoặc ứng dụng tích hợp

| Giao diện | Thao tác đọc |
|---|---|
| Công cụ của agent | `product_info`, `product_search`, `product_tree`, `product_read` thuộc `group:product`. Runtime đăng ký các công cụ khi xác minh được gói đúng bản build lúc khởi động. Profile minimal loại trừ nhóm này. |
| Workspace MCP | `product_info`, `product_releases`, `product_search`, `product_tree`, `product_read` với quyền `customer.observability.read`. |
| Gateway HTTP | `GET /v1/product/info`, `/v1/product/releases`, `/v1/product/search`, `/v1/product/tree` và `/v1/product/read` với cùng quyền đọc. Yêu cầu bị hủy trả về 499 và yêu cầu hết thời gian trả về 504. |

Nếu `info` báo thiếu gói, hãy kiểm tra revision đang chạy và hỏi người vận hành xem đã cài gói tương ứng chưa. Gói bị hỏng không thể trả lời truy vấn. Nếu binary không ghi revision, runtime báo `runtime_build_unknown`.

## Cài trên gateway tự triển khai

Từ bản mã nguồn được phép dùng và có cùng revision với binary, chạy `make product-knowledge` để tạo gói theo phiên bản trong `dist/product-knowledge`. Đặt `GOCLAW_PRODUCT_KNOWLEDGE_DIR` trỏ tới thư mục chứa các thư mục revision. Nếu có quyền phân phối gói, bạn có thể đóng gói vào image bằng tham số build `ENABLE_PRODUCT_KNOWLEDGE=true` cùng `GIT_SHA` tương ứng. Theo mặc định, quá trình build image không đưa gói này vào. Chỉ phân phối gói cho những người đọc mà bạn được phép chia sẻ.

Sau khi khởi động, chạy `dewee product info` để xác nhận đúng bản build đã sẵn sàng. Người vận hành có thể tắt quyền truy cập bằng `GOCLAW_PRODUCT_KNOWLEDGE_DISABLED=true`.
