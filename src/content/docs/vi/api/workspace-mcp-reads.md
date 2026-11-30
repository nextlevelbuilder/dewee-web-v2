---
title: "Danh mục công cụ đọc của Workspace MCP"
description: "Tra cứu các công cụ đọc của Workspace MCP theo bản phát hành Dewee, gồm quyền cần có và tham số để xem mô hình, trạng thái router, trace và mức sử dụng."
section: api
order: 6
updated: 2026-11-26
---

[Kết nối Workspace MCP](/vi/docs/api/workspace-mcp) và gọi `tools/list` để lấy danh mục cùng schema đầy đủ cho kết nối hiện tại. Quyền của workspace và cấu hình trên máy chủ quyết định thao tác nào thực hiện được.

Nguồn cho các công cụ dưới đây: `v3.65.0`, commit `6082fd662660bbb50f6a534768b2d3b05cc5baf4`.

## product_info

Quyền cần có: `customer.observability.read`.

Truyền một đối tượng rỗng `{}`.

## providers_type_models

Quyền cần có: `customer.provider.manage`.

| Trường | Kiểu | Bắt buộc |
|---|---|---|
| `type` | `string` | Có |

## providers_model_retirements

Quyền cần có: `customer.provider.manage`.

Truyền một đối tượng rỗng `{}`.

## router_status

Quyền cần có: `customer.workspace_settings.manage`.

| Trường | Kiểu | Bắt buộc |
|---|---|---|
| `approval_id` | `string` | Không |

Công cụ này cần người phê duyệt. Gửi yêu cầu đầu tiên không kèm `approval_id`, chờ người có quyền duyệt, rồi gọi lại với cùng tham số và mã `approval_id` được trả về.

## traces_list

Quyền cần có: `customer.traces.read`.

| Trường | Kiểu | Bắt buộc |
|---|---|---|
| `limit` | `integer` | Không |
| `offset` | `integer` | Không |
| `status` | `running`, `completed`, `error`, `cancelled` | Không |
| `agent_id` | `string` | Không |
| `user_id` | `string` | Không |
| `session_key` | `string` | Không |
| `from` | `string` | Không |
| `to` | `string` | Không |

## usage_runs

Quyền cần có: `customer.observability.read`.

| Trường | Kiểu | Bắt buộc |
|---|---|---|
| `from` | `string` | Không |
| `to` | `string` | Không |
| `agent_id` | `string` | Không |
| `provider` | `string` | Không |
| `model` | `string` | Không |
| `route_id` | `string` | Không |
| `channel` | `string` | Không |
| `outcome` | `pending`, `success`, `failure`, `unknown` | Không |
| `group_by` | `agent`, `provider`, `model`, `route`, `cohort` | Không |
| `limit` | `integer` | Không |
| `include_runs` | `boolean` | Không |

Công cụ đọc dữ liệu toàn workspace. Khi tính năng đo lượt chạy bị tắt, công cụ vẫn có thể xuất hiện và trả về `FEATURE_DISABLED` khi gọi.
