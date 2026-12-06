---
title: Tự cài đặt dewee
description: Cài dewee trên máy của bạn bằng một script, dưới dạng binary độc lập hoặc Docker, rồi thiết lập trong dashboard cục bộ và thêm license để kết nối kênh.
section: get-started
order: 4
updated: 2026-12-06
---

Tự cài đặt (Self-install) đưa dewee lên máy tính hoặc máy chủ do bạn quản lý, và bạn tự thiết lập mọi thứ. Việc cài đặt và dùng agent, provider, skill đều miễn phí. Bạn chỉ cần license khi muốn kết nối kênh. [Trang cài đặt](/install) gom đủ các lệnh bên dưới vào một chỗ.

## Chọn cách cài

Có hai cách cài, cả hai đều dùng file cài đặt của chúng tôi. Hình thức Tự cài đặt không hỗ trợ cài từ mã nguồn.

| Cách cài | Chạy trên | Phù hợp khi |
|---|---|---|
| **Binary độc lập** | macOS hoặc Linux, trên amd64 hoặc arm64 | Bạn muốn dewee chạy trực tiếp trên một máy |
| **Docker** | Mọi hệ điều hành có Docker | Bạn muốn dewee chạy trong container, và mọi máy Windows |

> [!NOTE]
> Trên Windows, hãy cài bằng Docker với Docker Desktop. Không có bản binary độc lập cho Windows.

## Cài binary độc lập

Trên macOS hoặc Linux, chạy script cài đặt trong terminal:

```bash
curl -fsSL https://dewee.sh/install.sh | bash
```

Bản độc lập cần PostgreSQL. Nếu máy chưa có, script sẽ hỏi trước khi cài. Muốn cài không cần hỏi, thêm `--yes --install-postgres`; riêng `--yes` không bao giờ tự cài PostgreSQL.

## Cài bằng Docker

Trên macOS hoặc Linux, tải file Compose rồi khởi động dewee:

```bash
curl -fsSL https://dewee.sh/docker-compose.yml -o docker-compose.yml
docker compose up -d
```

Trên Windows, mở PowerShell khi Docker Desktop đang chạy:

```powershell
iwr https://dewee.sh/docker-compose.yml -OutFile docker-compose.yml
docker compose up -d
```

## Mở dashboard

Khi dewee đã chạy, mở `http://localhost:4321` trên trình duyệt. Đây là dashboard, nơi bạn quản lý bản cài của mình từ đây về sau.

## Thiết lập trong dashboard

Lần mở đầu tiên sẽ dẫn bạn qua các bước onboarding:

1. **Tạo tài khoản chủ sở hữu.** Đây là tài khoản quản lý workspace, thành viên và license.
2. **Cho biết bạn cần hỗ trợ việc gì.** Chọn mục tiêu và duyệt kế hoạch thiết lập mà dewee đề xuất.
3. **Kết nối LLM provider.** Dán API key từ một provider như Anthropic, OpenAI, Google Gemini hoặc OpenRouter. dewee kiểm tra model trả lời được rồi mới đi tiếp. dewee không kèm sẵn credit cho model; nó gọi tới provider mà bạn kết nối. Xem [LLM provider](/docs/integrations/llm-providers).
4. **Bắt đầu chat.** Khi model đã được xác minh và trợ lý đã sẵn sàng, phần thiết lập kết thúc và một cuộc chat mới mở ra với vài việc gợi ý để bắt đầu. Kênh chat, skill và các kết nối khác là tùy chọn, thêm lúc nào cũng được. Lịch sử thiết lập vẫn mở lại được từ cuộc chat đó.

## Thêm license để kết nối kênh

Agent, provider và skill dùng được mà không cần license. Để kết nối các kênh như Zalo, Telegram, Discord hay Slack, bạn cần license key của dewee cho workspace đó, giá $500/năm; mỗi workspace cần một license riêng. Khi có key, chủ workspace hoặc admin dán nó vào **Quản trị › License** trong dashboard để kích hoạt, sau đó có thể kết nối kênh. Muốn chuyển license sang máy chủ khác về sau, hãy huỷ kích hoạt ở máy chủ cũ trước; xem [Chuyển license Tự cài đặt sang máy chủ khác](/docs/runtime/licence#move-a-self-install-licence-to-another-server). [Kích hoạt license](/docs/runtime/licence) giải thích key dùng để làm gì.

## Đặt sau reverse proxy

Nếu bạn đặt dashboard sau một reverse proxy, chẳng hạn nginx trên máy khác, một container proxy, Kubernetes ingress hay load balancer trên cloud, hãy cho dewee biết proxy đó dùng những địa chỉ nào. Đặt `DEWEE_TRUSTED_PROXY_CIDRS` là danh sách địa chỉ IP và dải CIDR cách nhau bằng dấu phẩy, ví dụ `DEWEE_TRUSTED_PROXY_CIDRS=10.0.4.12`. Với Docker, đặt biến này trong shell hoặc file `.env` cạnh `docker-compose.yml`. Với binary độc lập, thêm nó vào `dewee.env` trong thư mục cài đặt. Sau đó khởi động lại dewee.

Các thiết lập khác trong `dewee.env`, cùng các tuỳ chọn của trình cài đặt như `DEWEE_APP_PORT` và `DEWEE_BIND_ADDR`, được liệt kê ở trang [Biến môi trường](/docs/runtime/environment-variables).

Khi đó dewee lấy địa chỉ của từng người dùng, và việc họ có kết nối qua https hay không, từ các header `X-Forwarded-For` và `X-Forwarded-Proto` mà proxy đó gửi. Với mọi client khác, các header này bị bỏ qua. Proxy chạy cùng máy (`127.0.0.1`) luôn được tin cậy. Nếu không đặt, mọi người dùng sau proxy chung một địa chỉ của proxy, nên một người dùng gửi nhiều request có thể dùng hết giới hạn đăng nhập và chat website của mọi người. Chỉ liệt kê proxy của bạn, càng hẹp càng tốt, không bao giờ liệt kê mạng mà người dùng truy cập từ đó: người dùng nằm trong một dải được liệt kê có thể tự chọn địa chỉ của mình. Một mục không hợp lệ, hoặc một dải bao trùm mọi địa chỉ, sẽ khiến dashboard không khởi động.

Các thiết lập trên dành cho dashboard. Nếu một proxy trên cùng máy công bố chính gateway của runtime ra ngoài, hãy đặt thêm `GOCLAW_REQUIRE_AUTH=1` cho gateway; xem [Cài đặt và chạy gateway](/docs/runtime/install-and-run#sau-reverse-proxy-trên-cùng-máy).

## Cấu hình tối thiểu

Đây là mức tối thiểu, không phải khuyến nghị cho khối lượng công việc lớn:

- **Binary độc lập:** macOS 13 trở lên bản 64-bit, hoặc Linux 64-bit dùng glibc, và 2 GB RAM.
- **Docker:** Docker 24 trở lên, và 2 GB RAM.

## Cập nhật

Với Tự cài đặt, bạn là người cập nhật. Chúng tôi phát hành phiên bản mới; việc cài chúng, và sao lưu dữ liệu trước khi cài, là phần của bạn.

## Nhận trợ giúp ở đâu

Tự cài đặt không kèm hỗ trợ cài đặt. Nếu bạn muốn đội ngũ chúng tôi cài và chăm sóc dewee thay bạn, hãy chọn [On-Premises](/docs/get-started/deployment-options), khởi điểm từ $5K. Có câu hỏi về license hay hình thức nào phù hợp, hãy [liên hệ chúng tôi](/contact).

## Bước tiếp theo

- [Trang cài đặt](/install): các lệnh cài đặt trên một trang.
- [Kích hoạt license](/docs/runtime/licence): cách gắn license key và điều gì xảy ra khi key hết hạn.
- [Bắt đầu nhanh](/docs/get-started/quickstart): từ provider đã kết nối tới câu trả lời đầu tiên của agent.
