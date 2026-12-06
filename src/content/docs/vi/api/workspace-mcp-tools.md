---
title: Danh mục công cụ Workspace MCP
description: Mọi công cụ khách hàng của Workspace MCP theo từng lĩnh vực, kèm phạm vi OAuth cần có và việc công cụ có cần người duyệt theo mặc định hay không.
section: api
order: 7
updated: 2026-12-01
---

Danh mục này liệt kê 312 thao tác dành cho khách hàng của [Workspace MCP](/vi/docs/api/workspace-mcp) trong Gateway `v3.67.0`, commit `028257a34034e5b6107b0e6e1e0a960e84a27609` (`internal/workspaceops/operations.json`). Các thao tác cấp nền tảng và chỉ dành cho operator không được liệt kê. Xem dữ liệu đầu vào trong schema của `tools/list` trên kết nối của bạn, hoặc [tài liệu tra cứu thao tác đọc](/vi/docs/api/workspace-mcp-reads). Mô tả từng công cụ có ở [bản tiếng Anh](/docs/api/workspace-mcp-tools).

Công cụ có trong danh mục không có nghĩa kết nối của bạn sẽ thấy nó. `tools/list` chỉ hiện những gì bản triển khai, các công tắc tính năng, vai trò của bạn, phạm vi OAuth bạn đã cấp và quyền trên từng đối tượng cho phép. Một số lĩnh vực như Team Room, trích dẫn vault và Router chỉ hiện khi operator hoặc workspace bật. Nhóm thành viên, vai trò và thanh toán chỉ có trên Dewee Cloud.

## Cách đọc bảng

| Cột | Ý nghĩa |
|---|---|
| **Quyền** | Phạm vi OAuth công cụ cần. **Đọc** cần `workspace.read`, **Cấu hình** cần `workspace.configure`, **Đặc quyền** (thực thi và quản trị) cần `workspace.privileged`. |
| **Cần người duyệt** | **Không**: chạy ngay khi đủ quyền. **Trừ khi bật thực thi trực tiếp**: mặc định trả về `approval_id` trước; bản triển khai bật thực thi trực tiếp có thể chạy ngay khi sự đồng ý, vai trò và phạm vi đủ. **Luôn luôn**: cần một người quyết định ở mọi chế độ. Xem mục Phê duyệt và thử lại trong [Workspace MCP](/vi/docs/api/workspace-mcp). |

`approval_status` có trên mọi kết nối để kiểm tra một yêu cầu đang chờ duyệt.

### Agent, chính sách và tối ưu

| Công cụ | Quyền | Cần người duyệt |
|---|---|---|
| `agent_run` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `agent_run_wait` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `agents_codex_pool_activity` | Đọc | Không |
| `agents_create` | Cấu hình | Trừ khi bật thực thi trực tiếp |
| `agents_decision_policy_evaluations` | Đọc | Trừ khi bật thực thi trực tiếp |
| `agents_decision_policy_get` | Đọc | Trừ khi bật thực thi trực tiếp |
| `agents_decision_policy_replay` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `agents_decision_policy_replays` | Đọc | Trừ khi bật thực thi trực tiếp |
| `agents_decision_policy_replays_get` | Đọc | Trừ khi bật thực thi trực tiếp |
| `agents_decision_policy_test` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `agents_decision_policy_validate` | Đọc | Trừ khi bật thực thi trực tiếp |
| `agents_delete` | Cấu hình | Luôn luôn |
| `agents_evolution_metrics` | Đọc | Không |
| `agents_evolution_suggestion_review` | Cấu hình | Luôn luôn |
| `agents_evolution_suggestions` | Đọc | Không |
| `agents_files_get` | Đọc | Không |
| `agents_files_list` | Đọc | Không |
| `agents_files_set` | Cấu hình | Trừ khi bật thực thi trực tiếp |
| `agents_human_oversight_read` | Đọc | Trừ khi bật thực thi trực tiếp |
| `agents_human_oversight_write` | Đặc quyền | Luôn luôn |
| `agents_identity_get` | Đọc | Không |
| `agents_links_create` | Cấu hình | Trừ khi bật thực thi trực tiếp |
| `agents_links_delete` | Cấu hình | Luôn luôn |
| `agents_links_list` | Đọc | Không |
| `agents_links_update` | Cấu hình | Trừ khi bật thực thi trực tiếp |
| `agents_list` | Đọc | Không |
| `agents_mcp_chat_readiness` | Đọc | Trừ khi bật thực thi trực tiếp |
| `agents_optimization_corpora_list` | Đọc | Không |
| `agents_optimization_episodes` | Đọc | Không |
| `agents_optimization_hints` | Đọc | Trừ khi bật thực thi trực tiếp |
| `agents_optimization_profiles` | Đọc | Trừ khi bật thực thi trực tiếp |
| `agents_tools_write` | Cấu hình | Luôn luôn |
| `agents_update` | Cấu hình | Trừ khi bật thực thi trực tiếp |
| `agents_versions_diff` | Đọc | Trừ khi bật thực thi trực tiếp |
| `agents_versions_get` | Đọc | Trừ khi bật thực thi trực tiếp |
| `agents_versions_list` | Đọc | Không |
| `interactions_cancel` | Đặc quyền | Luôn luôn |
| `interactions_release` | Đặc quyền | Luôn luôn |
| `interactions_resolve` | Đặc quyền | Luôn luôn |
| `interactions_revoke` | Đặc quyền | Luôn luôn |
| `optimization_candidates_get` | Đọc | Trừ khi bật thực thi trực tiếp |
| `optimization_candidates_list` | Đọc | Trừ khi bật thực thi trực tiếp |
| `optimization_corpora_get` | Đọc | Không |
| `optimization_episodes_attributions` | Đọc | Không |
| `optimization_episodes_get` | Đọc | Không |
| `optimization_experiments_get` | Đọc | Không |
| `resource_grants_agent_read` | Đọc | Không |
| `resource_grants_agent_write` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `resource_grants_package_read` | Đọc | Không |
| `resource_grants_package_write` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `work_requests_assign` | Cấu hình | Không |
| `work_requests_claim` | Cấu hình | Không |
| `work_requests_resolve` | Cấu hình | Không |
| `workspace_setup_actions_cancel` | Cấu hình | Trừ khi bật thực thi trực tiếp |
| `workspace_setup_actions_respond` | Đặc quyền | Luôn luôn |
| `workspace_setup_next` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `workspace_setup_plan_approve` | Đặc quyền | Luôn luôn |
| `workspace_setup_plan_write` | Cấu hình | Trừ khi bật thực thi trực tiếp |
| `workspace_setup_recommend` | Cấu hình | Trừ khi bật thực thi trực tiếp |
| `workspace_setup_steps_write` | Cấu hình | Trừ khi bật thực thi trực tiếp |

### Đường dẫn được phép

| Công cụ | Quyền | Cần người duyệt |
|---|---|---|
| `allowed_paths_write` | Cấu hình | Luôn luôn |

### Kênh, hook, máy chủ MCP, định tuyến và giọng nói

| Công cụ | Quyền | Cần người duyệt |
|---|---|---|
| `channel_broadcasts_read` | Đọc | Trừ khi bật thực thi trực tiếp |
| `channel_broadcasts_send` | Đặc quyền | Luôn luôn |
| `channel_broadcasts_targets` | Đọc | Trừ khi bật thực thi trực tiếp |
| `channel_contact_message_send` | Đặc quyền | Luôn luôn |
| `channels_instances_create` | Cấu hình | Trừ khi bật thực thi trực tiếp |
| `channels_instances_delete` | Cấu hình | Luôn luôn |
| `channels_instances_get` | Đọc | Không |
| `channels_instances_http_read` | Đọc | Trừ khi bật thực thi trực tiếp |
| `channels_instances_http_write` | Cấu hình | Luôn luôn |
| `channels_instances_list` | Đọc | Không |
| `channels_instances_update` | Cấu hình | Trừ khi bật thực thi trực tiếp |
| `channels_list` | Đọc | Không |
| `channels_status` | Đọc | Không |
| `channels_toggle` | Cấu hình | Trừ khi bật thực thi trực tiếp |
| `channels_writers_read` | Đọc | Trừ khi bật thực thi trực tiếp |
| `channels_writers_write` | Cấu hình | Trừ khi bật thực thi trực tiếp |
| `event_triggers_read` | Đọc | Trừ khi bật thực thi trực tiếp |
| `event_triggers_write` | Cấu hình | Luôn luôn |
| `hooks_create` | Cấu hình | Luôn luôn |
| `hooks_delete` | Cấu hình | Luôn luôn |
| `hooks_history` | Đọc | Không |
| `hooks_list` | Đọc | Không |
| `hooks_test` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `hooks_toggle` | Cấu hình | Luôn luôn |
| `hooks_update` | Cấu hình | Luôn luôn |
| `mcp_public_activation` | Đặc quyền | Luôn luôn |
| `mcp_servers_list` | Đọc | Trừ khi bật thực thi trực tiếp |
| `mcp_servers_write` | Cấu hình | Luôn luôn |
| `pending_messages_read` | Đọc | Trừ khi bật thực thi trực tiếp |
| `pending_messages_write` | Cấu hình | Luôn luôn |
| `reflex_decisions_read` | Đọc | Trừ khi bật thực thi trực tiếp |
| `reflex_overrides_write` | Cấu hình | Luôn luôn |
| `reflex_settings_read` | Đọc | Trừ khi bật thực thi trực tiếp |
| `resource_grants_hook_read` | Đọc | Không |
| `resource_grants_hook_write` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `resource_grants_mcp_server_read` | Đọc | Không |
| `resource_grants_mcp_server_write` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `routing_canaries_read` | Đọc | Trừ khi bật thực thi trực tiếp |
| `routing_canary_promote` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `routing_canary_rollback` | Đặc quyền | Luôn luôn |
| `routing_canary_start` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `routing_checkpoint_create` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `routing_checkpoint_delete` | Đặc quyền | Luôn luôn |
| `routing_checkpoints_list` | Đọc | Không |
| `routing_fork_experiment_start` | Đặc quyền | Luôn luôn |
| `routing_fork_experiments_get` | Đọc | Không |
| `routing_fork_experiments_list` | Đọc | Không |
| `stt_config_read` | Đọc | Trừ khi bật thực thi trực tiếp |
| `stt_config_write` | Cấu hình | Trừ khi bật thực thi trực tiếp |
| `team_rooms_get` | Đọc | Trừ khi bật thực thi trực tiếp |
| `team_rooms_grants_create` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `team_rooms_grants_list` | Đọc | Trừ khi bật thực thi trực tiếp |
| `team_rooms_grants_revoke` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `team_rooms_list` | Đọc | Trừ khi bật thực thi trực tiếp |
| `team_rooms_pause` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `team_rooms_resume` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `tts_capabilities` | Đọc | Không |
| `tts_config_read` | Đọc | Trừ khi bật thực thi trực tiếp |
| `tts_config_write` | Cấu hình | Trừ khi bật thực thi trực tiếp |
| `tts_synthesize` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `tts_test_connection` | Đặc quyền | Trừ khi bật thực thi trực tiếp |

### Chat

| Công cụ | Quyền | Cần người duyệt |
|---|---|---|
| `chat_abort` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `chat_feedback` | Cấu hình | Trừ khi bật thực thi trực tiếp |
| `chat_send` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `media_upload` | Cấu hình | Trừ khi bật thực thi trực tiếp |
| `session_tasks_get_active` | Đọc | Không |
| `session_tasks_list` | Đọc | Không |
| `sessions_status` | Đọc | Không |
| `teams_tasks_active_by_session` | Đọc | Không |

### Trình duyệt đã kết nối

| Công cụ | Quyền | Cần người duyệt |
|---|---|---|
| `browser_devices_list` | Đọc | Không |
| `browser_devices_rename` | Cấu hình | Không |
| `browser_devices_revoke` | Đặc quyền | Luôn luôn |
| `browser_grants_list` | Đọc | Không |
| `browser_grants_revoke` | Đặc quyền | Luôn luôn |

### Liên hệ

| Công cụ | Quyền | Cần người duyệt |
|---|---|---|
| `contacts_list` | Đọc | Trừ khi bật thực thi trực tiếp |
| `contacts_merge` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `contacts_merged` | Đọc | Trừ khi bật thực thi trực tiếp |
| `contacts_unmerge` | Đặc quyền | Trừ khi bật thực thi trực tiếp |

### Danh tính và API key

| Công cụ | Quyền | Cần người duyệt |
|---|---|---|
| `api_keys_manage` | Đặc quyền | Luôn luôn |
| `identity_applications_create` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `identity_applications_read` | Đọc | Trừ khi bật thực thi trực tiếp |
| `identity_applications_rotate_secret` | Đặc quyền | Luôn luôn |
| `identity_applications_write` | Đặc quyền | Luôn luôn |
| `identity_bindings_read` | Đọc | Trừ khi bật thực thi trực tiếp |
| `identity_bindings_revoke` | Đặc quyền | Luôn luôn |
| `identity_principals_lifecycle` | Đặc quyền | Luôn luôn |
| `identity_principals_logout` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `identity_sessions_revoke` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `identity_status` | Đọc | Trừ khi bật thực thi trực tiếp |
| `identity_test_mode` | Đặc quyền | Luôn luôn |

### Nhập, xuất và sao lưu

| Công cụ | Quyền | Cần người duyệt |
|---|---|---|
| `backup_manage` | Đặc quyền | Luôn luôn |
| `import_export_read` | Đọc | Trừ khi bật thực thi trực tiếp |
| `import_export_write` | Cấu hình | Trừ khi bật thực thi trực tiếp |

### Thành viên, vai trò và thanh toán (Dewee Cloud)

| Công cụ | Quyền | Cần người duyệt |
|---|---|---|
| `billing_manage` | Đặc quyền | Luôn luôn |
| `members_invite` | Đặc quyền | Luôn luôn |
| `roles_manage` | Đặc quyền | Luôn luôn |
| `router_topup` | Đặc quyền | Luôn luôn |

### Bộ nhớ

| Công cụ | Quyền | Cần người duyệt |
|---|---|---|
| `memory_fact_corrections` | Đọc | Không |
| `memory_index_all_start` | Cấu hình | Không |
| `memory_index_all_status` | Đọc | Không |
| `memory_read` | Đọc | Không |
| `memory_write` | Cấu hình | Không |

### Sản phẩm, mức dùng và trạng thái

| Công cụ | Quyền | Cần người duyệt |
|---|---|---|
| `interactions_get` | Đọc | Không |
| `interactions_link` | Đặc quyền | Luôn luôn |
| `interactions_list` | Đọc | Không |
| `mcp_public_diagnose` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `mcp_public_status` | Đọc | Không |
| `product_info` | Đọc | Không |
| `product_read` | Đọc | Không |
| `product_releases` | Đọc | Không |
| `product_search` | Đọc | Không |
| `product_tree` | Đọc | Không |
| `quota_usage` | Đọc | Không |
| `usage_get` | Đọc | Không |
| `usage_runs` | Đọc | Không |
| `usage_summary` | Đọc | Không |
| `work_requests_get` | Đọc | Không |
| `work_requests_list` | Đọc | Không |
| `work_requests_metrics` | Đọc | Không |
| `workspace_setup_actions_read` | Đọc | Không |
| `workspace_setup_catalog_read` | Đọc | Không |
| `workspace_setup_metrics_read` | Đọc | Không |
| `workspace_setup_plan_read` | Đọc | Không |
| `workspace_setup_readiness_read` | Đọc | Không |
| `workspace_usage_activity` | Đọc | Không |
| `workspace_usage_breakdown` | Đọc | Không |
| `workspace_usage_events_breakdown` | Đọc | Không |
| `workspace_usage_events_summary` | Đọc | Không |
| `workspace_usage_events_timeseries` | Đọc | Không |
| `workspace_usage_summary` | Đọc | Không |
| `workspace_usage_timeseries` | Đọc | Không |

### Nhà cung cấp

| Công cụ | Quyền | Cần người duyệt |
|---|---|---|
| `providers_codex_pool_activity` | Đọc | Không |
| `providers_get` | Đọc | Không |
| `providers_list` | Đọc | Không |
| `providers_model_retirements` | Đọc | Không |
| `providers_type_models` | Đọc | Không |
| `providers_verify` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `resource_grants_provider_read` | Đọc | Không |
| `resource_grants_provider_write` | Đặc quyền | Trừ khi bật thực thi trực tiếp |

### Lịch, workflow và tác vụ

| Công cụ | Quyền | Cần người duyệt |
|---|---|---|
| `cron_create` | Cấu hình | Trừ khi bật thực thi trực tiếp |
| `cron_delete` | Cấu hình | Luôn luôn |
| `cron_list` | Đọc | Không |
| `cron_run` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `cron_runs` | Đọc | Không |
| `cron_status` | Đọc | Không |
| `cron_toggle` | Cấu hình | Trừ khi bật thực thi trực tiếp |
| `cron_update` | Cấu hình | Trừ khi bật thực thi trực tiếp |
| `native_task_create` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `native_task_get` | Đọc | Không |
| `native_task_list` | Đọc | Không |
| `native_task_stop` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `native_task_update` | Cấu hình | Không |
| `session_tasks_ensure` | Cấu hình | Không |
| `session_tasks_items_add` | Cấu hình | Không |
| `session_tasks_items_update` | Cấu hình | Không |
| `session_tasks_update` | Cấu hình | Không |
| `workflows_create` | Cấu hình | Trừ khi bật thực thi trực tiếp |
| `workflows_delete` | Cấu hình | Luôn luôn |
| `workflows_dry_run` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `workflows_get` | Đọc | Không |
| `workflows_list` | Đọc | Không |
| `workflows_node_types` | Đọc | Không |
| `workflows_publish` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `workflows_rollback` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `workflows_run` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `workflows_runs_cancel` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `workflows_runs_get` | Đọc | Không |
| `workflows_runs_list` | Đọc | Không |
| `workflows_runs_recover_approval` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `workflows_runs_retry` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `workflows_toggle` | Cấu hình | Trừ khi bật thực thi trực tiếp |
| `workflows_update` | Cấu hình | Trừ khi bật thực thi trực tiếp |
| `workflows_validate` | Đọc | Không |
| `workflows_versions_list` | Đọc | Không |

### Phiên

| Công cụ | Quyền | Cần người duyệt |
|---|---|---|
| `sessions_compact` | Cấu hình | Luôn luôn |
| `sessions_delete` | Cấu hình | Luôn luôn |
| `sessions_history` | Đọc | Không |
| `sessions_list` | Đọc | Không |
| `sessions_patch` | Cấu hình | Không |
| `sessions_preview` | Đọc | Không |
| `sessions_reset` | Cấu hình | Luôn luôn |
| `sessions_run_timeline` | Đọc | Không |

### Skill

| Công cụ | Quyền | Cần người duyệt |
|---|---|---|
| `resource_grants_skill_read` | Đọc | Không |
| `resource_grants_skill_write` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `skills_customer_read` | Đọc | Không |
| `skills_customer_write` | Cấu hình | Luôn luôn |
| `skills_delete` | Cấu hình | Luôn luôn |
| `skills_evolution_settings_write` | Cấu hình | Luôn luôn |
| `skills_get` | Đọc | Không |
| `skills_install` | Cấu hình | Luôn luôn |
| `skills_list` | Đọc | Không |
| `skills_metrics` | Đọc | Không |
| `skills_outcomes` | Đọc | Không |
| `skills_update` | Cấu hình | Trừ khi bật thực thi trực tiếp |

### Lưu trữ

| Công cụ | Quyền | Cần người duyệt |
|---|---|---|
| `storage_delete` | Cấu hình | Luôn luôn |
| `storage_list` | Đọc | Không |
| `storage_move` | Cấu hình | Trừ khi bật thực thi trực tiếp |
| `storage_read` | Đọc | Trừ khi bật thực thi trực tiếp |
| `storage_size` | Đọc | Không |
| `storage_upload` | Cấu hình | Trừ khi bật thực thi trực tiếp |

### Nhóm

| Công cụ | Quyền | Cần người duyệt |
|---|---|---|
| `teams_create` | Cấu hình | Trừ khi bật thực thi trực tiếp |
| `teams_delete` | Cấu hình | Luôn luôn |
| `teams_events_list` | Đọc | Không |
| `teams_get` | Đọc | Không |
| `teams_known_users` | Đọc | Trừ khi bật thực thi trực tiếp |
| `teams_list` | Đọc | Không |
| `teams_members_add` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `teams_members_remove` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `teams_scopes` | Đọc | Không |
| `teams_tasks_approve` | Đặc quyền | Luôn luôn |
| `teams_tasks_assign` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `teams_tasks_comment` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `teams_tasks_comments` | Đọc | Không |
| `teams_tasks_create` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `teams_tasks_delete` | Cấu hình | Luôn luôn |
| `teams_tasks_get` | Đọc | Không |
| `teams_tasks_list` | Đọc | Không |
| `teams_tasks_reject` | Đặc quyền | Luôn luôn |
| `teams_update` | Cấu hình | Trừ khi bật thực thi trực tiếp |
| `teams_workspace_list` | Đọc | Không |
| `teams_workspace_read` | Đọc | Trừ khi bật thực thi trực tiếp |

### Trace

| Công cụ | Quyền | Cần người duyệt |
|---|---|---|
| `traces_get` | Đọc | Không |
| `traces_list` | Đọc | Không |
| `traces_span_get` | Đọc | Trừ khi bật thực thi trực tiếp |

### Vault và tri thức

| Công cụ | Quyền | Cần người duyệt |
|---|---|---|
| `knowledge_read` | Đọc | Không |
| `vault_evidence` | Đọc | Không |
| `vault_read` | Đọc | Không |
| `vault_share` | Cấu hình | Không |
| `vault_shares_list` | Đọc | Không |
| `vault_write` | Cấu hình | Không |

### Chat trên website

| Công cụ | Quyền | Cần người duyệt |
|---|---|---|
| `webchat_integrations_create` | Đặc quyền | Trừ khi bật thực thi trực tiếp |
| `webchat_integrations_read` | Đọc | Trừ khi bật thực thi trực tiếp |
| `webchat_integrations_revoke` | Đặc quyền | Luôn luôn |
| `webchat_integrations_rotate_secret` | Đặc quyền | Luôn luôn |
| `webchat_integrations_write` | Đặc quyền | Luôn luôn |

### Cài đặt workspace và Router

| Công cụ | Quyền | Cần người duyệt |
|---|---|---|
| `metrics_sharing_preview` | Đọc | Trừ khi bật thực thi trực tiếp |
| `metrics_sharing_read` | Đọc | Trừ khi bật thực thi trực tiếp |
| `metrics_sharing_write` | Đặc quyền | Luôn luôn |
| `router_cache_purge` | Đặc quyền | Luôn luôn |
| `router_calls` | Đọc | Trừ khi bật thực thi trực tiếp |
| `router_keys_list` | Đọc | Trừ khi bật thực thi trực tiếp |
| `router_keys_revoke` | Đặc quyền | Luôn luôn |
| `router_link` | Đặc quyền | Luôn luôn |
| `router_project_write` | Đặc quyền | Luôn luôn |
| `router_statement` | Đọc | Trừ khi bật thực thi trực tiếp |
| `router_status` | Đọc | Trừ khi bật thực thi trực tiếp |
| `router_unlink` | Đặc quyền | Luôn luôn |
| `router_usage` | Đọc | Trừ khi bật thực thi trực tiếp |
| `settings_manage` | Cấu hình | Trừ khi bật thực thi trực tiếp |

### Workstation

| Công cụ | Quyền | Cần người duyệt |
|---|---|---|
| `workstations_read` | Đọc | Trừ khi bật thực thi trực tiếp |
| `workstations_write` | Cấu hình | Luôn luôn |
