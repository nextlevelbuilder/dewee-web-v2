---
title: Danh mục công cụ Workspace MCP
description: Mọi công cụ khách hàng của Workspace MCP theo từng lĩnh vực, kèm phạm vi OAuth cần có và việc công cụ có cần người duyệt theo mặc định hay không.
section: api
order: 7
updated: 2026-12-01
---

Danh mục này liệt kê 308 thao tác dành cho khách hàng của [Workspace MCP](/vi/docs/api/workspace-mcp) trong Gateway `v3.67.0` (`internal/workspaceops/operations.json`). Các thao tác cấp nền tảng và chỉ dành cho operator không được liệt kê. Xem dữ liệu đầu vào trong schema của `tools/list` trên kết nối của bạn, hoặc [tài liệu tra cứu thao tác đọc](/vi/docs/api/workspace-mcp-reads). Mô tả chi tiết từng công cụ có ở [bản tiếng Anh](/docs/api/workspace-mcp-tools).

Công cụ có trong danh mục không có nghĩa kết nối của bạn sẽ thấy nó. `tools/list` chỉ hiện những gì bản triển khai, các công tắc tính năng, vai trò của bạn, phạm vi OAuth bạn đã cấp và quyền trên từng đối tượng cho phép. Một số lĩnh vực như Team Room, trích dẫn vault và Router chỉ hiện khi operator hoặc workspace bật.

## Cách đọc bảng

| Cột | Ý nghĩa |
|---|---|
| **Quyền** | Phạm vi OAuth công cụ cần. **Đọc** cần `workspace.read`, **Cấu hình** cần `workspace.configure`, **Đặc quyền** (thực thi và quản trị) cần `workspace.privileged`. |
| **Cần duyệt mặc định** | **Có** nghĩa là thao tác được đánh dấu cần người quyết định. Ở chế độ thực thi trực tiếp mặc định `off`, lệnh gọi trả về `approval_id` trước. Bản triển khai bật thực thi trực tiếp có thể chạy ngay khi sự đồng ý, vai trò và phạm vi của bạn đủ. Xem mục Phê duyệt và thử lại trong [Workspace MCP](/vi/docs/api/workspace-mcp). |

`approval_status` có trên mọi kết nối để kiểm tra một yêu cầu đang chờ duyệt.

### Agent, chính sách và tối ưu

| Tool | Quyền | Cần duyệt mặc định |
|---|---|---|
| `agent_run` | Đặc quyền | Có |
| `agent_run_wait` | Đặc quyền | Có |
| `agents_codex_pool_activity` | Đọc | Không |
| `agents_create` | Cấu hình | Có |
| `agents_decision_policy_evaluations` | Đọc | Có |
| `agents_decision_policy_get` | Đọc | Có |
| `agents_decision_policy_replay` | Đặc quyền | Có |
| `agents_decision_policy_replays` | Đọc | Có |
| `agents_decision_policy_replays_get` | Đọc | Có |
| `agents_decision_policy_test` | Đặc quyền | Có |
| `agents_decision_policy_validate` | Đọc | Có |
| `agents_delete` | Cấu hình | Có |
| `agents_evolution_metrics` | Đọc | Không |
| `agents_evolution_suggestion_review` | Cấu hình | Có |
| `agents_evolution_suggestions` | Đọc | Không |
| `agents_files_get` | Đọc | Không |
| `agents_files_list` | Đọc | Không |
| `agents_files_set` | Cấu hình | Có |
| `agents_human_oversight_read` | Đọc | Có |
| `agents_human_oversight_write` | Đặc quyền | Có |
| `agents_identity_get` | Đọc | Không |
| `agents_links_create` | Cấu hình | Có |
| `agents_links_delete` | Cấu hình | Có |
| `agents_links_list` | Đọc | Không |
| `agents_links_update` | Cấu hình | Có |
| `agents_list` | Đọc | Không |
| `agents_mcp_chat_readiness` | Đọc | Có |
| `agents_optimization_corpora_list` | Đọc | Không |
| `agents_optimization_episodes` | Đọc | Không |
| `agents_optimization_hints` | Đọc | Có |
| `agents_optimization_profiles` | Đọc | Có |
| `agents_tools_write` | Cấu hình | Có |
| `agents_update` | Cấu hình | Có |
| `agents_versions_diff` | Đọc | Có |
| `agents_versions_get` | Đọc | Có |
| `agents_versions_list` | Đọc | Không |
| `interactions_cancel` | Đặc quyền | Có |
| `interactions_release` | Đặc quyền | Có |
| `interactions_resolve` | Đặc quyền | Có |
| `interactions_revoke` | Đặc quyền | Có |
| `optimization_candidates_get` | Đọc | Có |
| `optimization_candidates_list` | Đọc | Có |
| `optimization_corpora_get` | Đọc | Không |
| `optimization_episodes_attributions` | Đọc | Không |
| `optimization_episodes_get` | Đọc | Không |
| `optimization_experiments_get` | Đọc | Không |
| `resource_grants_agent_read` | Đọc | Không |
| `resource_grants_agent_write` | Đặc quyền | Có |
| `resource_grants_package_read` | Đọc | Không |
| `resource_grants_package_write` | Đặc quyền | Có |
| `work_requests_assign` | Cấu hình | Không |
| `work_requests_claim` | Cấu hình | Không |
| `work_requests_resolve` | Cấu hình | Không |
| `workspace_setup_actions_cancel` | Cấu hình | Có |
| `workspace_setup_actions_respond` | Đặc quyền | Có |
| `workspace_setup_next` | Đặc quyền | Có |
| `workspace_setup_plan_approve` | Đặc quyền | Có |
| `workspace_setup_plan_write` | Cấu hình | Có |
| `workspace_setup_recommend` | Cấu hình | Có |
| `workspace_setup_steps_write` | Cấu hình | Có |

### Đường dẫn được phép

| Tool | Quyền | Cần duyệt mặc định |
|---|---|---|
| `allowed_paths_write` | Cấu hình | Có |

### Kênh, hook, máy chủ MCP, định tuyến và giọng nói

| Tool | Quyền | Cần duyệt mặc định |
|---|---|---|
| `channel_broadcasts_read` | Đọc | Có |
| `channel_broadcasts_send` | Đặc quyền | Có |
| `channel_broadcasts_targets` | Đọc | Có |
| `channel_contact_message_send` | Đặc quyền | Có |
| `channels_instances_create` | Cấu hình | Có |
| `channels_instances_delete` | Cấu hình | Có |
| `channels_instances_get` | Đọc | Không |
| `channels_instances_http_read` | Đọc | Có |
| `channels_instances_http_write` | Cấu hình | Có |
| `channels_instances_list` | Đọc | Không |
| `channels_instances_update` | Cấu hình | Có |
| `channels_list` | Đọc | Không |
| `channels_status` | Đọc | Không |
| `channels_toggle` | Cấu hình | Có |
| `channels_writers_read` | Đọc | Có |
| `channels_writers_write` | Cấu hình | Có |
| `event_triggers_read` | Đọc | Có |
| `event_triggers_write` | Cấu hình | Có |
| `hooks_create` | Cấu hình | Có |
| `hooks_delete` | Cấu hình | Có |
| `hooks_history` | Đọc | Không |
| `hooks_list` | Đọc | Không |
| `hooks_test` | Đặc quyền | Có |
| `hooks_toggle` | Cấu hình | Có |
| `hooks_update` | Cấu hình | Có |
| `mcp_public_activation` | Đặc quyền | Có |
| `mcp_servers_list` | Đọc | Có |
| `mcp_servers_write` | Cấu hình | Có |
| `pending_messages_read` | Đọc | Có |
| `pending_messages_write` | Cấu hình | Có |
| `reflex_decisions_read` | Đọc | Có |
| `reflex_overrides_write` | Cấu hình | Có |
| `reflex_settings_read` | Đọc | Có |
| `resource_grants_hook_read` | Đọc | Không |
| `resource_grants_hook_write` | Đặc quyền | Có |
| `resource_grants_mcp_server_read` | Đọc | Không |
| `resource_grants_mcp_server_write` | Đặc quyền | Có |
| `routing_canaries_read` | Đọc | Có |
| `routing_canary_promote` | Đặc quyền | Có |
| `routing_canary_rollback` | Đặc quyền | Có |
| `routing_canary_start` | Đặc quyền | Có |
| `routing_checkpoint_create` | Đặc quyền | Có |
| `routing_checkpoint_delete` | Đặc quyền | Có |
| `routing_checkpoints_list` | Đọc | Không |
| `routing_fork_experiment_start` | Đặc quyền | Có |
| `routing_fork_experiments_get` | Đọc | Không |
| `routing_fork_experiments_list` | Đọc | Không |
| `stt_config_read` | Đọc | Có |
| `stt_config_write` | Cấu hình | Có |
| `team_rooms_get` | Đọc | Có |
| `team_rooms_grants_create` | Đặc quyền | Có |
| `team_rooms_grants_list` | Đọc | Có |
| `team_rooms_grants_revoke` | Đặc quyền | Có |
| `team_rooms_list` | Đọc | Có |
| `team_rooms_pause` | Đặc quyền | Có |
| `team_rooms_resume` | Đặc quyền | Có |
| `tts_capabilities` | Đọc | Không |
| `tts_config_read` | Đọc | Có |
| `tts_config_write` | Cấu hình | Có |
| `tts_synthesize` | Đặc quyền | Có |
| `tts_test_connection` | Đặc quyền | Có |

### Chat

| Tool | Quyền | Cần duyệt mặc định |
|---|---|---|
| `chat_abort` | Đặc quyền | Có |
| `chat_feedback` | Cấu hình | Có |
| `chat_send` | Đặc quyền | Có |
| `media_upload` | Cấu hình | Có |
| `session_tasks_get_active` | Đọc | Không |
| `session_tasks_list` | Đọc | Không |
| `sessions_status` | Đọc | Không |
| `teams_tasks_active_by_session` | Đọc | Không |

### Trình duyệt đã kết nối

| Tool | Quyền | Cần duyệt mặc định |
|---|---|---|
| `browser_devices_list` | Đọc | Không |
| `browser_devices_rename` | Cấu hình | Không |
| `browser_devices_revoke` | Đặc quyền | Có |
| `browser_grants_list` | Đọc | Không |
| `browser_grants_revoke` | Đặc quyền | Có |

### Liên hệ

| Tool | Quyền | Cần duyệt mặc định |
|---|---|---|
| `contacts_list` | Đọc | Có |
| `contacts_merge` | Đặc quyền | Có |
| `contacts_merged` | Đọc | Có |
| `contacts_unmerge` | Đặc quyền | Có |

### Danh tính và API key

| Tool | Quyền | Cần duyệt mặc định |
|---|---|---|
| `api_keys_manage` | Đặc quyền | Có |
| `identity_applications_create` | Đặc quyền | Có |
| `identity_applications_read` | Đọc | Có |
| `identity_applications_rotate_secret` | Đặc quyền | Có |
| `identity_applications_write` | Đặc quyền | Có |
| `identity_bindings_read` | Đọc | Có |
| `identity_bindings_revoke` | Đặc quyền | Có |
| `identity_principals_lifecycle` | Đặc quyền | Có |
| `identity_principals_logout` | Đặc quyền | Có |
| `identity_sessions_revoke` | Đặc quyền | Có |
| `identity_status` | Đọc | Có |
| `identity_test_mode` | Đặc quyền | Có |

### Nhập, xuất và sao lưu

| Tool | Quyền | Cần duyệt mặc định |
|---|---|---|
| `backup_manage` | Đặc quyền | Có |
| `import_export_read` | Đọc | Có |
| `import_export_write` | Cấu hình | Có |

### Bộ nhớ

| Tool | Quyền | Cần duyệt mặc định |
|---|---|---|
| `memory_fact_corrections` | Đọc | Không |
| `memory_index_all_start` | Cấu hình | Không |
| `memory_index_all_status` | Đọc | Không |
| `memory_read` | Đọc | Không |
| `memory_write` | Cấu hình | Không |

### Sản phẩm, mức dùng và trạng thái

| Tool | Quyền | Cần duyệt mặc định |
|---|---|---|
| `interactions_get` | Đọc | Không |
| `interactions_link` | Đặc quyền | Có |
| `interactions_list` | Đọc | Không |
| `mcp_public_diagnose` | Đặc quyền | Có |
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

| Tool | Quyền | Cần duyệt mặc định |
|---|---|---|
| `providers_codex_pool_activity` | Đọc | Không |
| `providers_get` | Đọc | Không |
| `providers_list` | Đọc | Không |
| `providers_model_retirements` | Đọc | Không |
| `providers_type_models` | Đọc | Không |
| `providers_verify` | Đặc quyền | Có |
| `resource_grants_provider_read` | Đọc | Không |
| `resource_grants_provider_write` | Đặc quyền | Có |

### Lịch, workflow và tác vụ

| Tool | Quyền | Cần duyệt mặc định |
|---|---|---|
| `cron_create` | Cấu hình | Có |
| `cron_delete` | Cấu hình | Có |
| `cron_list` | Đọc | Không |
| `cron_run` | Đặc quyền | Có |
| `cron_runs` | Đọc | Không |
| `cron_status` | Đọc | Không |
| `cron_toggle` | Cấu hình | Có |
| `cron_update` | Cấu hình | Có |
| `native_task_create` | Đặc quyền | Có |
| `native_task_get` | Đọc | Không |
| `native_task_list` | Đọc | Không |
| `native_task_stop` | Đặc quyền | Có |
| `native_task_update` | Cấu hình | Không |
| `session_tasks_ensure` | Cấu hình | Không |
| `session_tasks_items_add` | Cấu hình | Không |
| `session_tasks_items_update` | Cấu hình | Không |
| `session_tasks_update` | Cấu hình | Không |
| `workflows_create` | Cấu hình | Có |
| `workflows_delete` | Cấu hình | Có |
| `workflows_dry_run` | Đặc quyền | Có |
| `workflows_get` | Đọc | Không |
| `workflows_list` | Đọc | Không |
| `workflows_node_types` | Đọc | Không |
| `workflows_publish` | Đặc quyền | Có |
| `workflows_rollback` | Đặc quyền | Có |
| `workflows_run` | Đặc quyền | Có |
| `workflows_runs_cancel` | Đặc quyền | Có |
| `workflows_runs_get` | Đọc | Không |
| `workflows_runs_list` | Đọc | Không |
| `workflows_runs_recover_approval` | Đặc quyền | Có |
| `workflows_runs_retry` | Đặc quyền | Có |
| `workflows_toggle` | Cấu hình | Có |
| `workflows_update` | Cấu hình | Có |
| `workflows_validate` | Đọc | Không |
| `workflows_versions_list` | Đọc | Không |

### Phiên

| Tool | Quyền | Cần duyệt mặc định |
|---|---|---|
| `sessions_compact` | Cấu hình | Có |
| `sessions_delete` | Cấu hình | Có |
| `sessions_history` | Đọc | Không |
| `sessions_list` | Đọc | Không |
| `sessions_patch` | Cấu hình | Không |
| `sessions_preview` | Đọc | Không |
| `sessions_reset` | Cấu hình | Có |
| `sessions_run_timeline` | Đọc | Không |

### Skill

| Tool | Quyền | Cần duyệt mặc định |
|---|---|---|
| `resource_grants_skill_read` | Đọc | Không |
| `resource_grants_skill_write` | Đặc quyền | Có |
| `skills_customer_read` | Đọc | Không |
| `skills_customer_write` | Cấu hình | Có |
| `skills_delete` | Cấu hình | Có |
| `skills_evolution_settings_write` | Cấu hình | Có |
| `skills_get` | Đọc | Không |
| `skills_install` | Cấu hình | Có |
| `skills_list` | Đọc | Không |
| `skills_metrics` | Đọc | Không |
| `skills_outcomes` | Đọc | Không |
| `skills_update` | Cấu hình | Có |

### Lưu trữ

| Tool | Quyền | Cần duyệt mặc định |
|---|---|---|
| `storage_delete` | Cấu hình | Có |
| `storage_list` | Đọc | Không |
| `storage_move` | Cấu hình | Có |
| `storage_read` | Đọc | Có |
| `storage_size` | Đọc | Không |
| `storage_upload` | Cấu hình | Có |

### Nhóm

| Tool | Quyền | Cần duyệt mặc định |
|---|---|---|
| `teams_create` | Cấu hình | Có |
| `teams_delete` | Cấu hình | Có |
| `teams_events_list` | Đọc | Không |
| `teams_get` | Đọc | Không |
| `teams_known_users` | Đọc | Có |
| `teams_list` | Đọc | Không |
| `teams_members_add` | Đặc quyền | Có |
| `teams_members_remove` | Đặc quyền | Có |
| `teams_scopes` | Đọc | Không |
| `teams_tasks_approve` | Đặc quyền | Có |
| `teams_tasks_assign` | Đặc quyền | Có |
| `teams_tasks_comment` | Đặc quyền | Có |
| `teams_tasks_comments` | Đọc | Không |
| `teams_tasks_create` | Đặc quyền | Có |
| `teams_tasks_delete` | Cấu hình | Có |
| `teams_tasks_get` | Đọc | Không |
| `teams_tasks_list` | Đọc | Không |
| `teams_tasks_reject` | Đặc quyền | Có |
| `teams_update` | Cấu hình | Có |
| `teams_workspace_list` | Đọc | Không |
| `teams_workspace_read` | Đọc | Có |

### Trace

| Tool | Quyền | Cần duyệt mặc định |
|---|---|---|
| `traces_get` | Đọc | Không |
| `traces_list` | Đọc | Không |
| `traces_span_get` | Đọc | Có |

### Vault và tri thức

| Tool | Quyền | Cần duyệt mặc định |
|---|---|---|
| `knowledge_read` | Đọc | Không |
| `vault_evidence` | Đọc | Không |
| `vault_read` | Đọc | Không |
| `vault_share` | Cấu hình | Không |
| `vault_shares_list` | Đọc | Không |
| `vault_write` | Cấu hình | Không |

### Chat trên website

| Tool | Quyền | Cần duyệt mặc định |
|---|---|---|
| `webchat_integrations_create` | Đặc quyền | Có |
| `webchat_integrations_read` | Đọc | Có |
| `webchat_integrations_revoke` | Đặc quyền | Có |
| `webchat_integrations_rotate_secret` | Đặc quyền | Có |
| `webchat_integrations_write` | Đặc quyền | Có |

### Cài đặt workspace và Router

| Tool | Quyền | Cần duyệt mặc định |
|---|---|---|
| `metrics_sharing_preview` | Đọc | Có |
| `metrics_sharing_read` | Đọc | Có |
| `metrics_sharing_write` | Đặc quyền | Có |
| `router_cache_purge` | Đặc quyền | Có |
| `router_calls` | Đọc | Có |
| `router_keys_list` | Đọc | Có |
| `router_keys_revoke` | Đặc quyền | Có |
| `router_link` | Đặc quyền | Có |
| `router_project_write` | Đặc quyền | Có |
| `router_statement` | Đọc | Có |
| `router_status` | Đọc | Có |
| `router_unlink` | Đặc quyền | Có |
| `router_usage` | Đọc | Có |
| `settings_manage` | Cấu hình | Có |

### Workstation

| Tool | Quyền | Cần duyệt mặc định |
|---|---|---|
| `workstations_read` | Đọc | Có |
| `workstations_write` | Cấu hình | Có |
