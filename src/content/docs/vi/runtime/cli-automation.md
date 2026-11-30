---
title: "Lệnh CLI cho quy trình và lịch chạy"
description: "Tra cứu cú pháp và tùy chọn của Dewee CLI để liệt kê quy trình, kiểm tra tệp định nghĩa quy trình, xem lịch chạy và đọc lịch sử thực thi của một tác vụ."
section: runtime
order: 6
updated: 2026-11-26
---

Liệt kê một trang lịch chạy để tìm tác vụ, sau đó dùng ID hoặc tên tác vụ với `cron runs` để xem lịch sử. Dùng `workflows validate` để kiểm tra tệp định nghĩa quy trình trước khi áp dụng.

```bash
dewee cron list --limit 10 --json
```

Nguồn cú pháp: danh mục lệnh của bản ổn định `v3.65.0`, commit `6082fd662660bbb50f6a534768b2d3b05cc5baf4`. Quyền truy cập và các tính năng đã bật trên gateway quyết định lệnh nào bạn có thể dùng.

Xem cách kết nối và mã thoát trong [Hướng dẫn CLI](/vi/docs/runtime/cli). Thêm `--help` sau lệnh để xem ý nghĩa từng tùy chọn.

## dewee workflows list

`dewee workflows list [flags]`

Tùy chọn: `--json` · `-o, --output <string>` · `-q, --query <string>`

Định dạng trong danh mục: `table`, `json`.

## dewee workflows show

`dewee workflows show <id_or_slug> [flags]`

Tùy chọn: `--json` · `-o, --output <string>`

Định dạng trong danh mục: `table`, `json`.

## dewee workflows validate

`dewee workflows validate -f <file.json> [flags]`

Tùy chọn: `-f, --file <string>` · `--json` · `-o, --output <string>`

Định dạng trong danh mục: `table`, `json`.

## dewee workflows runs list

`dewee workflows runs list [flags]`

Tùy chọn: `--json` · `-o, --output <string>` · `-s, --status <string>` · `-w, --workflow <string>`

Định dạng trong danh mục: `table`, `json`.

## dewee cron list

`dewee cron list [flags]`

Tùy chọn: `--all` · `--cursor <string>` · `--json` · `--limit <int>`

Dùng `--json` để đọc kết quả JSON.

## dewee cron get

`dewee cron get <job-id-or-name> [flags]`

Tùy chọn: `--json`

Dùng `--json` để đọc kết quả JSON.

## dewee cron runs

`dewee cron runs <job-id-or-name> [flags]`

Tùy chọn: `--json` · `--limit <int>` · `--offset <int>`

Dùng `--json` để đọc kết quả JSON.
