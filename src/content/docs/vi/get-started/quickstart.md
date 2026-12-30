---
title: Bắt đầu nhanh
description: Từ lúc đăng nhập tới câu trả lời đầu tiên của agent trong console, hoặc tự chạy runtime trên máy của bạn và trò chuyện qua terminal. Hai cách, từng bước một.
section: get-started
order: 5
screens: [sign-in, providers, chat]
updated: 2026-12-30
---

Bạn có thể bắt đầu trên trang quản lý của dewee hoặc chạy dewee trên máy của mình. Cả hai cách đều giúp bạn nhận câu trả lời đầu tiên từ trợ lý.

## Trước khi bắt đầu

- Một email công việc, hoặc tài khoản GitHub hay Google, để đăng nhập.
- Nếu tự cài đặt hoặc chưa có lượt dùng thử, hãy chuẩn bị tài khoản AI riêng. Bạn có thể kết nối Anthropic, OpenAI, Google Gemini hoặc OpenRouter.
- Với con đường tự vận hành: Docker, hoặc Go cùng PostgreSQL 18 có pgvector.

## Con đường console

### 1. Đăng nhập

Mở `app.dewee.sh` và chọn **Tiếp tục với GitHub**, **Tiếp tục với Google**, hoặc nhập email để nhận đường link đăng nhập dùng một lần. Bạn không phải quản lý mật khẩu nào cả.

::shot{id="sign-in"}

Nếu đang xem một [ứng dụng thực tế](/vi/use-cases), chọn **Mở trong chat** để giữ bản nháp qua bước đăng nhập. Việc mở liên kết không gửi tin nhắn, đổi tài khoản AI hay cho phép thanh toán.

Trên dịch vụ do dewee vận hành, không gian làm việc đầu tiên có thể mở thẳng vào **Chat**. Nếu thấy lựa chọn dùng thử Dewee AI, hãy kiểm tra tin nhắn và nơi nhận. Bỏ thông tin riêng tư trước khi gửi. Chọn **Đồng ý và gửi miễn phí** để dùng một lượt thử hoặc kết nối tài khoản AI riêng. Khi kết nối lỗi, dewee không tự chuyển sang tài khoản trả phí. Để thiết lập thủ công, làm theo các bước bên dưới.

### 2. Chờ runtime sẵn sàng

Khi tạo workspace trên dịch vụ hosted, chọn **Tự động** hoặc một vùng còn chỗ. Vùng đã đầy vẫn xuất hiện nhưng không thể chọn. Vùng được cố định suốt vòng đời workspace và hiển thị trong Thiết lập. Qua API, `GET /api/workspace-regions` trả danh sách vùng và cờ `available`. `POST /api/workspaces` chấp nhận `region` (mặc định `auto`). Nếu gặp `400 workspace_region_unknown`, chọn vùng hợp lệ. Với `409 workspace_region_full`, chọn vùng khác hoặc thử lại sau.

Một vùng cũng có thể **Đóng** đối với workspace mới. Các workspace hiện có tại đó vẫn hoạt động. **Tự động** chọn một vùng đang mở và còn chỗ. API danh sách vùng trả `unavailableReason` là `closed`, `full` hoặc null. Nếu chọn trực tiếp và nhận `409 workspace_region_closed`, hãy chọn Tự động hoặc vùng đang mở khác.

Workspace mới cần có runtime trước. Với On-Premises, runtime kết nối sau khi license key của nó được gắn vào workspace (xem [Kích hoạt license](/docs/runtime/licence)). Nếu bạn tự cài đặt, runtime chạy ngay trên máy của bạn; xem [Tự cài đặt dewee](/docs/get-started/self-install). Ô trạng thái ở đầu console cho biết khi nào runtime đã online.

### 3. Kết nối model provider

Trên trang **Tổng quan** của workspace, hãy làm theo trợ lý thiết lập. Mô tả mục tiêu, chọn provider và model, rồi hoàn tất bước cung cấp và xác minh thông tin xác thực. Chọn **Thiết lập thủ công** nếu muốn dùng biểu mẫu. Sau khi model được xác minh, Dewee chuẩn bị Super Agent.

::shot{id="providers"}

> [!NOTE]
> Chỉ chủ workspace, admin, hoặc thành viên có vai trò được cấp quyền `provider.manage` mới thêm được provider. Xem [Thành viên, vai trò và API key](/docs/console/members-roles-and-api-keys).

### 4. Làm quen với super-agent

Ngay khi một provider được xác minh, dewee tạo agent đầu tiên của bạn là `super-agent` và cấp cho nó những gì cần thiết để thay bạn quản lý workspace. Bạn không phải cấu hình gì ở bước này.

### 5. Gửi tin nhắn đầu tiên

Workspace đã sẵn sàng khi model được xác minh và Super Agent được thiết lập xong. Cuộc trò chuyện mới mở ra cùng thẻ **Super Agent đã sẵn sàng**. Chọn một gợi ý để gửi một tin nhắn, tự nhập yêu cầu hoặc chọn **Kết nối ứng dụng** để mở trang tích hợp. Bạn có thể thêm kênh, skill và MCP server sau. **Xem lịch sử thiết lập** mở lại cuộc trò chuyện thiết lập ở chế độ chỉ đọc.

::shot{id="chat"}

### Làm gì tiếp theo

- Tạo thêm agent với hướng dẫn và tool riêng: [Agent](/docs/console/agents).
- Đưa agent lên Telegram, Slack, Zalo hoặc ứng dụng chat khác: [Kênh, ghép nối và danh bạ](/docs/console/channels-and-contacts).
- Mời đồng đội và gán vai trò: [Thành viên, vai trò và API key](/docs/console/members-roles-and-api-keys).
- Kết nối AI client với [Workspace MCP](/docs/api/workspace-mcp) khi môi trường đã bật tính năng này. Workspace mới và hiện có đủ điều kiện có thể đăng nhập và đồng ý cấp quyền đọc; danh sách workspace do người vận hành cấu hình có thể giới hạn truy cập, còn thao tác nâng cao có kiểm soát riêng.

## Con đường tự vận hành

Dùng cách này để chạy runtime gateway ngay trên máy của bạn. Đây chính là runtime dùng cho mọi hình thức triển khai.

### Với Docker

```bash
./prepare-env.sh
make up
curl http://localhost:18790/health
```

`prepare-env.sh` tạo file `.env` và sinh gateway token cùng encryption key nếu chúng chưa có. `make up` kéo image đã phát hành về, khởi động PostgreSQL có pgvector và nâng cấp schema cơ sở dữ liệu. Gateway khoẻ mạnh sẽ trả về `{"status":"ok","protocol":3}`.

### Từ mã nguồn

```bash
make build
./dewee onboard
source .env.local && ./dewee
```

`dewee onboard` hỏi chuỗi kết nối PostgreSQL, kiểm tra nó, sinh gateway token và encryption key, chạy migration rồi ghi các secret đó vào `.env.local`. Chạy `dewee` không kèm lệnh con sẽ khởi động gateway.

### Cấu hình và trò chuyện từ terminal

Khi gateway đang chạy, trình hướng dẫn thiết lập sẽ dẫn bạn qua provider, model, agent và, nếu muốn, một kênh chat:

```bash
./dewee setup
./dewee agent chat --name <agent-key> --message "Hello"
```

Bỏ `--message` để trò chuyện tương tác. Danh sách lệnh đầy đủ nằm ở [Tham khảo CLI](/docs/runtime/cli), còn cấu hình cho môi trường production nằm ở [Cài đặt và chạy gateway](/docs/runtime/install-and-run).

> [!WARNING]
> Mặc định gateway lắng nghe ở `0.0.0.0` và từ chối khởi động trên địa chỉ không phải loopback nếu thiếu gateway token. Secret chỉ được mã hoá khi có `GOCLAW_ENCRYPTION_KEY`. Cả hai script ở trên đều sinh sẵn hai giá trị này; hãy giữ chúng cẩn thận và luôn đi cùng nhau nếu bạn chuyển môi trường.

## Khi có trục trặc

- **Console báo runtime offline.** Mở [Tình trạng runtime](/docs/console/monitoring) để xem bước kiểm tra nào thất bại.
- **Xác minh provider thất bại.** Kiểm tra key còn hiệu lực và tài khoản provider còn credit, rồi thử lại.
- **`curl /health` không phản hồi.** Chạy `./dewee doctor` để in ra đường dẫn cấu hình, trạng thái cơ sở dữ liệu và phiên bản.
