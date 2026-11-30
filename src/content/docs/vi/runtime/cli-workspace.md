---
title: "Tra cứu workspace bằng CLI"
description: "Tra cứu các lệnh trong bản Dewee CLI đang dùng và xem cú pháp, tham số cùng tùy chọn để liệt kê agent, nhóm, phiên làm việc và kỹ năng trong workspace."
section: runtime
order: 5
updated: 2026-11-26
---

Trước hết, hãy tra cứu danh mục lệnh ngay trên máy. Ví dụ dưới đây in thông tin về lệnh liệt kê phiên làm việc, gồm các tùy chọn mà bản CLI đang dùng hỗ trợ. Để đọc dữ liệu của workspace, bạn cần thông tin xác thực có quyền truy cập workspace đó.

```bash
dewee meta commands --command "sessions list" -o json
```

Nguồn cú pháp: danh mục lệnh của bản ổn định `v3.65.0`, commit `6082fd662660bbb50f6a534768b2d3b05cc5baf4`. Quyền truy cập và các tính năng đã bật trên gateway quyết định lệnh nào bạn có thể dùng.

Xem cách kết nối và mã thoát trong [Hướng dẫn CLI](/vi/docs/runtime/cli). Thêm `--help` sau lệnh để xem ý nghĩa từng tùy chọn.

## dewee version

`dewee version [flags]`

Tùy chọn: `--check-server` · `-o, --output <string>`

Định dạng trong danh mục: `table`, `json`.

## dewee meta commands

`dewee meta commands [flags]`

Tùy chọn: `--command <string>` · `-o, --output <string>` · `--prefix <string>` · `--read-only`

Định dạng trong danh mục: `table`, `json`.

## dewee agent list

`dewee agent list [flags]`

Tùy chọn: `--json` · `-o, --output <string>` · `--type <string>`

Định dạng trong danh mục: `table`, `json`.

## dewee agent get

`dewee agent get <agent-id-or-key> [flags]`

Tùy chọn: `--json` · `-o, --output <string>`

Định dạng trong danh mục: `table`, `json`.

## dewee teams list

`dewee teams list [flags]`

Tùy chọn: `-o, --output <string>`

Định dạng trong danh mục: `table`, `json`.

## dewee teams get

`dewee teams get <team-id-or-name> [flags]`

Tùy chọn: `-o, --output <string>`

Định dạng trong danh mục: `table`, `json`.

## dewee sessions list

`dewee sessions list [flags]`

Tùy chọn: `--agent <string>` · `--json`

Dùng `--json` để đọc kết quả JSON.

## dewee sessions get

`dewee sessions get <session-key> [flags]`

Tùy chọn: `--json`

Dùng `--json` để đọc kết quả JSON.

## dewee skills list

`dewee skills list [flags]`

Tùy chọn: `--agent <string>` · `--json`

Dùng `--json` để đọc kết quả JSON.

## dewee skills show

`dewee skills show [name] [flags]`

## dewee rooms list

`dewee rooms list [flags]`

Tùy chọn: `--json` · `--limit <int>` · `--offset <int>` · `-o, --output <string>` · `--status <string>`

Định dạng trong danh mục: `table`, `json`.

## dewee devbox list

`dewee devbox list [flags]`

Tùy chọn: `--json`

Dùng `--json` để đọc kết quả JSON.

## dewee mcp list

`dewee mcp list [flags]`

Tùy chọn: `--json`

Dùng `--json` để đọc kết quả JSON.

## dewee product info

`dewee product info [flags]`

Tùy chọn: `-o, --output <string>`

Định dạng trong danh mục: `table`, `json`.

## dewee providers models list

`dewee providers models list --type <provider-type> [flags]`

Tùy chọn: `--json` · `-o, --output <string>` · `--type <string>`

Định dạng trong danh mục: `table`, `json`.

## dewee providers retirements

`dewee providers retirements [flags]`

Tùy chọn: `--json` · `-o, --output <string>`

Định dạng trong danh mục: `table`, `json`.

## dewee router status

`dewee router status [flags]`

Tùy chọn: `--direct` · `--json` · `-o, --output <string>` · `--project-id <string>`

Định dạng trong danh mục: `table`, `json`.
