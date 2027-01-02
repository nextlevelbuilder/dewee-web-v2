---
title: Tool tích hợp, MCP server và hook
description: Bật hoặc tắt tool tích hợp cho workspace, kết nối MCP server và cấp quyền dùng tool, chạy hook theo sự kiện của agent, thiết lập gói runtime và giọng nói.
section: console
order: 7
screens: [tools, mcp-servers, hooks]
updated: 2026-12-30
---

Tool là cách agent hành động: tìm kiếm trên web, đọc file, gọi một API. dewee mặc định từ chối mọi thứ, nên agent chỉ dùng được một tool sau khi bạn cho phép. Trang này nói về ba khu vực quyết định agent được gọi những gì và điều gì chạy quanh các lần gọi đó, cùng hai khu vực **Gói runtime** và **Giọng nói**.

## Ai được dùng

| Khu vực | Khóa quyền |
|---|---|
| Công cụ tích hợp | `settings.manage` |
| Giọng nói (TTS & STT) | `tts.manage` |
| Máy chủ MCP, Hook | `integrations.manage` |
| Gói runtime | `packages.install` |

Chủ workspace và vai trò Admin có sẵn giữ tất cả các khóa này. Cài đặt giọng nói thành văn bản chỉ dành cho quản trị viên workspace. Xem [Thành viên, vai trò và API key](/docs/console/members-roles-and-api-keys).

## Tool tích hợp

Trang **Công cụ tích hợp** (trong menu là **Công cụ có sẵn**) liệt kê các tool đi kèm runtime, nhóm theo danh mục có thể thu gọn. Bạn tìm được theo tên hoặc danh mục. Mỗi dòng cho biết mức rủi ro (**Rủi ro cao**, **Rủi ro trung bình** hoặc **Rủi ro thấp**), thiết lập đang là **Mặc định** hay **Ghi đè** riêng của workspace, và một công tắc để bật tool. Agent chỉ gọi được các tool đang bật ở đây.

Trong dashboard gateway, Browser có nút **Settings** ngay cả khi thiết lập mặc định trống hoặc chỉ có ghi đè của workspace. Dùng biểu mẫu và quyền hiện có để cấu hình [Trình duyệt kết nối](/docs/integrations/chrome-extension).

::shot{id="tools"}

Khi bật một tool có thể sửa tệp, chạy lệnh hoặc dùng secret đã lưu, hộp thoại **Bật {name}?** yêu cầu bạn xác nhận; chọn **Bật công cụ**.

Chọn một tool để mở bảng chi tiết:

- **Quyền truy cập**: công tắc **Đã bật**, và **Đưa về mặc định**, đưa tool về mặc định của runtime và xoá cài đặt của workspace sau khi bạn xác nhận **Hoàn tác ghi đè**.
- **Chi tiết**: danh mục, mức rủi ro, những gì tool yêu cầu và các bí mật cần có.
- **Bí mật**: các bí mật đã lưu. Giá trị bí mật không bao giờ hiển thị.
- **Cấu hình**: cài đặt của tool, nếu có. Một số tool có biểu mẫu riêng, như chuỗi nhà cung cấp của tìm kiếm web hay của tool media; các tool khác có **Nâng cao: sửa dạng JSON** với ô **Cài đặt JSON**. Chọn **Lưu cài đặt** để lưu cho workspace này, hoặc **Xoá cài đặt của workspace** để quay về cài đặt mặc định của runtime mà không đổi trạng thái bật hay tắt của tool.
- **Chi tiết kỹ thuật**: ID công cụ và trạng thái cấu hình.

## MCP server

MCP server bổ sung tool từ bên ngoài dewee, như GitHub hay một hệ thống ticket. Trang **Máy chủ MCP** có hai tab: **Đã cài đặt**, gồm các server của workspace, và **Chợ ứng dụng**, hiện chưa kết nối danh mục nào nên gợi ý bạn thêm server tuỳ chỉnh. Server đã kết nối vẫn chưa dùng được cho tới khi bạn cấp quyền cho agent.

::shot{id="mcp-servers"}

Server gắn nhãn **Tích hợp sẵn** hoặc **Toàn hệ thống** được quản lý bên ngoài workspace: bạn mở và kiểm tra được, nhưng chỉ người vận hành mới thay đổi được.

### Thêm server

1. Chọn **Thêm máy chủ tuỳ chỉnh**.
2. Nhập **Tên** (chữ thường, chữ số và dấu gạch ngang) và, nếu muốn, **Tên hiển thị**.
3. Chọn **Giao thức**. **stdio** chạy một **Lệnh** kèm **Đối số**, **Biến môi trường** và **Biến môi trường bí mật**. **Streamable HTTP** và **SSE** cần **URL** và **Header**.
4. Nếu muốn, đặt **Tiền tố công cụ** và **Thời gian chờ (giây)** từ 1 đến 600, và giữ công tắc **Đã bật**.
5. Với Streamable HTTP và SSE, chọn cách **Xác thực**: **API key và header** gửi một key và header cố định với mọi yêu cầu; **OAuth** đăng nhập qua nhà cung cấp uỷ quyền của server. Với OAuth, giữ **Chế độ đăng ký** ở **Tự động (Khuyến nghị)** trừ khi server yêu cầu khác, và thêm **Client ID**, **Client secret** hoặc **Phạm vi yêu cầu** nếu server cần.
6. Khi hộp thoại có nút **Kiểm tra kết nối**, bạn có thể kiểm tra server trước khi lưu, rồi chọn **Thêm máy chủ**.

Trang của server sẽ mở ra. Nếu server dùng OAuth, trang mở ở tab **Thông tin xác thực**: chọn **Xác thực** và hoàn tất đăng nhập với nhà cung cấp. Giá trị header và biến bí mật được che sau khi lưu.

Từ Gateway v3.68.0: trên bản Standard chạy Linux có Landlock, mỗi server stdio chạy trong sandbox riêng và không còn đọc được thư mục dữ liệu của gateway hay ghi vào thư mục home. Xem [Lượt chạy Claude CLI và MCP server stdio](/docs/security/overview#lượt-chạy-claude-cli-và-mcp-server-stdio) để biết những gì thay đổi.

### Các tab của server

- **Tổng quan**: trạng thái, thông tin kết nối và cách xác thực. Chọn **Kiểm tra kết nối** để kiểm tra cấu hình đã lưu và tìm các tool của server. Một banner báo khi server đang tắt, lần kiểm tra gần nhất thất bại hoặc uỷ quyền OAuth đã hết hạn; trường hợp cuối có nút **Uỷ quyền lại**.
- **Công cụ**: mọi tool tìm thấy và ai được gọi chúng. Khi chưa được cấp quyền, tool ở trạng thái **Bị chặn**. Với mỗi tool, chọn **Cho phép** hoặc **Chặn** cho từng đối tượng được cấp quyền, hoặc **Cho phép agent** để cấp riêng tool đó cho một agent. **Ngữ cảnh an toàn** phê duyệt một tool chỉ đọc mà agent được chạy trước khi lập kế hoạch công việc, ví dụ để nạp quy tắc hoặc playbook; đổi endpoint, lệnh, biến môi trường hoặc header của server sẽ xoá các phê duyệt này. Nếu chưa có tool nào, hãy chạy kiểm tra kết nối trước.
- **Quyền truy cập**: cấp **Dùng** cho agent, **Dùng**, **Chỉnh sửa** hoặc **Quản lý** cho người. Quyền **Chỉnh sửa** (tên hiển thị và thời gian chờ) và **Quản lý** (thêm bật/tắt và xoá) của một người có hiệu lực khi họ sửa server qua runtime bằng API key của chính họ, ví dụ `dewee mcp update`. Mỗi quyền cấp hiện các tool mà nó cho phép. **Cấp quyền cho một nhóm** cấp quyền cho mọi agent hiện có trong nhóm; agent được thêm sau cần được cấp quyền riêng. Quyền cấp theo kênh hoặc nhóm chat ở nơi khác được liệt kê trong **Quyền theo kênh và nhóm chat** để bạn thu hồi. Xem [Cấp quyền theo tài nguyên](/docs/security/access-grants).
- **Thông tin xác thực**: API key, header và biến môi trường của workspace, hoặc với server OAuth là trạng thái uỷ quyền cùng các nút **Xác thực**, **Xác thực lại** và **Ngắt kết nối**. Mọi agent đều dùng thông tin xác thực này của workspace; chưa có thông tin xác thực riêng cho từng agent. Server stdio dùng thông tin xác thực từ biến môi trường, không dùng OAuth.
- **Cấu hình**: sửa **Hồ sơ** và **Kết nối**, tắt server, hoặc **Xoá máy chủ** trong **Vùng nguy hiểm**. Xoá sẽ gỡ server cùng mọi quyền đã cấp.
- **Hoạt động**: các thay đổi về cấu hình, quyền truy cập và thông tin xác thực của server.

Bạn thu hồi quyền trong tab **Quyền truy cập**. Tắt một server sẽ giữ nguyên cấu hình nhưng agent không dùng được nữa.

### Nguồn của danh sách công cụ

Từ Gateway v3.68.0, khi bật feature flag `mcp_reported_tools` (mặc định tắt; xem [feature flag](/docs/runtime/environment-variables#mcp-server)).

Khi bật flag, tab **Công cụ** và hộp thoại công cụ trên dashboard của gateway không còn kết nối tới server mỗi lần mở. Chúng hiện danh sách công cụ gateway thấy gần nhất, kèm thời điểm: lấy từ kết nối dùng chung đang chạy của runtime nếu có (nguồn `runtime`), nếu không thì từ lần kiểm tra kết nối thành công gần nhất của server (nguồn `last_test`). **Kiểm tra kết nối** và **Liệt kê từ máy chủ** vẫn kết nối tới server.

- Server chưa từng được kiểm tra, hoặc đã thay đổi sau lần kiểm tra thành công gần nhất, chưa có danh sách (`not_tested`). Mọi thay đổi của server, kể cả thông tin xác thực OAuth mới, đều xoá danh sách đã ghi. Để ghi danh sách mới, chạy **Kiểm tra kết nối** trên server đã lưu, hoặc `dewee mcp test <server>` (`dewee mcp oauth test <server>` với server OAuth).
- Server dùng thông tin xác thực riêng của từng người không có một danh sách chung và không bao giờ được ghi lại (`user_credentials`).
- Mô tả là nội dung do server viết, cắt ở 1.024 ký tự, đã gỡ thông tin xác thực và thay liên kết bằng `[link]`. Giữ tối đa 500 công cụ, và danh sách không bao giờ chứa URL, header hay thông tin xác thực của server.

`dewee mcp tools <server>` (xem [tham chiếu CLI](/docs/runtime/cli#dewee-mcp)) và công cụ Workspace MCP `mcp_server_tools` đọc cùng danh sách này; công cụ này không có trong danh mục khi flag tắt, và trả về `FEATURE_DISABLED` nếu flag bị tắt sau khi gateway đã khởi động. Khi flag tắt, mọi nơi liệt kê công cụ trực tiếp như trước.

### Xác nhận đăng nhập dùng chung cho cả server

Từ Gateway v3.68.0, khi bật feature flag `mcp_shared_oauth_confirm` (mặc định tắt).

Đăng nhập OAuth dùng chung cho cả server, bắt đầu từ dashboard, CLI hoặc API, kết thúc trong trình duyệt, và gateway không biết ai đang cầm trình duyệt đó. Khi bật flag, lượt đăng nhập được giữ lại thay vì lưu ngay, nên một liên kết uỷ quyền bị chuyển tiếp không còn kết nối được tài khoản của người khác cho cả workspace:

- Chỉ thông tin xác thực chứng minh được bạn là ai mới bắt đầu được lượt đăng nhập: API key cá nhân của chính bạn, hoặc phiên đăng nhập ứng dụng Dewee của bạn. Lượt bắt đầu bằng gateway token dùng chung hoặc thông tin xác thực chỉ tự khai user bị từ chối với `oauth_confirm_identity_required`. Người bắt đầu không phải chủ workspace hoặc quản trị viên bị từ chối với `oauth_confirm_role_required`.
- Sau bước đăng nhập ở nhà cung cấp, trang cho biết tài khoản nào đã đăng nhập và chưa có gì được kết nối. Server giữ nguyên thông tin xác thực và trạng thái hiện tại, và hiện lượt đăng nhập đang chờ bên cạnh: tài khoản, phạm vi quyền, người bắt đầu và thời điểm hết hạn. Tài khoản được đánh dấu chưa xác minh, trừ khi nhà cung cấp đã xác minh địa chỉ email.
- Chỉ người đã bắt đầu, khi vẫn là chủ workspace hoặc quản trị viên, mới xác nhận được: **Xác nhận đăng nhập** trong bảng OAuth, hoặc `dewee mcp oauth confirm <server>` (chỉ người dùng thực hiện được: agent bị từ chối với `PERMISSION_DENIED`). **Huỷ đăng nhập** hoặc `dewee mcp oauth cancel <server>` sẽ bỏ lượt đó; CLI hỏi lại trước, và cần `--force` khi không có terminal.
- Lượt đăng nhập đang chờ bị bỏ sau 10 phút, khi huỷ, khi có lượt đăng nhập mới, khi ngắt kết nối, khi endpoint của server đổi, hoặc khi xác nhận thất bại. Khi đó token của nó được thu hồi ở nhà cung cấp nếu nhà cung cấp hỗ trợ.

Đăng nhập cá nhân và đăng nhập gia hạn từ chat không bị ảnh hưởng. Khi bật flag này hoặc `mcp_shared_oauth_handoff`, việc bắt đầu một lượt đăng nhập mới cho cả server cũng huỷ lượt cũ: hoàn tất liên kết cũ sẽ nhận `oauth_flow_superseded`.

### Phê duyệt thao tác trên MCP bên ngoài

Từ Gateway v3.66.0, công tắc `mcp_tool_oversight` (`DEWEE_MCP_TOOL_OVERSIGHT_ENABLED=1`) áp dụng quy tắc giám sát của agent cho công cụ MCP bên ngoài. Công tắc mặc định tắt. Hãy xem lại các quy tắc có phạm vi rộng trước khi bật. Khi một thao tác cần phê duyệt, kiểm tra đúng nội dung thao tác trong hộp thư phê duyệt trước khi agent tiếp tục. Thao tác đã thay đổi cần được duyệt riêng. Nếu thao tác bị gián đoạn và chưa rõ kết quả, hãy kiểm tra dịch vụ bên ngoài trước khi thử lại.

### Cho agent tải tệp lên công cụ đăng bài

Một số công cụ đăng bài dùng liên kết tải lên tạm thời. Khi bật tải lên cho một server, Gateway giữ liên kết đó và agent gửi tệp trong workspace lên mà không nhìn thấy liên kết. Tính năng tắt ở từng server cho tới khi quản trị viên bật:

```bash
dewee mcp update <server> --file-uploads --upload-host <storage-host>
```

`<storage-host>` là địa chỉ lưu trữ mà dịch vụ đăng bài nhận tệp. Chỉ thêm host thuộc riêng dịch vụ đó, ví dụ tên bucket của họ. Lặp lại `--upload-host` để thêm host khác. Sau đó nhờ agent đăng tệp. Bạn cần bản Gateway đã có tính năng này.

## Kết nối máy chủ MCP từ cuộc trò chuyện

Từ Gateway v3.66.0, bạn có thể nhờ agent kết nối một máy chủ MCP từ xa ngay trong cuộc trò chuyện. Không có gì được cài cho tới khi một người có quyền phê duyệt chấp thuận đúng yêu cầu đó, và khóa không bao giờ được gõ vào chat. Mọi phần của luồng này mặc định đều tắt; chủ workspace hoặc quản trị viên bật những gì workspace cần, theo mục [Thiết lập](#thiết-lập).

### Nhờ agent kết nối một máy chủ

1. Trong chat riêng với agent, chẳng hạn trên Telegram, Discord hay ứng dụng Dewee, gửi URL endpoint của máy chủ và nhờ agent kết nối. Đừng để khóa trong URL: URL chứa tên người dùng, mật khẩu hoặc tham số truy vấn trông giống bí mật sẽ bị từ chối. Từ các kênh chat, bạn chỉ yêu cầu được máy chủ từ xa; máy chủ chạy lệnh cục bộ (stdio) chỉ yêu cầu được từ ứng dụng Dewee.
2. Trước tiên agent kiểm tra xem bạn đã dùng được máy chủ nào có endpoint đó chưa. Nếu có, agent báo lại thay vì yêu cầu lần nữa (xem [Khi bạn đã có máy chủ đó](#khi-bạn-đã-có-máy-chủ-đó)). Nếu chưa, agent mở một yêu cầu cài đặt và báo rằng yêu cầu đang chờ phê duyệt. Hỏi lại cùng máy chủ đó sẽ gộp vào yêu cầu đang mở.
3. Chủ workspace hoặc quản trị viên xem endpoint, phạm vi và agent trong hộp thư phê duyệt. Nếu họ cần thêm thông tin, agent chuyển câu hỏi tới bạn: trả lời trong hộp thư phê duyệt, hoặc hỏi lại agent kèm đủ chi tiết.
4. Sau khi được duyệt, dewee cài máy chủ, cấp quyền cho agent và kiểm tra endpoint, kể cả việc endpoint có cần thông tin xác thực hay không. Agent tiếp tục ngay trong cuộc trò chuyện đó với kết quả.
5. Nếu máy chủ cần khóa hoặc đăng nhập của riêng bạn, agent gửi cho bạn một thẻ. Mở thẻ để nhập khóa trên trang bảo mật, hoặc đăng nhập với nhà cung cấp khi máy chủ hỗ trợ OAuth. Xong bước đó, agent làm tiếp việc ban đầu với các công cụ của máy chủ.

Mặc định kết nối là cá nhân: của riêng bạn, dùng thông tin xác thực của chính bạn. Chỉ yêu cầu kết nối dùng chung khi cả workspace cần dùng. Máy chủ dùng chung cần khóa hoặc đăng nhập cho cả workspace sẽ do chủ workspace hoặc quản trị viên hoàn tất ở trang của máy chủ, không bao giờ qua chat.

Nếu bạn không đặt tên, yêu cầu được đặt tên theo host của endpoint kèm một mã ngắn, và người duyệt thấy đúng tên cuối cùng đó. Nếu tên đã được dùng, agent sẽ hỏi bạn tên khác. Khi bạn nhờ agent thứ hai kết nối một máy chủ cá nhân bạn đã kết nối từ chat và chưa thay đổi, yêu cầu vẫn qua bước phê duyệt, và người duyệt thấy rằng yêu cầu dùng lại máy chủ của bạn. Khi được duyệt, máy chủ đó cùng khóa bạn đã lưu được cấp cho agent kia; không tạo bản sao.

| Agent báo | Việc cần làm |
|---|---|
| Đã kết nối và sẵn sàng | Tiếp tục; agent dùng công cụ của máy chủ. |
| Cần khóa hoặc đăng nhập của bạn | Mở thẻ và hoàn tất bước đó. |
| Endpoint không phản hồi như một máy chủ MCP | Kiểm tra URL và nhờ chủ workspace hoặc quản trị viên thử kết nối máy chủ. |
| Đã cài nhưng chưa cấp quyền cho agent | Chủ workspace hoặc quản trị viên cấp quyền ở trang máy chủ. Không có gì được cấp tự động. |
| Đang chờ quản trị viên hoàn tất khóa hoặc đăng nhập dùng chung | Chủ workspace hoặc quản trị viên hoàn tất ở trang máy chủ. |
| Tên đã được dùng | Hỏi lại với tên khác. |
| Bạn cần liên kết tài khoản | Liên kết tài khoản chat với người dùng workspace của bạn, rồi hỏi lại từ chat riêng. |
| Không ai phê duyệt được, hoặc tính năng đang tắt | Nhờ chủ workspace hoặc quản trị viên xem [mức sẵn sàng](#kiểm-tra-mức-sẵn-sàng-của-agent). Chưa có yêu cầu nào được gửi. |

### Khi bạn đã có máy chủ đó

Khi bạn hỏi về một máy chủ mình đã dùng được, agent báo lại và cho biết công cụ của máy chủ có dùng được ngay không: sẵn sàng, cần khóa của bạn, cần đăng nhập, kết nối lỗi, hoặc chưa rõ. Trường hợp nào agent cũng không yêu cầu cài lại máy chủ đó.

"Chưa rõ" thường có nghĩa là agent đang ở một lượt tự tiếp tục, chẳng hạn ngay sau khi yêu cầu được duyệt, và lượt đó không mang thông tin xác thực nào của bạn. Hãy tự gửi một tin nhắn mới và nói điều bạn cần: lượt do chính bạn bắt đầu sẽ có những công cụ mà khóa hoặc đăng nhập của bạn mở ra.

Khi kết nối lỗi, agent đã bật **Giải thích và kết nối lại máy chủ** có thể cho bạn biết lý do và kết nối lại (xem [Để agent tự sửa kết nối MCP](#để-agent-tự-sửa-kết-nối-mcp)). Nếu không, nhờ chủ workspace hoặc quản trị viên kiểm tra máy chủ ở trang của nó.

### Nhóm chat, workspace quản trị và các giới hạn khác

- **Nhóm chat.** Thành viên đã liên kết tài khoản chat với một người dùng workspace có thể yêu cầu máy chủ dùng chung trong nhóm. Yêu cầu cá nhân trong nhóm bị từ chối, và agent nhờ bạn gửi yêu cầu trong chat riêng. Agent không bao giờ xin khóa hay đăng nhập trong nhóm: agent cho biết chính bạn, người gửi, đã kết nối thông tin xác thực của mình chưa, và mời bạn làm việc đó trong chat riêng với agent. Với người gửi chưa liên kết, trạng thái là chưa rõ.
- **Workspace quản trị của nền tảng (master workspace).** Ở bản stable, workspace này không cho dùng khóa hay đăng nhập cá nhân, và phần mức sẵn sàng ghi rõ điều đó. Ở bản beta từ Gateway v3.68.0-beta.5, thành viên đã xác minh của master workspace (vai trò thành viên trở lên; người chỉ xem bị từ chối) có thể kết nối khóa hoặc đăng nhập của riêng mình cho máy chủ cá nhân hoặc máy chủ theo từng người ở đó. Việc này chạy với quyền của một thành viên workspace bình thường, không bao giờ với quyền người vận hành nền tảng, và chỉ được xin thông tin xác thực MCP. Vì vậy danh sách thành viên của master workspace quyết định ai được giữ thông tin xác thực MCP cá nhân ở đó: hãy rà lại sau khi nâng cấp, và gỡ hoặc chuyển sang người chỉ xem những ai không nên kết nối tài khoản cá nhân.
- **Ai không bao giờ có công cụ này.** Khách truy cập chat trên website và subagent không bao giờ được dùng yêu cầu cài đặt. Lịch chạy, heartbeat và các lượt chạy khác do gateway tự bắt đầu không mở được yêu cầu, vì trong lượt đó không có ai hỏi.

### Thiết lập

Chủ workspace và quản trị viên bật từng phần riêng:

| Bước | Ở đâu | Ghi chú |
|---|---|---|
| Bật **MCP Install Request** | **Tool tích hợp** | Cho agent mở yêu cầu cài đặt. Công cụ này độc lập với công cụ Human Interaction, nên không bật theo việc hỏi ý kiến, các loại phê duyệt khác hay việc tiếp quản. Cài đặt công cụ của agent vẫn có thể chặn nó. Tắt công cụ này là cách quay lui; các yêu cầu đang mở vẫn duyệt được trong hộp thư phê duyệt. |
| Người duyệt | Thành viên workspace | Yêu cầu cài đặt do chủ workspace và quản trị viên quyết định, không phải người quản lý Human Oversight. Nếu không có ai, agent báo rằng không ai duyệt được và không gửi yêu cầu. Thiết lập gateway [`DEWEE_MCP_INSTALL_MANAGE_GRANT_ENABLED`](/docs/runtime/environment-variables) còn cho thành viên có `integrations.manage` quyết định yêu cầu cho máy chủ từ xa, nhưng không cho máy chủ chạy lệnh cục bộ. Khi đó máy chủ được cài nhưng chưa được cấp quyền cho tới khi chủ workspace hoặc quản trị viên cấp. Chủ workspace hoặc quản trị viên có thể tự duyệt yêu cầu của chính mình; thành viên duyệt bằng quyền `integrations.manage` thì không bao giờ được tự duyệt. |
| **Yêu cầu thông tin xác thực** | Mục **Yêu cầu thông tin xác thực** của agent | Cho agent dùng công cụ Credential Request, công cụ này cũng phải bật trong **Tool tích hợp**. Cả hai công tắc cá nhân bên dưới đều cần nó. |
| **Xin khóa riêng của từng người** (`mcp_user_credential_requests`) | **Kết nối máy chủ MCP từ cuộc trò chuyện** | Sau khi máy chủ cá nhân được kết nối, agent có thể xin khóa riêng của người dùng qua biểu mẫu bảo mật. |
| **Mời từng người đăng nhập** (`mcp_user_oauth_requests`) | **Kết nối máy chủ MCP từ cuộc trò chuyện** | Agent có thể gửi cho người dùng liên kết bảo mật để đăng nhập tài khoản của họ. Cần bật **Xin khóa riêng của từng người**. |
| **Giải thích và kết nối lại máy chủ** (`mcp_connection_tools`) | **Kết nối máy chủ MCP từ cuộc trò chuyện** | Cho agent công cụ `mcp_connections`, công cụ này cũng phải bật trong **Tool tích hợp** với tên MCP Connections. |

**Yêu cầu thông tin xác thực** và **Kết nối máy chủ MCP từ cuộc trò chuyện** nằm ở trang **Tổng quan** của agent trong Runtime Gateway Dashboard. Trong console, chúng nằm ở tab **Phân quyền** của agent, ở bản beta từ Gateway v3.68.0-beta.4. Chỉ chủ workspace hoặc quản trị viên, khi thao tác với tư cách chính mình, mới đổi được; xem [Những cài đặt chỉ người thật được đổi](/docs/console/agents#những-cài-đặt-chỉ-người-thật-được-đổi). Từ CLI:

```bash
dewee agent credential-policy request-credentials <agent> on
dewee agent credential-policy mcp-chat-flag <agent> mcp_user_credential_requests on
dewee agent credential-policy mcp-chat-flag <agent> mcp_user_oauth_requests on
dewee agent credential-policy mcp-chat-flag <agent> mcp_connection_tools on
```

Trên CLI, chỉ các lệnh này đặt được các công tắc: `dewee agent update --other-config-file`, việc tạo hay nhập agent, hoặc khôi phục phiên bản đều giữ nguyên giá trị đã lưu. Tắt một công tắc có hiệu lực ngay với các cuộc trò chuyện đang chạy và huỷ những thẻ đang mở của agent mà công tắc không còn cho phép.

Nếu agent có chính sách yêu cầu thông tin xác thực (`dewee agent credential-policy get <agent>`), mọi thẻ xin khóa hay đăng nhập đều phải theo chính sách đó. Chính sách chỉ nêu tên một số máy chủ MCP sẽ từ chối máy chủ kết nối từ chat cho tới khi chủ workspace hoặc quản trị viên thêm nó bằng `dewee agent credential-policy set`.

### Kiểm tra mức sẵn sàng của agent

Mục **Kết nối máy chủ MCP từ cuộc trò chuyện** có danh sách **Mức sẵn sàng**: mỗi khả năng ở trạng thái **Sẵn sàng** hoặc **Chưa dùng được**, kèm lý do đang chặn. Chủ workspace và quản trị viên xem cùng nội dung này, chỉ đọc, bằng `dewee agent credential-policy mcp-chat-readiness <agent>` (thêm `-o json` khi dùng trong script) và qua công cụ Workspace MCP `agents_mcp_chat_readiness`. Việc xem không thay đổi gì.

| Khả năng | Nhãn trên dashboard | Bị chặn bởi |
|---|---|---|
| `install_request` | Đề nghị kết nối một máy chủ MCP mới | `mcp_install_disabled`, `mcp_install_denied_by_tool_policy`, `no_approver` |
| `personal_key` | Xin khóa riêng của từng người | `request_credentials_disabled`, `request_credentials_denied_by_tool_policy`, `credential_requests_off`, `mcp_user_credential_requests_off`, `agent_inactive`, một mã `credential_request_policy_*`, và ở bản stable thêm `master_workspace_personal_credentials_unavailable` |
| `personal_sign_in` | Mời từng người đăng nhập tài khoản của họ | Các lý do của `personal_key` và `mcp_user_oauth_requests_off` |
| `connection_diagnostics` | Giải thích và kết nối lại máy chủ bị lỗi | `mcp_connection_tools_off`, `mcp_connections_disabled`, `mcp_connections_denied_by_tool_policy` |

`unmet_dependencies` liệt kê công tắc đang bật trong khi công tắc mà nó cần lại đang tắt; công tắc đó chưa có tác dụng cho tới khi công tắc kia được bật. Phần này đọc cài đặt công cụ theo provider của chính agent. Danh sách công cụ được phép của một nhóm chat hoặc cluster profile vẫn có thể thu hẹp thêm một lượt chạy cụ thể, và mọi công tắc được kiểm tra lại mỗi lần agent thực hiện.

### Để agent tự sửa kết nối MCP

Từ Gateway v3.66.0, MCP server đã cấp mà tool không tải được sẽ được nêu tên trong prompt của agent kèm lý do, ví dụ phiên đăng nhập đã hết hạn. Bật công tắc **Giải thích và kết nối lại máy chủ** của agent (`mcp_connection_tools`, mặc định tắt; xem [Thiết lập](#thiết-lập)) để agent có công cụ `mcp_connections`:

- `status` liệt kê từng server đã cấp với trạng thái, lý do và bước tiếp theo. Server theo từng người hiện trạng thái của chính bạn, chẳng hạn bạn đã lưu khóa chưa; trong nhóm chat, nó hiện trạng thái của thành viên đang gửi, kèm bước kết nối trong chat riêng.
- `check` kiểm tra lại một server và kết nối lại, để tool của nó quay lại ở tin nhắn kế tiếp.
- Với phiên đăng nhập dùng chung đã hết hạn, agent gửi bạn trang của server, nơi chỉ chủ workspace hoặc quản trị viên gia hạn được, hoặc nhờ chủ workspace hoặc quản trị viên gia hạn ngay từ chat khi tính năng đó được bật (xem [Gia hạn đăng nhập dùng chung từ chat](#gia-hạn-đăng-nhập-dùng-chung-từ-chat)). Đăng nhập riêng từng người đi qua `request_credentials`.

Agent không bao giờ nhận token hay URL xác thực.

### Gia hạn đăng nhập dùng chung từ chat

Từ Gateway v3.68.0, khi bật feature flag `mcp_shared_oauth_handoff` (mặc định tắt).

Khi bật flag, agent đã bật **Yêu cầu thông tin xác thực** có thể nhờ chủ workspace hoặc quản trị viên gia hạn phiên đăng nhập dùng chung đã hết hạn của một máy chủ MCP, thay vì chỉ gửi trang của máy chủ:

- Agent chỉ gửi thẻ cho người đang là chủ workspace hoặc quản trị viên ngay lúc đó và đã liên kết tài khoản chat với tài khoản Dewee. Agent không bao giờ gửi thẻ cho máy chủ theo từng người, hay cho máy chủ mà nó không truy cập được. Trong nhóm chat, thẻ được gửi vào chat riêng của người đó.
- Việc đăng nhập chỉ hoàn tất trong phiên Dewee đã đăng nhập của chính người đó. Người khác mở liên kết bị chuyển tiếp sẽ bị từ chối, và không có gì được lưu.
- Vai trò chủ workspace hoặc quản trị viên, thẻ, các công tắc của agent và flag được kiểm tra lại khi bắt đầu đăng nhập, trước khi lưu, và sau khi máy chủ liệt kê công cụ bằng phiên đăng nhập mới.
- Khi thành công, cuộc trò chuyện tiếp tục với các công cụ của máy chủ.

Tắt flag sẽ từ chối các thẻ đang mở ở lần kiểm tra kế tiếp; thông tin xác thực đã lưu vẫn giữ nguyên.

### Tìm công cụ của máy chủ đã kết nối

Khi agent có hơn 40 công cụ MCP dùng chung (không tính công cụ của máy chủ theo từng người), 40 công cụ đầu vẫn dùng được trực tiếp và agent tìm các công cụ còn lại bằng `mcp_tool_search`. Việc tìm khớp theo việc công cụ làm, tên chính xác của công cụ có hoặc không có tiền tố của máy chủ, và tên máy chủ viết theo bất kỳ kiểu nào (`AnyMD`, `anymd` và `any-md` đều khớp). Phạm vi tìm gồm các công cụ đã cấp cho agent và cho bạn, kể cả công cụ từ máy chủ cá nhân của bạn trong lượt đó. Công cụ chưa được cấp không bao giờ được liệt kê hay đếm, nên "chưa cài" và "bạn chưa được cấp quyền" trông như nhau.

Mỗi kết quả liệt kê tối đa 5 công cụ, hoặc 10 khi liệt kê một máy chủ; agent có thể xin tới 50. Kết quả cũng cho biết `total` khớp được và có bị cắt bớt (`truncated`) không. Để xem mọi công cụ của một máy chủ, nhờ agent liệt kê máy chủ đó: danh sách dài được chia trang, mỗi trang cho `next_offset` của trang kế tiếp, nên một máy chủ có 120 công cụ cần ba trang 50 công cụ. Nếu kết quả bị cắt bớt, hãy thu hẹp yêu cầu hoặc xin trang kế tiếp thay vì lặp lại cùng một lần tìm.

Lần tìm không thấy gì sẽ nêu lý do: máy chủ được nêu tên đã được cấp nhưng không tải được (kèm lý do), máy chủ đã kết nối nhưng không có công cụ khớp, hoặc không có gì khớp. Ở trường hợp cuối, agent liệt kê các máy chủ nó dùng được. Nếu agent có **MCP Install Request**, nó có thể đề nghị kết nối máy chủ mới; nếu không, nó cho biết chủ workspace hoặc quản trị viên có thể bật công cụ đó hoặc thêm máy chủ.

## Hook

Hook chạy handler của riêng bạn khi một sự kiện của agent xảy ra, để cho phép, chặn hoặc bổ sung ngữ cảnh cho bước tiếp theo.

Với `integrations.manage`, bạn xem được mọi hook và các lần chạy của chúng, và chạy thử được; tab **Hoạt động** còn cần quyền đọc sự kiện của workspace. Chỉ chủ workspace hoặc vai trò Admin mới tạo, sửa, bật, tắt và xoá được hook. [Cấp quyền theo tài nguyên](/docs/security/access-grants) trên một hook quyết định hook chạy cho agent nào và ai được sửa hook hoặc trao quyền tiếp cho người khác bằng API key của chính mình, nhưng không bao giờ cho phép sửa hook từ console.

::shot{id="hooks"}

| Sự kiện | Có chặn thao tác không? |
|---|---|
| `user_prompt_submit`, `pre_tool_use`, `subagent_start` | Có: lỗi hoặc quyết định chặn sẽ dừng thao tác |
| `session_start`, `post_tool_use`, `stop`, `subagent_stop` | Không: hook chạy bất đồng bộ |

Danh sách hiển thị trình xử lý, phạm vi, hook có chặn hay không, thời điểm cập nhật và hook đang bật hay tắt. Bạn lọc được theo **Sự kiện**, **Phạm vi** và **Trạng thái**.

Để thêm hook:

1. Chọn **Tạo hook**, đặt tên và chọn **Sự kiện**.
2. Chọn **Trình xử lý**: **Prompt** (một mẫu prompt chạy trên model, cần **Bộ lọc công cụ** hoặc **Điều kiện**), **HTTP** (một URL endpoint http hoặc https kèm header) hoặc **Script** (JavaScript chạy trong sandbox, tối đa 32 KiB).
3. Đặt **Phạm vi** là cả workspace hoặc các agent được chọn, và đặt **Độ ưu tiên**; số nhỏ hơn chạy trước.
4. Đặt **Thời gian chờ** từ 0 đến 10.000 ms, và **Khi quá thời gian** là **Chặn** hoặc **Cho phép**.
5. Chọn **Tạo hook**.

Chọn một hook để mở bảng chi tiết, gồm các tab sau:

- **Cấu hình**: sự kiện, trình xử lý, phạm vi, bộ lọc, điều kiện, thời gian chờ, lần chạy gần nhất và lỗi gần nhất. Giá trị bí mật được che.
- **Quyền truy cập**: với hook chạy cho các agent được chọn, tab liệt kê các agent mà hook chạy cho (**Chạy cho**) và những người có quyền **Chỉnh sửa** hoặc **Quản lý** trên hook. Hook áp dụng cho cả workspace hiện thông báo thay vào đó, vì chỉ quản trị viên workspace mới thay đổi được.
- **Lần chạy**: các lần chạy trước, kèm quyết định và độ trễ.
- **Chạy thử**: dán một sự kiện mẫu và chọn **Chạy thử** để xem kết quả mà không ảnh hưởng tới agent nào.
- **Hoạt động**: các thay đổi cấu hình của hook.

Hook tích hợp sẵn, hook toàn hệ thống và hook lệnh do người vận hành runtime thiết lập chỉ xem được và không có tab **Chạy thử**. Xoá một hook sẽ khiến nó ngừng chạy ngay lập tức.

> [!WARNING]
> Một hook chặn bị lỗi, hoặc hết thời gian chờ khi **Khi quá thời gian** đặt là **Chặn**, sẽ dừng thao tác của agent. Hãy chạy thử trước khi bật hook.

## Gói runtime

Trang **Gói runtime** có bốn tab:

- **Đã cài**: các gói trong hồ sơ runtime của workspace, kèm nút **Yêu cầu gói**. Trang hiện thông báo khi runtime đang lệch so với hồ sơ gói.
- **Kho gói**: workspace chưa có danh mục gói, nên tab này hướng bạn sang yêu cầu một gói theo tên.
- **Chính sách**: chính sách cài gói theo hình thức triển khai của bạn. Trên SaaS dùng chung, người vận hành chọn lọc gói chung cho mọi workspace. Trên Dành riêng và Tại chỗ, runtime của bạn biệt lập, nên người vận hành có thể cài gói trực tiếp vào đó khi giấy phép còn hiệu lực. Ở mọi chế độ, bạn xin gói mới bằng **Yêu cầu gói**: nhập loại, tên gói, phiên bản nếu cần và lý do, rồi chọn **Yêu cầu cài**. Người vận hành sẽ xem xét, và các yêu cầu của bạn cùng tiến độ xét duyệt được liệt kê trên trang.
- **CLI**: **Thông tin xác thực CLI** ghép nối terminal của lập trình viên với runtime của workspace. Chạy lệnh ghép nối hiển thị trên trang, rồi phê duyệt yêu cầu qua **Mở hộp thư ghép nối**.

Chọn một gói đã cài để mở trang của gói, với các tab **Tổng quan**, **Quyền truy cập**, **Lệnh được phép**, **Thông tin xác thực & biến môi trường**, **Phiên bản** và **Hoạt động**. Ở tab **Quyền truy cập**, quản trị viên workspace dùng công tắc **Giới hạn truy cập** để chuyển gói giữa **Mở**, khi mọi agent đều dùng được, và **Giới hạn**, khi chỉ agent được cấp quyền **Dùng** mới chạy được các lệnh của gói; mã nhập gói như một thư viện thì không bị chặn. Gói phát hành trên GitHub hiện thông báo thay vào đó, vì quyền truy cập của chúng được đặt trong runtime. Tab **Lệnh được phép** và **Thông tin xác thực & biến môi trường** cho biết runtime chưa báo các thông tin này cho ứng dụng.

Với agent có quyền truy cập package bị giới hạn, lệnh quá lớn hoặc phức tạp có thể bị từ chối khi runtime không kiểm tra an toàn được. Hãy chia thành các lệnh nhỏ, rõ ràng; xem [Tool và quyền hạn](/vi/docs/concepts/tools-and-permissions) để biết quy tắc thực thi. Việc bị từ chối không khiến lệnh được chạy qua đường khác.

Với package dùng chung trên máy chạy runtime, người vận hành nền tảng có thể xem `dewee packages list`, cài nguồn đã duyệt qua `dewee packages install <source:name>`, kiểm tra bằng `dewee packages verify <source:name>` và xem `dewee packages logs <install-run-id>`. Các tiền tố nguồn gồm `github:`, `apk:`, `pip:` và `npm:`, tùy runtime và phiên bản. `dewee packages remove <source:name>` tác động tới bản cài chung. Trong workspace khách hàng, chọn **Yêu cầu package** và ghi loại, phiên bản, lý do. Việc cài dependency chung của skill cũng cần quyền trên tenant nền tảng.

## Giọng nói (TTS & STT)

Trang **Giọng nói (TTS & STT)** quyết định cách agent nói và nghe trên các kênh thoại, gồm hai tab. Ở tab **Văn bản thành giọng nói**, bạn chọn nhà cung cấp đang dùng (OpenAI, ElevenLabs, Edge, MiniMax hoặc Gemini), **Tự động đọc** (**Tắt**, **Khi người dùng gửi tin nhắn thoại** hoặc **Luôn luôn**), **Số ký tự tối đa** và **Thời gian chờ**, rồi đặt khóa, giọng và mô hình cho từng nhà cung cấp. Thẻ **Thử giọng** kiểm tra kết nối và tạo bản nghe thử với cài đặt đã lưu. Chọn **Lưu** để áp dụng thay đổi trên cả hai tab.

### Chép tin nhắn thoại bằng TinyASR

Trên các bản Gateway có **TinyASR** (beta), workspace chưa cấu hình nhà cung cấp hoặc khóa nhận dạng giọng nói có thể chép tin nhắn thoại ngay trên máy chủ Dewee. Workspace đã cấu hình vẫn giữ nguyên lựa chọn cũ. Mỗi bản ghi dài tối đa **2 phút**, dung lượng tối đa **25 MiB**. Hãy dùng một ngôn ngữ trong mỗi bản ghi, tiếng Việt hoặc tiếng Anh.

Quản trị viên workspace có thể chọn cách xử lý bản ghi trong tab **Giọng nói thành văn bản**.

1. Ở mục **Nhà cung cấp**, chọn **Tích hợp sẵn · TinyASR**. Bạn không cần API key.
2. Ở mục **Ngôn ngữ nói**, chọn **Tự nhận diện tiếng Việt hoặc tiếng Anh** hoặc chọn ngôn ngữ cụ thể. Nếu hệ thống hay nhận nhầm ngôn ngữ của các đoạn ngắn, hãy chọn trực tiếp ngôn ngữ bạn nói.
3. Đặt **Dự phòng** thành **Không có** để chỉ nhận dạng giọng nói trên máy chủ. Nếu bạn chọn nhà cung cấp bên ngoài làm phương án dự phòng, Dewee có thể gửi bản ghi cho họ khi TinyASR gặp lỗi.
4. Chọn **Lưu** rồi gửi thử một tin nhắn thoại ngắn qua [kênh đã kết nối](/vi/docs/integrations/channels). Riêng WhatsApp cần quản trị viên bật thêm tính năng chuyển tin nhắn thoại thành văn bản.

Bạn cũng có thể đính kèm bản ghi trong chat và yêu cầu “Chép lại lời nói trong tệp này”. Agent dùng công cụ `read_audio` ở chế độ chép lời. Khi bạn yêu cầu nhận diện âm thanh hoặc mô tả nhạc, agent dùng nhà cung cấp phân tích âm thanh riêng. Cài đặt giọng nói chỉ áp dụng cho việc chép lời.

Nếu máy chủ chưa hỗ trợ TinyASR, hãy chọn nhà cung cấp đã cấu hình như Soniox hoặc ElevenLabs. Với bản ghi cần phân biệt người nói hoặc thường xuyên chuyển ngôn ngữ, hãy chọn Soniox và bật các tùy chọn tương ứng. Dewee lưu API key dưới dạng mã hóa và chỉ cho phép thay thế.

Để áp dụng cùng cài đặt cho TinyASR từ CLI và kiểm tra kết quả, chạy hai lệnh sau trong workspace.

```sh
dewee stt config set --provider tinyasr --tinyasr-language auto --fallback ''
dewee stt config get
```

### Soạn tin nhắn bằng giọng nói trong trình duyệt

Nếu trình duyệt hỗ trợ, hãy chọn **Nhập bằng giọng nói trên thiết bị** (beta) trong ô chat. Chọn tiếng Việt hoặc tiếng Anh, bấm **Bắt đầu đọc** và cho phép dùng micrô. Lần đầu trình duyệt tải khoảng 38 MB từ GitHub. Bạn có thể đọc tối đa hai phút và sửa bản nháp trước khi gửi.

Khi bạn đọc để soạn tin, âm thanh chỉ ở trên thiết bị và văn bản được chèn vào bản nháp. Nút **Ghi âm tin nhắn thoại** đính kèm tệp âm thanh. Nhà cung cấp đã chọn trong workspace chỉ xử lý việc chép lời trên máy chủ.

## Liên quan

- [Tool và quyền hạn](/docs/concepts/tools-and-permissions)
- [Hook](/docs/concepts/hooks)
- [Webhook và MCP](/docs/api/webhooks-and-mcp)
- [Agent](/docs/console/agents)
- [Hỗ trợ và thanh toán](/docs/console/support-and-billing)
