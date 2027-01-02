---
title: Kênh, ghép nối và danh bạ
description: Kết nối nền tảng nhắn tin với agent, quyết định ai được trò chuyện với agent, phê duyệt người gửi mới trong hộp ghép nối, quản lý danh bạ và tin nhắn chờ.
section: console
order: 9
screens: [channels, connectivity, contacts, pending-messages]
updated: 2027-01-02
---

Kênh đưa agent tới đúng nơi khách hàng và đồng nghiệp của bạn đang trò chuyện: Telegram, Zalo, Slack và các ứng dụng nhắn tin khác. Trang này nói về bốn khu vực trong nhóm **Kết nối** của menu: **Kênh**, nơi bạn kết nối nền tảng, **Hộp ghép nối**, nơi bạn phê duyệt người gửi mới, **Danh bạ**, nơi bạn xem ai đã nhắn tới, và **Tin nhắn đang chờ**, nơi các tin nhắn đang xếp hàng.

## Ai được dùng

| Khu vực | Khoá quyền |
|---|---|
| Kênh, Hộp ghép nối, Tin nhắn đang chờ | `integrations.manage` |
| Danh bạ | `contacts.manage` |

Để thay đổi chính sách ghép nối, bạn còn cần là chủ workspace hoặc admin. Xem [Thành viên, vai trò và API key](/docs/console/members-roles-and-api-keys).

> [!NOTE]
> Trên bản AaaS, kênh cần gói Annual. Nếu chưa có, trang hiển thị **Kênh nhắn tin đang bị khoá**; hãy nhờ chủ workspace đăng ký trong [Hỗ trợ và thanh toán](/docs/console/support-and-billing). Với Tự cài đặt, để kết nối kênh bạn cần license key do chủ workspace hoặc admin kích hoạt trong **Quản trị › License**; xem [Tự cài đặt dewee](/docs/get-started/self-install).

## Kênh

Danh sách hiển thị từng kênh kèm nền tảng, trạng thái, trạng thái truy cập và **Agent phụ trách**. Trạng thái truy cập là **Đã kết nối**, **Chờ cấp quyền**, **Đã lưu thông tin xác thực** hoặc **Chưa có thông tin xác thực**. Bạn tìm bằng ô **Tìm kênh**, lọc theo **Nền tảng** hoặc **Trạng thái**, và chọn **Cấu hình** trên một dòng để mở kênh. Dòng của Zalo OA có nút **Kết nối** hoặc **Kết nối lại** thay vào đó.

::shot{id="channels"}

Các nền tảng được hỗ trợ gồm Telegram, Discord, Slack, WhatsApp, Zalo OA, Zalo Bot, Zalo Personal, Feishu/Lark và Bitrix24.

Để kết nối một kênh:

1. Chọn **Kênh mới**.
2. Ở tab **Chung**, nhập **Tên nội bộ** (slug viết thường), **Tên hiển thị**, **Nền tảng** và **Agent sở hữu**, tức agent sẽ trả lời tin nhắn. Công tắc **Bật** quyết định kênh có xử lý tin nhắn hay không.
3. Ở tab **Thông tin xác thực**, dán token của nền tảng, ví dụ bot token lấy từ BotFather với Telegram. Giá trị được lưu ở dạng mã hoá và không hiển thị lại; để trống một trường đã lưu nếu muốn giữ nguyên.
4. Ở tab **Định danh & chính sách**, đặt **Chính sách DM**, **Chính sách nhóm** và **Yêu cầu nhắc tên trong nhóm**. Các tuỳ chọn của nền tảng như mạng, giới hạn và stream nằm ở tab **Nâng cao**.
5. Chọn **Kết nối kênh**. Với Zalo OA, nút này là **Tạo & tiếp tục thiết lập**: đăng ký Callback URL và Webhook URL được tạo sẵn trong Zalo, dán webhook secret, rồi cấp quyền cho Official Account.

Feishu/Lark ở chế độ webhook nhận sự kiện qua chính địa chỉ của gateway. Chỉ workspace master mới đặt được **Đường dẫn webhook** riêng, **Cổng webhook** riêng hoặc **Tên miền** tùy chỉnh; các workspace khác không đặt được những trường này và dùng `/feishu/events` trên địa chỉ chính với domain Lark hoặc Feishu có sẵn. Mỗi đường dẫn chỉ một kênh nhận được sự kiện, vì vậy trên gateway dùng chung, các kênh Feishu ngoài workspace master nên dùng chế độ WebSocket (mặc định).

Webhook Feishu đang bật không thể dùng đích đã được một kênh đang bật khác hoặc một kênh cấu hình bằng file đang hoạt động giữ. Khi xung đột, hệ thống trả HTTP 409 / `ALREADY_EXISTS`: hãy dùng WebSocket hoặc nhờ người vận hành cấp đích còn trống. Kênh đã tắt không giữ đích; các chỉnh sửa khác vẫn được phép nếu giữ nguyên đích đang dùng. Kiểm tra khi lưu chỉ điều phối trong một tiến trình gateway; kiểm tra khi khởi động vẫn cần thiết giữa các replica.

**Chính sách DM** có các lựa chọn **Yêu cầu ghép nối**, **Mở**, **Chỉ danh sách cho phép** và **Tắt**. **Chính sách nhóm** có **Cần phê duyệt ghép nối**, **Mở**, **Chỉ danh sách cho phép** và **Tắt**. Ở hầu hết nền tảng, cả hai mặc định là ghép nối; Zalo Personal mặc định là **Chỉ danh sách cho phép**. **Yêu cầu nhắc tên trong nhóm** mặc định được bật. **Cập nhật trạng thái task** quyết định cách tiến độ task được gửi tới kênh: **Kế thừa từ agent hoặc workspace**, **Tắt**, **Tiến độ**, **Hoàn tất** hoặc **Cả hai**.

### Các tab của kênh

Mở một kênh để xem mọi tab của nó. **Người quản lý**, **Ngữ cảnh** và **Bộ nhớ thụ động** yêu cầu bạn lưu kênh trước, còn **Hoạt động** chỉ xuất hiện với kênh đã lưu.

- **Chung**, **Thông tin xác thực**, **Định danh & chính sách**: các trường thiết lập ở trên. **Định danh & chính sách** còn có liên kết tới **Hộp ghép nối**, nơi xét duyệt yêu cầu ghép nối, và tới **Danh bạ**.
- **Người quản lý**: chọn một nhóm hoặc chủ đề và một thành viên workspace, rồi chọn **Cấp quyền quản lý**. Người quản lý có thể sửa cài đặt kênh và xem hộp thư ghép nối của nhóm họ quản lý.
- **Ngữ cảnh**: các nhóm và chủ đề mà kênh đã ghi nhận. Một nhóm xuất hiện ở đây khi agent được thêm vào nhóm đó.
- **Bộ nhớ thụ động**: cho phép agent học từ hội thoại trên kênh. Bật **Bật bộ nhớ thụ động**, vốn mặc định tắt. Hãy để **Chế độ xét duyệt** ở **Xét duyệt thủ công** để bạn tự xét duyệt từng mục được trích xuất, hoặc chọn **Tự động lưu**. Bạn cũng đặt được chu kỳ quét, các giới hạn, **Loại thông tin cần ghi nhớ** và **Loại trừ**, rồi chọn **Lưu cài đặt bộ nhớ**. **Chạy trích xuất** bắt đầu một lượt quét ngay. Xem [Bộ nhớ, kho tri thức và lưu trữ](/docs/console/memory-and-knowledge).
- **Gửi phản hồi**: ghi đè cách kênh này gửi phản hồi. **Gửi tin tự nhiên** là công tắc cấp kênh cho mọi ghi đè trong tab này; chọn một ghi đè khi công tắc đang theo workspace sẽ bật nó cho kênh. Đặt **Xác nhận nhanh** (**Do mô hình tạo**, **Do sidecar tạo**, **Mẫu cố định** hoặc **Tắt**), **Phản hồi trung gian** trong lúc agent dùng công cụ, và **Tách phản hồi cuối** cho câu trả lời dài. Mục nào để **Mặc định của workspace** sẽ theo cài đặt của agent và workspace. **Tinh chỉnh model và kích thước** đặt provider, model và giới hạn kích thước tuỳ chọn cho xác nhận nhanh và cập nhật tiến độ.
- **Nâng cao**: các cài đặt còn lại của nền tảng, chia thành **Mạng**, **Giới hạn**, **Stream**, **Hành vi**, **Kiểm tra danh tính đầu vào**, **Theo dõi server** và **Tích hợp**. Chỉ những nhóm nền tảng hỗ trợ mới hiện ra. Channel mới bắt đầu với các giá trị đang hiển thị. Với channel đã lưu, cài đặt bạn chưa từng đổi hiện đúng cách nền tảng hoạt động khi không có nó, và **Đặt lại mặc định** xoá giá trị riêng của channel. Các cài đặt trỏ tới máy chủ hoặc công cụ MCP cho chọn trong các máy chủ đang bật ở **Năng lực › MCP**; nếu không liệt kê được công cụ của máy chủ, bạn có thể nhập tên công cụ. Bot API server tuỳ chỉnh và proxy của Telegram, cổng và đường dẫn webhook của Feishu, cùng tên miền Feishu khác Lark hoặc Feishu do người vận hành nền tảng đặt, không đặt ở đây.
- **Hoạt động**: runtime chưa báo cáo hoạt động theo từng kênh. Dùng [Trace](/docs/console/monitoring) để theo dõi hội thoại.

Chọn **Lưu thay đổi** để lưu kênh. Tắt **Bật** sẽ giữ nguyên cấu hình nhưng kênh ngừng xử lý tin nhắn. **Xoá kênh** thì không hoàn tác được.

Để thêm writer trong nhóm Telegram, hãy trả lời tin nhắn của người đó trong nhóm bằng `/addwriter`. Một writer hiện có của nhóm có thể thêm người khác; quyền đầu tiên chỉ được khởi tạo khi nhóm chưa có quy tắc writer nào. Người quản lý có thẩm quyền cũng có thể cấp quyền qua tab **Người quản lý**. Khi thêm writer, hệ thống kiểm tra quyền hiện tại, kể cả ngay sau khi nhóm được nâng cấp; tin nhắn ẩn danh hoặc gửi dưới danh nghĩa kênh không thể cấp quyền, và các lượt từ chối tường minh vẫn có hiệu lực. Nếu bị từ chối, hãy nhờ người quản lý có quyền kiểm tra. Lỗi lưu trữ không xác nhận cấp quyền thành công: hãy kiểm tra kết quả trước khi thử lại.

> [!WARNING]
> Zalo Personal dùng giao thức không chính thức, nên tài khoản Zalo đăng nhập vào đó có thể bị khoá hoặc cấm. Hãy ưu tiên Zalo OA hoặc Zalo Bot khi có thể.

Người vận hành cũng có thể liệt kê, kiểm tra, thêm hoặc xóa writer nhóm qua [CLI channel writers](/docs/runtime/cli). Các thao tác này còn có qua [API channel writer](/docs/api/overview).

Qua [Workspace MCP](/docs/api/workspace-mcp), dùng `channels_writers_read` với `groups`, `list` hoặc `test` và `channels_writers_write` với `add` hoặc `remove`. Theo chính sách mặc định, cả hai công cụ đều cần phê duyệt. Hãy dùng phạm vi nhóm trả về khi chọn nhóm.

Với `dewee channels writers`, dùng `groups <instance-id>` để xem nhóm và số writer, `list <instance-id> --group <scope>` để xem writer, hoặc `test <instance-id> --group <scope> --user <id>` để kiểm tra một người. Thêm bằng `add <instance-id> --group <scope> --user <id>` (có thể thêm `--display-name`, `--username` hoặc `--dry-run`); xóa với cùng cờ nhóm và người dùng cùng `--yes` hoặc `--dry-run`. Lệnh xóa không hỏi lại. Phạm vi là `group:<channel>:<chatId>`, hoặc `guild:<guildId>:*` cho Discord. Mọi lệnh hỗ trợ `-o json`; danh sách writer trống trả `[]`, còn kết quả kiểm tra có `allowed` và `reason`.

Thêm hoặc xóa cần quyền admin. Mã thoát 2 nghĩa là dữ liệu không hợp lệ, 4 là không đủ quyền, 5 là không tìm thấy instance hoặc writer, và 6 là lệnh xóa sẽ xóa writer cuối cùng của nhóm. Xem liên kết API ở trên để biết các trường phản hồi khi thay đổi và lỗi HTTP.

### Thiết lập kênh và duyệt ký ức (beta)

Chủ sở hữu và quản trị viên workspace có quyền quản lý kênh có thể dùng các mục sau trong bảng điều khiển beta.

- **Telegram**. Trong **Định danh & chính sách → Nhóm và chủ đề Telegram**, thêm nhóm bằng ID âm của nhóm. Với diễn đàn, chọn nhóm rồi nhập ID dương của chủ đề và chọn **Thêm chủ đề**. Thiết lập riêng của chủ đề được ưu tiên trước thiết lập của nhóm, rồi đến mặc định cho tất cả nhóm và cuối cùng là chính sách kênh. Chọn **Kế thừa thiết lập** để dùng quy tắc cấp trên. Lưu kênh và thử gửi một tin nhắn trong chủ đề.
- **Bitrix24 Cloud**. Trong **Định danh & chính sách**, chọn cổng có sẵn hoặc **Thêm cổng**. Nhập tên cổng, tên miền, ID ứng dụng và khóa bí mật. Chọn **Tạo cổng**, sao chép URL cài đặt vào ứng dụng Bitrix24 rồi cài đặt. Quay lại, chọn **Làm mới**, kiểm tra trạng thái **Đã cài đặt** và lưu kênh. Việc thêm hoặc xóa cổng có hiệu lực ngay. Nếu kênh vẫn dùng cổng, hãy chọn cổng khác và lưu trước khi xóa. Người vận hành quản lý các cổng có tên miền riêng.
- **Bộ nhớ thụ động**. Trong **Ký ức chờ duyệt**, chọn **Duyệt** để lưu một đề xuất hoặc **Từ chối** để bỏ qua. **Xóa** sẽ xóa cả đề xuất lẫn ký ức liên quan. Kiểm tra nội dung trước khi xác nhận. Mỗi lần danh sách hiển thị tối đa 100 mục và tự cập nhật khi bạn duyệt.

## Hộp ghép nối

Khi bật ghép nối, một người gửi lạ nhắn trực tiếp cho agent sẽ nhận một mã ngắn thay vì câu trả lời. Yêu cầu nằm trong hộp cho tới khi bạn quyết định hoặc khi nó hết hạn.

::shot{id="connectivity"}

1. Trong **Yêu cầu đang chờ**, kiểm tra các cột **Mã**, **Kênh**, **Người gửi**, **Agent** và **Hết hạn**.
2. Chọn **Phê duyệt** để cho người gửi trò chuyện với agent, hoặc **Từ chối** để từ chối.
3. Muốn ngắt kết nối một người sau này, tìm họ trong **Người gửi đã kết nối**, chọn **Thu hồi**, rồi **Thu hồi quyền truy cập**. Họ phải yêu cầu ghép nối lại trước khi agent trả lời trực tiếp.

Nút **Phê duyệt** bị tắt khi yêu cầu không thể phê duyệt tại đây, và khi rê chuột lên nút bạn sẽ thấy lý do:

- Kênh của yêu cầu không còn tồn tại trong workspace, đã bị đổi tên hoặc đang tắt. Hãy sửa kênh, rồi nhờ người gửi nhắn lại để nhận mã mới.
- Agent của kênh đã bị xoá, nên tin nhắn được phê duyệt sẽ không có nơi nhận. Hãy gán agent cho kênh trước.
- Mã đã hết hạn. Người gửi cần một mã mới.
- Yêu cầu đến từ một phiên trình duyệt. Chỉ người vận hành gateway mới phê duyệt được loại này.

Lúc bạn chọn **Phê duyệt**, hệ thống kiểm tra lại kênh một lần nữa, nên yêu cầu nào đã thay đổi trong lúc đó sẽ bị từ chối và vẫn nằm trong danh sách. Bạn vẫn luôn có thể **Từ chối** mọi yêu cầu.

**Chính sách ghép nối** quyết định một lượt phê duyệt mới có hiệu lực bao lâu. Trong **Phạm vi**, chọn **Workspace** cho cả workspace hoặc **Theo kênh** cho một kênh. Thẻ chính sách cho biết chính sách đang áp dụng và nguồn của nó.

- Đặt **Thời hạn** theo số ngày, hoặc bật **Không hết hạn**, rồi chọn **Lưu chính sách**.
- Với một kênh, chọn **Dùng chính sách của workspace** hoặc **Ghi đè cho kênh này**.
- Ở phạm vi workspace, **Đặt lại về mặc định của nền tảng** gỡ bỏ chính sách của workspace.

Chính sách mới chỉ áp dụng cho các lượt phê duyệt sau này; người gửi đã ghép nối vẫn giữ thời hạn cũ.

Nếu lỗi dịch vụ tạm thời ngăn kiểm tra phê duyệt nhóm Telegram đã có, hãy gửi lại cùng tin nhắn sau khi dịch vụ phục hồi; không cần ghép nối lại. Nhóm chưa từng được ghép nối hoặc có phê duyệt đã hết hạn vẫn theo quy trình ghép nối thông thường. Forum topic dùng phê duyệt của nhóm.

## Danh bạ

**Danh bạ** liệt kê mọi người mà các kênh của bạn đã nhận tin nhắn, với **Tên**, **Nền tảng**, **ID người gửi**, **Kênh**, **Trạng thái** (**Đã liên kết** hoặc **Chưa xác minh**), **Lần cuối hoạt động** và **Loại**. Bạn tìm bằng ô **Tìm theo tên hoặc ID người gửi…**, lọc theo **Nền tảng** hoặc **Loại liên hệ**, và dùng **Làm mới** để tải lại.

::shot{id="contacts"}

Một người thường nhắn tới từ nhiều ứng dụng. Để gộp các danh tính của họ:

1. Đánh dấu các liên hệ thuộc về cùng một người, rồi chọn **Gộp mục đã chọn**.
2. Trong **Gộp danh tính**, ở mục **Gộp vào**, chọn **Một người đã có** rồi chọn người đó, hoặc nhập **ID người**. Hoặc chọn **Một tên mới** và nhập **Tên mới**.
3. Chọn **Gộp**. Lịch sử tin nhắn được giữ nguyên.

Muốn tách ra lại, đánh dấu các liên hệ đó và chọn **Bỏ gộp mục đã chọn**, hoặc chọn **Tách** trên một dòng đã liên kết.

Mỗi yêu cầu gộp hoặc tách nhận tối đa 500 ID, tính cả ID trùng lặp. Với lựa chọn lớn hơn, hãy gửi nhiều yêu cầu riêng và theo dõi kết quả từng yêu cầu.

## Tin nhắn đang chờ

**Tin nhắn đang chờ** hiển thị các tin nhắn đang chờ agent xử lý, được nhóm theo cuộc hội thoại. Trong nhóm, đây thường là các tin nhắn gửi trong lúc agent chờ được nhắc tên.

::shot{id="pending-messages"}

Chọn một hàng đợi ở bên trái, hoặc tìm bằng ô **Tìm hàng đợi…**, để đọc tin nhắn. Chọn **Gộp bớt** để thu gọn hàng đợi ngay, hoặc **Xoá**, rồi **Xoá tin nhắn**, để xoá chúng. Tin nhắn đã xoá sẽ không bao giờ tới được agent. Trang này cần runtime đang kết nối.

## Liên quan

- [Kênh chat](/docs/integrations/channels)
- [Agent](/docs/console/agents)
- [Bộ nhớ, kho tri thức và lưu trữ](/docs/console/memory-and-knowledge)
- [Chat và phiên hội thoại](/docs/console/chat-and-sessions)
- [Tham chiếu CLI](/docs/runtime/cli)
