---
title: "Lệnh CLI để xem trace và mức sử dụng"
description: "Tra cứu cú pháp và các bộ lọc để liệt kê trace trong Dewee, xem diễn biến của một lượt chạy và đọc số liệu sử dụng tổng hợp hoặc từng bản ghi qua dòng lệnh."
section: runtime
order: 8
updated: 2026-11-26
---

Liệt kê các trace gần đây, rồi dùng một ID trong kết quả với `traces timeline` để xem diễn biến theo thứ tự. Dùng `usage summary` để xem tổng số và `usage list` để xem từng bản ghi.

```bash
dewee traces list --limit 5 -o json
```

Nguồn cú pháp: danh mục lệnh của bản ổn định `v3.65.0`, commit `6082fd662660bbb50f6a534768b2d3b05cc5baf4`. Quyền truy cập và các tính năng đã bật trên gateway quyết định lệnh nào bạn có thể dùng.

Xem cách kết nối và mã thoát trong [Hướng dẫn CLI](/vi/docs/runtime/cli). Thêm `--help` sau lệnh để xem ý nghĩa từng tùy chọn.

## dewee traces list

`dewee traces list [flags]`

Tùy chọn: `--agent <string>` · `--agent-id <string>` · `--channel <string>` · `--channel-query <string>` · `--evaluator-model <string>` · `--evaluator-version <string>` · `--from <string>` · `--has-tool-calls <string>` · `--include-background` · `--limit <int>` · `--max-input-tokens <int>` · `--max-output-tokens <int>` · `--max-tool-calls <int>` · `--min-input-tokens <int>` · `--min-output-tokens <int>` · `--min-tool-calls <int>` · `--offset <int>` · `-o, --output <string>` · `--parent-trace-id <string>` · `-q, --query <string>` · `--run-id <string>` · `--semantic-decision <string>` · `--semantic-min-confidence <float64>` · `--semantic-status <string>` · `--semantic-value <string>` · `--session <string>` · `--since <string>` · `--status <string>` · `--tag <string>` · `--task-id <string>` · `--task-type <string>` · `--team-id <string>` · `--to <string>` · `--tool <string>` · `--until <string>` · `--user <string>`

Định dạng trong danh mục: `table`, `json`.

## dewee traces get

`dewee traces get <trace-id> [flags]`

Tùy chọn: `-o, --output <string>`

Định dạng trong danh mục: `table`, `json`.

## dewee traces timeline

`dewee traces timeline <trace-id> [flags]`

Tùy chọn: `--limit <int>` · `--offset <int>` · `-o, --output <string>`

Định dạng trong danh mục: `table`, `json`.

## dewee usage summary

`dewee usage summary [flags]`

Tùy chọn: `--agent-id <string>` · `--channel <string>` · `--from <string>` · `--model <string>` · `-o, --output <string>` · `--period <string>` · `--provider <string>` · `--screenshot-file <string>` · `--screenshot-theme <string>` · `--screenshot-width <string>` · `--since <string>` · `--to <string>` · `--until <string>`

Định dạng trong danh mục: `text`, `json`, `yaml`, `raw`.

## dewee usage list

`dewee usage list [flags]`

Tùy chọn: `--agent-id <string>` · `--channel <string>` · `--from <string>` · `--group-by <string>` · `--model <string>` · `-o, --output <string>` · `--provider <string>` · `--screenshot-file <string>` · `--screenshot-theme <string>` · `--screenshot-width <string>` · `--since <string>` · `--to <string>` · `--until <string>`

Định dạng trong danh mục: `text`, `json`, `yaml`, `raw`.

## dewee usage runs

`dewee usage runs [flags]`

Tùy chọn: `--agent-id <string>` · `--channel <string>` · `--from <string>` · `--group-by <string>` · `--include-runs` · `--limit <int>` · `--model <string>` · `--outcome <string>` · `-o, --output <string>` · `--provider <string>` · `--route-id <string>` · `--screenshot-file <string>` · `--screenshot-theme <string>` · `--screenshot-width <string>` · `--since <string>` · `--to <string>` · `--until <string>`

Định dạng trong danh mục: `text`, `json`, `yaml`, `raw`.

## dewee reflex health

`dewee reflex health [flags]`

Tùy chọn: `--json`

Dùng `--json` để đọc kết quả JSON.
