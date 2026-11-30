---
title: Kênh chat
description: "Các ứng dụng chat mà agent của dewee có mặt, từ Telegram, Slack tới Zalo, Pancake và Bitrix24: mỗi kênh hỗ trợ gì, ai được trò chuyện và mức độ hoàn thiện."
section: integrations
order: 1
updated: 2026-11-30
---

Channel kết nối agent với một ứng dụng chat, để mọi người trò chuyện với agent ngay nơi họ vẫn làm việc. Mỗi kết nối thuộc về một tenant và trỏ tới một agent, và một workspace có thể kết nối nhiều tài khoản của cùng một ứng dụng. Trang này là danh mục; cách kết nối từng bước nằm ở [Kênh, ghép nối và danh bạ](/docs/console/channels-and-contacts).

## Các channel được hỗ trợ

| Channel | Cách kết nối | Ghi chú |
|---|---|---|
| Telegram | Bot token, long polling | Reaction báo trạng thái, forum topic với cài đặt và danh sách tool riêng, tin nhắn thoại, tối đa 3 lượt chạy đồng thời mỗi nhóm |
| Slack | Socket Mode, không cần URL công khai | Bot token và app token; câu trả lời được sửa tại chỗ, reaction báo trạng thái, tiếp tục trả lời trong thread đã tham gia mà không cần mention lại |
| Discord | Kết nối gateway của bot | Tin nhắn chờ được sửa thành câu trả lời; khi được mention trong thread, bot đọc các tin trước đó trong thread làm ngữ cảnh |
| WhatsApp | Kết nối trực tiếp, ghép nối bằng mã QR | Chuyển tin nhắn thoại thành văn bản mặc định tắt vì việc này phá vỡ mã hoá đầu cuối |
| Feishu / Lark | WebSocket hoặc webhook | Câu trả lời stream dưới dạng message card; tuỳ chọn tách session riêng cho mỗi thread |
| Zalo OA | API Official Account, webhook | Áp dụng giới hạn upload của Zalo: ảnh 1 MB, file 5 MB; ảnh lớn hơn được nén lại |
| Zalo Bot | Zalo Bot API, polling hoặc webhook | Chỉ tin nhắn trực tiếp, 2.000 ký tự mỗi tin, ảnh tối đa 5 MB |
| Zalo Personal | Một tài khoản Zalo cá nhân | Tin nhắn trực tiếp và nhóm mặc định dùng allowlist |
| Facebook | Webhook của Page | Tự động trả lời bình luận và Messenger, và gửi tin nhắn riêng đầu tiên cho người bình luận |
| Pancake (pages.fm) | Webhook | Page trên Facebook, Zalo, Instagram và các nền tảng khác; trả lời inbox và bình luận |
| Bitrix24 | Bot đăng ký trên portal của bạn | Nhiều bot có thể dùng chung một portal |

Trong bản ổn định v3.65.0, bảng điều khiển hỗ trợ cấu hình Telegram, Discord, Slack, WhatsApp, ba loại Zalo, Feishu/Lark và Bitrix24. Với Facebook và Pancake, dùng dashboard tích hợp sẵn của Gateway hoặc API. Nếu cần kết nối hai kênh này trong workspace do Dewee vận hành, hãy [liên hệ với chúng tôi](/contact).

> [!WARNING]
> Zalo Personal dùng một giao thức không chính thức, không phải API của Zalo. Zalo có thể khoá hoặc cấm tài khoản. Hãy dùng một tài khoản riêng cho việc này, đừng dùng tài khoản chính của ai.

> [!NOTE]
> Mức độ hoàn thiện khác nhau giữa các channel. Telegram đã được kiểm chứng trong môi trường thật với người dùng thật. Slack, Discord, WhatsApp, Feishu/Lark, Zalo OA và Zalo Personal đã được xây dựng nhưng chưa được kiểm thử đầu cuối trong môi trường thật. Hãy thử một channel với một nhóm nhỏ trước khi triển khai rộng.

## Bản phát triển — thiết lập Pancake và Facebook trong bảng điều khiển

Luồng này cần bảng điều khiển và bản Gateway chứa [thay đổi về thiết lập kênh](https://github.com/nextlevelbuilder/dewee/commit/e888c9a1fb82f6102f3d0b7e1c6c6219bf60a0ad). Luồng chưa có trong v3.65.0 và v3.66.0-beta.1.

1. Với vai trò chủ workspace hoặc quản trị viên, mở **Kết nối → Kênh**. Chọn **Pancake** hoặc **Facebook** rồi nhập ID trang. Với Pancake, chọn nền tảng, nhập khóa API, token truy cập trang và khóa bí mật webhook. Với Facebook, nhập token truy cập Trang, khóa bí mật ứng dụng và token xác minh. Chọn cách trả lời hộp thư, bình luận hoặc gửi tin nhắn riêng đầu tiên tùy nhu cầu.
2. Sao chép URL webhook trong bảng thiết lập sang Pancake hoặc Meta. Bạn vẫn có thể lưu kênh ở trạng thái tắt khi thiếu hoặc sai thông tin xác minh. Sửa thông tin đó trước khi bật kênh.
3. Trong kênh đã lưu và đã bật, chọn **Kiểm tra gửi nhận** rồi gửi mã một lần từ tài khoản của bạn. Kiểm tra bảng thiết lập đã xác nhận cả tin nhắn đến và phản hồi của agent. Nếu tin không đến, hãy kiểm tra URL webhook, trang đã chọn và thông tin dùng để xác minh chữ ký trước khi thử lại.

## Ai được trò chuyện với agent

Mỗi channel có một policy cho tin nhắn trực tiếp và một policy cho nhóm:

| Policy | Tin nhắn trực tiếp | Nhóm |
|---|---|---|
| `pairing` | Người gửi mới nhận mã và chờ phê duyệt | Nhóm cũng chờ phê duyệt theo cách tương tự |
| `allowlist` | Chỉ người gửi có trong danh sách | Chỉ nhóm có trong danh sách |
| `open` | Bất kỳ ai | Bất kỳ nhóm nào có bot |
| `disabled` | Không nhận tin nhắn trực tiếp | Không nhận tin nhắn nhóm |

Form channel trong console đặt mọi channel ở `pairing`, trừ Zalo Personal bắt đầu với `allowlist`.

Mã ghép cặp có 8 ký tự, hiệu lực 60 phút, và mỗi tài khoản có tối đa ba mã đang chờ. Admin phê duyệt mã trong **Hộp ghép nối** hoặc bằng `dewee pairing approve`. Một lần ghép cặp đã được phê duyệt mặc định có hiệu lực 30 ngày; workspace có thể chọn thời hạn khác hoặc không hết hạn, và từng channel có thể đặt riêng. Xem [quy ước sự kiện WebSocket của Gateway](/vi/docs/api/overview#websocket-rpc) để biết ai có thể nhận thông báo ghép đôi.

Trong nhóm, agent chỉ trả lời khi được mention, trừ khi bạn tắt chế độ này. Những tin nhắn không mention agent vẫn được giữ làm ngữ cảnh cho lần được mention tiếp theo. Trên Telegram, Feishu và Discord, chỉ các writer được chỉ định mới có thể yêu cầu agent thay đổi file, và trên Telegram chỉ họ mới reset được cuộc trò chuyện.

## Tin nhắn, media và giọng nói

- **Câu trả lời dài** được chia nhỏ cho vừa từng ứng dụng: 4.096 ký tự trên Telegram, 4.000 trên Slack và Feishu, 2.000 trên Discord và Zalo.
- **Media**: ảnh và file đi được cả hai chiều trong giới hạn của từng ứng dụng. Telegram gom nhiều ảnh hoặc file thành album tối đa 10 mục.
- **Tin nhắn thoại** trên Telegram, Discord và Feishu được chuyển thành văn bản trước khi agent đọc, bằng các provider speech-to-text bạn cấu hình. Trên WhatsApp, việc này tắt cho tới khi admin bật lên. Telegram có thể chuyển tin nhắn thoại cho một agent riêng.
- **Xem trước link**: trên Telegram, tắt mục **Xem trước liên kết** của channel để ứng dụng không hiện thẻ xem trước cho các link trong câu trả lời của agent. Tin nhắn chứa link dùng một lần, như link kết nối tài khoản hoặc link nhập thông tin đăng nhập, luôn được gửi với chế độ xem trước tắt trên Telegram, Slack, Discord và Bitrix24, để trình lấy bản xem trước của ứng dụng không mở link trước người nhận.
- **Trả lời bằng giọng nói**: agent có thể trả lời bằng giọng tổng hợp khi đã cấu hình provider giọng nói. Xem [Provider LLM và giọng nói](/docs/integrations/llm-providers).

## Gửi thông báo đến các nhóm chat

Owner hoặc admin của workspace có thể bật tính năng gửi thông báo và đăng ký người gửi cho một channel instance của agent. Với Telegram, dùng ID người dùng dạng số của người gửi.

```bash
dewee broadcast enable
dewee broadcast senders add --channel <instance> <telegram-user-id>
```

Từ tài khoản đã đăng ký, nhắn riêng cho agent và yêu cầu gửi nội dung đến các nhóm. Kiểm tra thông báo và danh sách nhóm trong bản xem trước. Để gửi, trả lời trong cùng cuộc trò chuyện bằng mã sáu chữ số trong vòng 15 phút. Tính năng này mặc định tắt. Một nhóm sẽ xuất hiện sau khi agent nhận được tin nhắn tại đó qua channel đang bật.

Trên CLI, lấy danh sách đích, xem trước thông báo gửi tới một nhóm rồi chạy lại lệnh gửi sau khi bỏ `--dry-run` và xác nhận. Khi chạy tự động, `--yes` xác nhận việc gửi. Bỏ `--target` để chọn tất cả nhóm đủ điều kiện. Muốn gửi vào một chủ đề của diễn đàn, hãy chỉ định đích danh chủ đề đó.

```bash
dewee broadcast targets --agent <agent>
dewee broadcast send --agent <agent> --message "Hệ thống bảo trì lúc 12 giờ." --target <target-id> --dry-run
dewee broadcast get <broadcast-id>
```

Mỗi thông báo tối đa 4.000 ký tự và 50 đích. Agent gửi lần lượt khoảng một đích mỗi giây. Dùng `broadcast get` để kiểm tra kết quả từng nhóm trước khi gửi lại nếu chỉ một số nhóm nhận được.

Một agent có thể bắt đầu tối đa 10 lượt gửi trong bất kỳ khoảng một giờ nào trên toàn bộ replica, mỗi lần chỉ gửi một thông báo. Nếu bị từ chối do hạn mức, mã xác nhận đang chờ vẫn dùng được đến khi hết hạn. Gateway đang chạy kiểm tra mỗi năm phút để tìm lượt gửi vẫn mang trạng thái đang gửi sau khoảng 31 phút. Nếu quá trình gửi bị gián đoạn, kiểm tra nhóm liên quan trước khi gửi lại. Nhóm có kết quả `interrupted` có thể đã nhận được tin.

Qua [Workspace MCP](/vi/docs/api/workspace-mcp), owner hoặc admin dùng `channel_broadcasts_targets` để lấy ID đích, `channel_broadcasts_send` để yêu cầu gửi tới 1–50 đích cụ thể, rồi dùng `channel_broadcasts_read` để xem tiến độ. Đăng nhập và kiểm tra nội dung cùng tên từng đích trong hộp thư phê duyệt. Gửi kèm `idempotency_key`. Khi được duyệt, gọi lại cùng yêu cầu với key cũ và `approval_id` được trả về. Gateway xử lý mã xác nhận. Nếu hệ thống báo đã bắt đầu gửi, dùng công cụ đọc để xem kết quả sau cùng.

## Lệnh trong chat

Trên Telegram, mọi người điều khiển cuộc trò chuyện bằng các lệnh như `/help`, `/status`, `/stop`, `/stopall`, `/reset` và `/tasks`. Writer được quản lý bằng `/addwriter`, `/removewriter` và `/writers` trong nhóm Telegram, Feishu và Discord.

Trong nhóm Telegram và Feishu, hệ thống kiểm tra quyền hiện tại khi thêm hoặc gỡ writer. Nhóm phải giữ lại ít nhất một writer. Trên Telegram, hãy gửi `/addwriter` bằng danh tính của mình. Tin ẩn danh hoặc gửi dưới tên kênh không thể cấp quyền. Quy tắc từ chối cho một người hoặc cho `*` vẫn có hiệu lực sau khi nâng cấp nhóm. Nếu bị từ chối, nhờ quản trị viên có quyền kiểm tra mục **Managers**. Dùng `/writers` để kiểm tra kết quả. Khi làm mới tên, người đã bị gỡ vẫn ở ngoài danh sách. Nếu hệ thống không đọc được quyền, hãy thử lại khi dịch vụ phục hồi. Trong nhóm Telegram, `/reset` chỉ xóa cuộc trò chuyện sau khi kiểm tra quyền writer thành công. Chat riêng vẫn đặt lại như trước.

Khi agent đang bận, tin nhắn bổ sung liên quan có thể khởi động lại yêu cầu hiện tại. Tin khác hoặc chưa rõ liên quan thường chạy riêng. Sau khi chạy thành công, hệ thống lưu tin gốc, tệp đính kèm và câu trả lời vào hội thoại đúng một lần với thời điểm ban đầu. Các lượt lỗi, bị dừng hoặc bị thay thế được bỏ qua. Xem [tùy chọn cho chat đang bận](/vi/docs/console/chat-and-sessions) và [bộ lọc trace cùng kết quả ghi lịch sử](/vi/docs/concepts/tracing).

## Thiếu câu trả lời và thông báo hệ thống

Nếu một người nhắn trực tiếp và agent kết thúc mà không có văn bản hoặc media, Dewee gửi thông báo đề nghị thử lại. Khi công cụ gặp lỗi, thông báo có thể nêu bước bị lỗi. Agent vẫn im lặng nếu chủ động trả `NO_REPLY`, hoặc nếu kết quả rỗng đến từ chat nhóm, tác vụ theo lịch, heartbeat hay tác vụ ủy thác. Trong chi tiết trace, xem `empty_final` trên span gốc của agent. Giá trị `empty_final_notice: true` cho biết Dewee đã tạo thông báo cho câu trả lời rỗng. Kiểm tra trace gửi tin của kênh để xác nhận thông báo đã được gửi.

Trên Telegram, thông báo agent bận, xác nhận dừng hoặc agent không khả dụng dùng ngôn ngữ ứng dụng của người gửi. Trên Bitrix24, Dewee dùng ngôn ngữ tin nhắn đã cấu hình. Hệ thống hỗ trợ tiếng Anh, tiếng Việt và tiếng Trung. Nếu kênh không gửi mã ngôn ngữ hoặc ngôn ngữ không được hỗ trợ, thông báo dùng tiếng Anh.

Để liệt kê các kênh gắn với một agent, dùng `dewee channels list --agent <id-or-key>`. Qua HTTP, gọi `GET /v1/channels/instances?agent_id=<uuid>` với UUID của agent.

## Gửi tin nhắn từ hệ thống khác

Để phần mềm của bạn đăng tin nhắn lên một channel, hãy dùng webhook `message`: nó nhận tên channel, chat ID và nội dung, kèm media tuỳ chọn. Xem [Webhook và MCP](/docs/api/webhooks-and-mcp). Tin nhắn channel đang được đệm và chờ agent xử lý hiện trong **Tin nhắn đang chờ**.
