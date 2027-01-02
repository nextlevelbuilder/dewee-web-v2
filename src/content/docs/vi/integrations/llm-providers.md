---
title: Provider LLM và giọng nói
description: Các model provider mà dewee kết nối được, từ Anthropic, OpenAI, Gemini tới Ollama chạy nội bộ và coding agent, cùng các provider giọng nói cho tính năng thoại.
section: integrations
order: 2
updated: 2026-11-30
---

dewee không kèm model riêng. Mỗi workspace kết nối các provider mà bạn đang dùng, bằng key hoặc gói thuê bao của chính bạn, và bạn trả tiền trực tiếp cho provider; giá của chúng tôi không bao giờ gồm chi phí model. Sau đó mỗi agent chọn một provider và model, cùng các provider khác làm dự phòng. Trang này liệt kê những gì bạn kết nối được. Cách chọn provider khi chạy nằm ở [Provider, fallback và suy luận](/docs/concepts/providers-and-routing), còn các bước trong console nằm ở [Provider và model](/docs/console/providers-and-models).

## Các provider được hỗ trợ

| Nhóm | Provider |
|---|---|
| Hãng làm model | Anthropic, OpenAI hoặc bất kỳ endpoint tương thích OpenAI nào, Google Gemini, Google Vertex AI, xAI (Grok), Mistral AI, DeepSeek, Cohere, Perplexity |
| Nền tảng khu vực và gói coding | DashScope (Qwen), Bailian Coding, Alibaba Token Plan, Z.ai và Z.ai Coding Plan, BytePlus ModelArk và BytePlus Coding Plan, Kimi Coding (Moonshot), MiniMax |
| Router và gateway | OpenRouter, Groq, Novita AI, YesScale, Cloudflare Workers AI, Vercel AI Gateway, Atlas Cloud, ClinePass, OpenCode Go |
| Chạy nội bộ và tự host | Ollama trên phần cứng của bạn, Ollama Cloud |
| Gói thuê bao và coding agent | Gói ChatGPT (OAuth), Claude CLI, và các coding agent qua ACP như Claude Code, Codex CLI và Gemini CLI |

Website dewee giới thiệu 22 provider trong số này theo tên. Bản thân runtime chấp nhận 32 loại provider: loại provider là một kiểu kết nối, và một hãng có thể có nhiều hơn một loại. Danh sách nằm ở [Provider, fallback và suy luận](/docs/concepts/providers-and-routing).

Bên dưới, các provider này chạy trên sáu adapter: API gốc của Anthropic, một adapter tương thích OpenAI bao phần lớn danh sách, Claude CLI, backend của gói ChatGPT, ACP cho coding agent, và DashScope. Provider nào nói chuẩn API của OpenAI mà chưa có trong danh sách thì thêm được dưới dạng **OpenAI Compatible** với base URL của nó.

## Mỗi loại cần gì

| Loại | Bạn cung cấp | Ghi chú |
|---|---|---|
| API key | Key, và base URL nếu provider cần | Trường hợp phổ biến |
| OAuth | Đăng nhập vào tài khoản của provider | Gói ChatGPT |
| Binary nội bộ | Một CLI cài trên máy chủ chạy runtime | Claude CLI và agent ACP chạy như tiến trình trên máy chủ đó |
| Server nội bộ | Địa chỉ của model server | Ollama; runtime phải truy cập được tới nó |

Sau khi lưu provider, hãy chọn **Kiểm tra kết nối** để xác nhận credential và model hoạt động. Một lần kiểm tra thành công phản ánh quyền truy cập ở thời điểm đó, không phản ánh thay đổi sau này của tài khoản hay gói dịch vụ.

## Cách xử lý key

- Key được mã hoá khi lưu bằng encryption key của runtime.
- API không bao giờ trả về key đã lưu. Khi đọc sẽ thấy `***`, và lưu một form vẫn hiển thị `***` sẽ giữ nguyên key cũ.
- Provider lưu qua console hoặc API được ưu tiên hơn provider trong file cấu hình của runtime.
- Chỉ người có quyền quản lý provider mới thêm, sửa hoặc xoá được provider. Xem [Secret, vai trò và nhật ký kiểm toán](/docs/security/secrets-roles-and-audit).

## Chi phí và giới hạn

Trên edition Standard, admin có thể đặt trần token hoặc chi phí cho một workspace, một agent, một provider, một loại provider hoặc một model, và lời gọi nào sẽ vượt trần bị chặn trước khi gửi đi. Giá của các provider dùng API key lấy từ danh mục model của OpenRouter, và admin có thể ghi đè. Các provider dạng thuê bao như gói ChatGPT, Claude CLI và Bailian Coding không tính giá theo token, còn provider nội bộ như Ollama và agent ACP không được tính. Chi phí hiện trên trang **Mức sử dụng**.

## Embedding

Tìm kiếm vector trên bộ nhớ và kho tri thức dùng một embedding model, là `text-embedding-3-small` của OpenAI hoặc Voyage. Tính năng này cần PostgreSQL có pgvector; edition Lite chỉ tìm theo từ khoá.

## Giọng nói

Agent có thể nghe và nói khi đã cấu hình provider giọng nói:

| Chiều | Provider |
|---|---|
| Giọng nói thành văn bản, cho tin nhắn thoại trong chat | TinyASR tích hợp trên máy chủ Dewee, Soniox, ElevenLabs, hoặc một dịch vụ proxy bạn tự chạy |
| Văn bản thành giọng nói, cho câu trả lời bằng giọng | OpenAI, ElevenLabs, Edge, MiniMax, Gemini |

Tin nhắn thoại được chuyển thành văn bản trên Telegram, Discord và Feishu; trên WhatsApp, việc này tắt cho tới khi admin bật lên. Xem [Kênh chat](/docs/integrations/channels).

**Giọng Gemini trên v3.65.0.** Model mặc định là `gemini-3.8-flash-tts`; bộ chọn cũng có `gemini-3.8-flash-lite-tts`. Workspace chưa lưu model tự dùng mặc định mới. Nếu bạn đã chọn `gemini-3.1-flash-tts-preview`, `gemini-2.5-flash-preview-tts` hoặc `gemini-2.5-pro-preview-tts`, trang thiết lập TTS giữ lựa chọn hiện tại và có nút đổi model. Runtime ghi nhận ngày dừng hỗ trợ là 18/12/2026 và nêu model thay thế khi dùng bản preview đã ngừng. Nếu tự vận hành Dewee, hãy nâng cấp và chuyển model trước ngày đó. Với dòng 3.8, đặt hướng dẫn ngữ điệu trong `style` và chỉ đưa lời cần đọc vào văn bản. Các thiết lập temperature, seed và penalty không có tác dụng.

## Cloudflare Workers AI

Để kết nối trên v3.65.0, cần ID tài khoản Cloudflare dài 32 ký tự và API token cho Workers AI. Gateway tự xác định endpoint từ ID. Sau khi cung cấp token qua biến môi trường được chỉ định bên dưới, chạy:

```bash
dewee providers create --type cloudflare_workers_ai --name workers-ai --account-id <account-id> --model @cf/zai-org/glm-5.3 --api-key-env CLOUDFLARE_API_TOKEN
```

Thay `<account-id>` bằng ID tài khoản. Bỏ `--model` để dùng model mặc định `@cf/zai-org/glm-5.3`. Nếu dùng hai cờ dành riêng cho cấu hình này với loại provider khác, CLI báo lỗi kiểm tra tham số và thoát với mã 2. Đổi model mặc định đã lưu bằng `dewee providers update <provider> --model <id>`. Truyền chuỗi rỗng làm model để quay lại mặc định và giữ các thiết lập khác.

Bộ chọn model và `GET /v1/providers/{id}/models` liệt kê các model sinh văn bản của tài khoản. Quyền Workers AI Read hoặc Write cho phép lấy danh sách. Để chạy model, token phải có quyền gọi model của Workers AI. Bộ chọn giữ nguyên ID và lọc bỏ bản thử nghiệm, bản đã bị đánh dấu deprecated, model thuộc lịch ngừng hỗ trợ của Dewee và bộ điều hợp LoRA. Kết quả được lưu một giờ. Khi dịch vụ gián đoạn, Dewee có thể dùng danh sách thành công gần nhất trong tối đa 24 giờ và chỉ thử lại tối đa một lần mỗi hai phút. Nếu thiếu thông tin xác thực hoặc token bị từ chối, v3.65.0 dùng danh mục ban đầu gồm 15 model. Có mặt trong danh sách không bảo đảm model hỗ trợ gọi công cụ, hình ảnh hoặc suy luận.

**Mức suy luận.** Với model có hỗ trợ, bộ chọn của agent hiện các mức dành cho đúng ID model đó. GLM 5.3 có `low`, `high`, `max`; DeepSeek V4.1 Flash 1017 có `none`, `low`, `high`, `max`; Qwen 3.8 27B có `low`, `medium`, `xhigh`. Dewee hạ mức khi model không hỗ trợ lựa chọn. Thiết lập mặc định `off` tắt suy luận nếu model cho phép. GLM 5.3 vẫn chạy ở mức thấp và ẩn phần suy luận. Chọn `auto` để giữ mức mặc định của model.

Thiết lập cũ có thể còn trỏ vào ID đã ngừng. DeepSeek V4 Flash 0731 và V4 Pro 0813 từng nhận `none/low/high/max`, Kimi K2.6 nhận `none/high`, GLM 5.2 nhận `none/high/max`, GLM 5.3 Flash nhận `low/high/max`. Hãy thay các ID này trước khi chạy agent.

### Chọn model trước khi kết nối tài khoản

Chạy `dewee providers models list --type cloudflare_workers_ai --json` để xem danh mục dành cho provider mới. Lệnh đọc danh mục đã ghi đè cho phạm vi hiện tại hoặc danh mục tích hợp, không cần token Cloudflare hay gửi yêu cầu ra ngoài. Khi đã kết nối, dùng bộ chọn model của provider vừa lưu để lấy danh sách trực tiếp. Để gọi model, dùng mẫu token Workers AI của Cloudflare hoặc cấp cả quyền Workers AI Read và Edit trên đúng tài khoản. Thêm `--dry-run` vào lệnh tạo ở trên để xem trước ID tài khoản và các thiết lập.

API cần xác thực là `GET /v1/providers/types/{type}/models`, trả về `models`, `model_catalog` và `retiring_models`. Loại provider không hợp lệ trả HTTP 400. Thông tin xác thực của workspace cần quyền `customer.provider.manage`. Công cụ Workspace MCP tương ứng là `providers_type_models`, chỉ cho đọc. Danh mục tích hợp loại các model đã có lịch ngừng. Danh mục do người vận hành ghi đè được trả nguyên như đã lưu.

### Thay model ngừng hoạt động

Trang Providers và Agents cảnh báo về model mặc định đã lưu, model agent chọn riêng và model dự phòng, kể cả provider được kế thừa. Xem cấu hình bị ảnh hưởng và ngày ngừng qua `dewee providers retirements --json`, `GET /v1/providers/model-retirements` hoặc công cụ Workspace MCP `providers_model_retirements`. Chọn model thay thế trong thiết lập của provider hoặc agent. Lựa chọn đã lưu được giữ nguyên cho đến khi bạn đổi. Sau ngày ngừng hỗ trợ, phiên chạy báo tên model đã ngừng hoặc chuyển sang model dự phòng kế tiếp.

Trong lịch của v3.65.0, các ID sau ngừng hoạt động ngày 20 tháng 11 năm 2026. Ghép tiền tố và tên để đối chiếu chính xác với ID đã lưu.

| Tiền tố ID | Tên model đã ngừng |
|---|---|
| `@cf/deepseek-ai/` | `deepseek-r1-distill-qwen-32b`, `deepseek-v4-flash-0731`, `deepseek-v4-pro-0813` |
| `@cf/meta/` | `llama-3.1-8b-instruct-fp8`, `llama-3.2-1b-instruct`, `llama-3.2-3b-instruct` |
| `@cf/moonshotai/` | `kimi-k2.6`, `kimi-k2.7-code` |
| `@cf/nvidia/` | `nemotron-3-120b-a12b` |
| `@cf/qwen/` | `qwen3-30b-a3b-fp8`, `qwq-32b` |
| `@cf/zai-org/` | `glm-5.2`, `glm-5.3-flash` |

Đổi **Default model** của provider hoặc đổi lựa chọn riêng hay model dự phòng của agent. Báo cáo bao gồm các provider được chia sẻ từ workspace chính mà workspace này sử dụng. `PATCH /v1/providers/{id}/settings` nhận trường `model` cho Workers AI và giữ nguyên thiết lập khác. Để xóa lựa chọn đã lưu, chạy `dewee providers update <provider> --model ""`. Sau ngày ngừng, lỗi của lượt chạy nêu rõ model và ngày. Kênh chat báo cho người dùng biết nhà cung cấp đã ngừng model của agent.

## Mô hình chat của Atlas Cloud

Chọn **Atlas Cloud** trong Providers, nhập API key rồi chọn **Kiểm tra kết nối** với một mô hình cụ thể. Trên v3.65.0, `atlascloud` dùng Bearer token cho API tại `https://api.atlascloud.ai/v1` và mặc định chọn `deepseek-ai/deepseek-v4.1-flash`. Danh sách công khai có thể hiện trước khi key được xác minh. Giữ cả tiền tố nhà cung cấp trong ID mô hình. Với CLI, dùng `dewee providers create --type atlascloud --name atlas-cloud --api-key-env ATLASCLOUD_API_KEY`, rồi `dewee providers verify <provider-id> --model <model-id>`. Người vận hành có thể đặt `GOCLAW_ATLASCLOUD_API_KEY` và tùy chọn `GOCLAW_ATLASCLOUD_API_BASE`.

Tích hợp này dùng Chat Completions cho streaming, gọi tool và báo cáo mức sử dụng. Kiểm tra mô hình có hỗ trợ tác vụ cần dùng trước khi chọn làm mặc định hoặc dự phòng. Tích hợp này chưa hỗ trợ embedding và tạo media bất đồng bộ.

## Từ dòng lệnh

Trên runtime On-Premises của bạn, `dewee providers` liệt kê, thêm, cập nhật, xoá và verify provider, còn `dewee tts` liệt kê provider giọng nói, danh sách giọng và kiểm tra kết nối tới một provider. Xem [CLI](/docs/runtime/cli).

Danh sách đầy đủ các đối tác và nền tảng nằm ở trang [Tích hợp](/integrations).
