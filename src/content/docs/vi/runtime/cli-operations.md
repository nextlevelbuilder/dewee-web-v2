---
title: "Lệnh CLI cho người vận hành runtime"
description: "Tra cứu các tùy chọn CLI để kiểm tra runtime, liệt kê yêu cầu ghép đôi, xem thông báo nhóm và cấp quyền truy cập miễn phí cho danh sách người nhận."
section: runtime
order: 9
updated: 2026-12-01
---

Chọn lệnh cho thao tác bạn cần. Kiểm tra tình trạng runtime yêu cầu master scope. Cấp quyền truy cập miễn phí yêu cầu super admin. Xem hướng dẫn CLI để biết cách xem trước và xác nhận trước khi cấp quyền.

```bash
dewee admin access-grants bulk-issue --help
```

Nguồn cú pháp: danh mục lệnh của bản ổn định `v3.67.0`, commit `028257a34034e5b6107b0e6e1e0a960e84a27609`. Quyền truy cập và các tính năng đã bật trên gateway quyết định lệnh nào bạn có thể dùng.

Xem cách kết nối và mã thoát trong [Hướng dẫn CLI](/vi/docs/runtime/cli). Thêm `--help` sau lệnh để xem ý nghĩa từng tùy chọn.

## dewee ops status

`dewee ops status [flags]`

Tùy chọn: `-o, --output <string>`

Định dạng trong danh mục: `table`, `json`.

## dewee admin cells list

`dewee admin cells list [flags]`

Tùy chọn: `--admin-url <string>` · `--cell <string>` · `--json` · `-o, --output <string>` · `--token-file <string>`

Dùng `--json` để đọc kết quả JSON.

## dewee pairing list

`dewee pairing list [flags]`

## dewee broadcast targets

`dewee broadcast targets [flags]`

Tùy chọn: `--agent <string>` · `-o, --output <string>`

Định dạng trong danh mục: `table`, `json`.

## dewee broadcast get

`dewee broadcast get <broadcast-id> [flags]`

Tùy chọn: `-o, --output <string>`

Định dạng trong danh mục: `table`, `json`.

## dewee admin access-grants bulk-issue

`dewee admin access-grants bulk-issue [flags]`

Tùy chọn: `--admin-url <string>` · `--campaign <string>` · `--claim-window-days <int>` · `--csv <string>` · `--days <int>` · `--dry-run` · `--emails-file <string>` · `--idempotency-key <string>` · `--max-rounds <int>` · `--mode <string>` · `--notify` · `-o, --output <string>` · `--reason <string>` · `--seats <int>` · `--start-policy <string>` · `--token-file <string>` · `--until-done` · `--yes`
