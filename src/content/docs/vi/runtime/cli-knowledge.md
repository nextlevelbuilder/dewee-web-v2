---
title: "Lệnh CLI cho bộ nhớ, kho tài liệu và tệp"
description: "Tra cứu cú pháp và tùy chọn của Dewee CLI để tìm trong bộ nhớ của agent, đọc tài liệu trong kho, xem đồ thị tri thức và liệt kê các tệp trong workspace."
section: runtime
order: 7
updated: 2026-12-01
---

Dùng `memory` cho bộ nhớ của agent, `vault` cho tài liệu và `kg` cho các thực thể trong đồ thị tri thức. Ví dụ dưới đây hiển thị các tùy chọn tìm kiếm bộ nhớ của bản CLI trên máy.

```bash
dewee memory search --help
```

Nguồn cú pháp: danh mục lệnh của bản ổn định `v3.67.0`, commit `028257a34034e5b6107b0e6e1e0a960e84a27609`. Quyền truy cập và các tính năng đã bật trên gateway quyết định lệnh nào bạn có thể dùng.

Xem cách kết nối và mã thoát trong [Hướng dẫn CLI](/vi/docs/runtime/cli). Thêm `--help` sau lệnh để xem ý nghĩa từng tùy chọn.

## dewee memory list

`dewee memory list --agent <agent-id-or-key> [flags]`

Tùy chọn: `--agent <string>` · `--json` · `-o, --output <string>` · `--user <string>`

Dùng `--json` để đọc kết quả JSON.

## dewee memory search

`dewee memory search --agent <agent-id-or-key> --query <query> [flags]`

Tùy chọn: `--agent <string>` · `--json` · `--limit <int>` · `--min-score <float64>` · `-o, --output <string>` · `-q, --query <string>` · `--user <string>`

Dùng `--json` để đọc kết quả JSON.

## dewee vault list

`dewee vault list [flags]`

Tùy chọn: `--agent <string>` · `--json` · `--limit <int>` · `--offset <int>` · `-o, --output <string>` · `--scope <string>` · `--team <string>` · `--type <string>`

Dùng `--json` để đọc kết quả JSON.

## dewee vault get

`dewee vault get <doc-id> [flags]`

Tùy chọn: `--agent <string>` · `--json` · `-o, --output <string>`

Dùng `--json` để đọc kết quả JSON.

## dewee vault search

`dewee vault search --query <query> [flags]`

Tùy chọn: `--agent <string>` · `--json` · `--limit <int>` · `-o, --output <string>` · `--query <string>` · `--scope <string>` · `--team <string>` · `--types <string>`

Dùng `--json` để đọc kết quả JSON.

## dewee kg entities

`dewee kg entities --agent <agent> [flags]`

Tùy chọn: `--agent <string>` · `--json` · `--limit <int>` · `--offset <int>` · `-o, --output <string>` · `-q, --query <string>` · `--type <string>` · `--user <string>`

Dùng `--json` để đọc kết quả JSON.

## dewee kg stats

`dewee kg stats --agent <agent> [flags]`

Tùy chọn: `--agent <string>` · `--json` · `-o, --output <string>` · `--user <string>`

Dùng `--json` để đọc kết quả JSON.

## dewee files list

`dewee files list [flags]`

Tùy chọn: `--depth <int>` · `--json` · `-o, --output <string>` · `--path <string>`

Dùng `--json` để đọc kết quả JSON.
