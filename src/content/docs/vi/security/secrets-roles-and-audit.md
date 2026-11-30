---
title: Secret, vai trò và nhật ký kiểm toán
description: Cách dewee lưu credential, ai làm được gì trong console và runtime, API key và người gửi qua ứng dụng chat được cấp quyền ra sao, và xem nhật ký ở đâu.
section: security
order: 2
updated: 2026-10-14
---

[Tổng quan bảo mật](/docs/security/overview) nói về các lớp kiểm tra quanh agent. Trang này nói về con người và credential: cái gì được lưu và lưu thế nào, có những vai trò nào, và việc gì để lại dấu vết để bạn xem lại sau.

## Secret được lưu thế nào

| Loại | Cách lưu |
|---|---|
| API key của model provider, key và OAuth token của MCP server, biến môi trường của custom tool, credential cho CLI | AES-256-GCM, khi đã đặt `GOCLAW_ENCRYPTION_KEY` |
| Credential của channel, credential MCP theo người dùng, cookie trình duyệt, SSH key của workstation | AES-256-GCM, khi đã đặt `GOCLAW_ENCRYPTION_KEY` |
| API key | Chỉ lưu hash SHA-256; so sánh trong thời gian không đổi |
| Secret của webhook | Hash SHA-256 để xác minh bên gọi, cùng một bản mã hoá để ký callback gửi đi. Webhook bắt buộc có khoá mã hoá |

Nếu thiếu khoá mã hoá, gateway ghi cảnh báo lúc khởi động và lưu hai dòng đầu ở dạng văn bản thường. `dewee onboard`, `prepare-env.sh` và bộ cài Docker self-hosted đều tự sinh khoá; file `docker-compose.yml` gốc để trống, nên hãy tự đặt nếu bạn dùng trực tiếp file đó.

HTTP API không bao giờ trả về API key của provider đã lưu; nó hiện `***` thay thế. API key và secret của webhook chỉ hiện một lần, lúc bạn tạo. Nếu làm mất, hãy tạo cái mới và thu hồi cái cũ.

### Khi agent xin bạn một credential

Agent được bạn cho phép xin credential không bao giờ bảo bạn dán key vào khung chat. Trong chat của console, agent hiện một form; trên ứng dụng chat, agent gửi một link dùng một lần tới form trong console. Link có hiệu lực 24 giờ và chỉ dùng được bởi người đã yêu cầu. Giá trị được ghi thẳng vào kho mã hoá, agent chỉ biết là đã lưu hay chưa.

Nếu bạn yêu cầu từ một nhóm hoặc một thread, link được gửi cho bạn qua tin nhắn riêng, không bao giờ vào nhóm; nhóm chỉ được báo là đã gửi tin nhắn riêng. Tính năng này hoạt động trên Telegram, Discord và Slack. Nếu bot không nhắn riêng được cho bạn (ví dụ bạn chưa từng bắt đầu chat với bot, hoặc kênh không hỗ trợ tin nhắn riêng), yêu cầu bị huỷ, link bị thu hồi và agent sẽ đề nghị bạn tiếp tục trong chat riêng hoặc trong console. Các lần chạy theo lịch hoặc tự động khác không bao giờ gửi link credential trên ứng dụng chat.

### Đăng nhập MCP cá nhân từ chat

Khi agent cần tài khoản của bạn cho một MCP server dùng danh tính riêng của từng người, thành viên sở hữu phiên chat có thể mở thẻ phê duyệt hoặc liên kết Dewee gửi riêng. Agent phải được phép yêu cầu thông tin xác thực cho server đó và bật `mcp_user_oauth_requests`. Đăng nhập trang Dewee bằng tài khoản workspace, sau đó cấp quyền cho tài khoản của chính bạn tại nhà cung cấp. Quay lại cuộc trò chuyện cũ. Agent sẽ làm mới danh sách tool cho đúng người vừa cấp quyền. Nếu bạn hủy hoặc lượt đăng nhập thất bại hay hết hạn, mở lại thẻ để thử lại. Nếu chính yêu cầu đã hết hạn, hãy nhờ agent tạo yêu cầu mới.

Với kênh chat bên ngoài có hỗ trợ, agent còn cần bật `mcp_user_credential_requests` và người yêu cầu phải liên kết tài khoản workspace.

Liên kết mới trên kênh chat mở `/credential-requests/open#token=…`. Trình duyệt xóa phần sau dấu # khỏi thanh địa chỉ rồi mở biểu mẫu. Liên kết cũ và luồng chuyển tiếp từ chat website vẫn có thể dùng query string. Khi tự host, nâng cấp bảng điều khiển khách hàng trước hoặc cùng lúc với Gateway. Nếu trang cũ không đọc được liên kết, hãy mở lại sau khi nâng cấp. Với tuyến này, chỉ lưu đường dẫn trong access log.

### Cho phép dùng tài khoản dịch vụ trong phạm vi giới hạn

Owner hoặc admin workspace có thể vào **Connections** trên bảng điều khiển khách hàng hoặc **Credentials** trên dashboard runtime để cấp cho thành viên hoặc vai trò quyền dùng tài khoản dịch vụ của một agent. Chọn đúng kho mã hoặc MCP server, thao tác hoặc tên tool được dùng, thao tác cần phê duyệt thêm và thời hạn tối đa 30 ngày. Với yêu cầu trực tiếp, agent ưu tiên thông tin xác thực cá nhân phù hợp. Nếu xác thực thất bại, hãy kết nối lại tài khoản. Quyền dự phòng chỉ áp dụng khi chưa có thông tin xác thực cá nhân phù hợp. Tác vụ theo lịch hoặc được ủy nhiệm dùng quyền riêng của tác vụ.

Khi tự host, ba cờ `GOCLAW_CREDENTIAL_FALLBACK_READ_ENABLED`, `GOCLAW_CREDENTIAL_FALLBACK_WRITE_ENABLED` và `GOCLAW_CREDENTIAL_FALLBACK_EFFECT_ENABLED` lần lượt điều khiển việc xem quyền, sửa quyền và sử dụng quyền lúc chạy. Cả ba mặc định tắt. Mỗi lần đẩy mã bằng Git hoặc thay đổi dữ liệu bằng `gh` đều cần một quản trị viên khác phê duyệt.

Ví dụ, cho phép một thành viên tải thay đổi từ một kho mã trong một ngày:

```bash
dewee cli-credentials fallback-grants create --agent coder --binary git --target github.com/example/project --user <member-id> --operation git.fetch --ttl 24h --yes -o json
```

Dùng `list` hoặc `get <grant-id>` trong cùng nhóm lệnh để kiểm tra. Thu hồi trong console hoặc chạy `dewee cli-credentials fallback-grants revoke <grant-id> --yes` để chặn các lượt dùng tiếp theo. Xem `/v1/credential-fallback-grants` trong [đặc tả OpenAPI của Gateway](/api-docs/openapi.json).

## Vai trò trong workspace trên console

Console có ba vai trò dựng sẵn và bao nhiêu vai trò tuỳ chỉnh cũng được.

| Vai trò | Được làm gì |
|---|---|
| Chủ sở hữu | Mọi thứ, kể cả thanh toán, gắn license và thay đổi các owner và admin khác |
| Quản trị viên | Mọi quyền, nhưng không thay đổi được owner hay admin khác |
| Thành viên | Chỉ những gì vai trò tuỳ chỉnh của họ cho phép |

Vai trò tuỳ chỉnh là một tập các khoá quyền, như `provider.manage`, `agents.manage`, `chat.use`, `observability.read`, `api_keys.manage` hay `billing.manage`. Mỗi vai trò cần ít nhất một quyền, và ngoài owner ra, không ai cấp được quyền mà chính họ không có. Lời mời là đường link dùng một lần, hết hạn sau 7 ngày. Cách quản lý thành viên và vai trò từng bước có trong [Thành viên, vai trò và API key](/docs/console/members-roles-and-api-keys).

## Vai trò trong runtime

Runtime có bốn vai trò riêng, quyết định bên gọi được dùng những phương thức API và WebSocket nào:

- **Owner**: mọi thứ admin làm được, cộng thêm quản lý tenant.
- **Admin**: mọi phương thức, kể cả API key và cấu hình hệ thống.
- **Operator**: quyền đọc và ghi cho công việc hằng ngày, không có thao tác quản trị.
- **Viewer**: chỉ đọc.

Thành viên của tenant được ánh xạ vào các vai trò này: owner và admin thành admin, operator và member thành operator, viewer giữ nguyên viewer. Quyền truy cập từng agent được kiểm tra riêng: agent phải là agent mặc định, do chính bên gọi sở hữu, hoặc đã được chia sẻ cho họ. Với agent dựng sẵn (predefined), bên gọi cũng được dùng nếu một kênh đang bật có tên họ trong danh sách người gửi được phép. Việc kiểm tra áp dụng khi chat qua WebSocket hay HTTP chat API, khi đặt lịch chạy agent, và khi xem hoặc sửa agent. Quyền chia sẻ có bốn mức: use, edit, manage và admin. Muốn sửa file ngữ cảnh của agent thì phải là chủ sở hữu hoặc được chia sẻ ở mức edit, manage hay admin, vì mức use chỉ cho phép chat. Lịch chạy đã tạo không được kiểm tra lại khi đến giờ chạy, nên hãy tắt lịch khi thu hồi quyền chia sẻ mà nó dựa vào. Admin của tenant không bị kiểm tra khi chat và khi gọi các method WebSocket của agent, API key không gắn chủ sở hữu cũng vậy, vì key đó đại diện cho cả tenant. Chat trong ứng dụng tuân theo cùng quy tắc này, với một ngoại lệ: mọi thành viên workspace đều chat được với Super Agent của workspace, vì đó là agent mặc định nhận tin khi chưa chọn agent nào. Mỗi mức chia sẻ mở ra điều gì, cùng các quyền tương ứng trên skill, MCP server, package, provider và hook, được trình bày ở [Cấp quyền theo tài nguyên](/docs/security/access-grants).

## API key

API key dùng để xác thực script, tích hợp và CLI. Mỗi key gắn với một tenant và mang các scope, và vai trò được suy ra từ scope: `operator.admin` cho quyền admin, `operator.write`, `operator.approvals` hoặc `operator.pairing` cho quyền operator, còn `operator.read` cho quyền viewer. Key có `mcp.tools.read` hoặc `mcp.tools.write` chỉ dùng được với endpoint MCP công khai.

Key có thể hết hạn hoặc bị thu hồi bất cứ lúc nào. Key đã thu hồi bị từ chối ngay từ request tiếp theo, và các session WebSocket đang dùng nó bị ngắt. Định dạng, header và ví dụ có trong [Xác thực](/docs/api/authentication).

## Cấp quyền cho người gửi trên ứng dụng chat

Trên ứng dụng chat, tin nhắn riêng mặc định dùng cơ chế ghép cặp. Khi một người mới nhắn cho agent, họ nhận một mã 8 ký tự có hiệu lực 60 phút, và không gì tới được agent cho tới khi admin phê duyệt mã đó, trong **Hộp ghép nối** của console hoặc bằng `dewee pairing approve`. Admin của một workspace chỉ phê duyệt hoặc từ chối được mã thuộc workspace của mình; chủ sở hữu gateway quyết định được mã của mọi workspace. Mỗi tài khoản có tối đa ba mã đang chờ. Bạn có thể chuyển channel sang danh sách cho phép, mở hoàn toàn, hoặc tắt tin nhắn riêng, và trong nhóm chỉ những người được chỉ định mới thay đổi được file hay đặt lại cuộc trò chuyện. Xem [Channel, ghép cặp và danh bạ](/docs/console/channels-and-contacts).

## Nhật ký kiểm toán

- **Nhật ký hoạt động.** Các thay đổi được ghi lại cùng người thực hiện, đối tượng và hành động. Xem trên trang **Hoạt động** của console, bằng `dewee activity list`, hoặc qua `GET /v1/activity`.
- **Hoạt động truy cập.** Mỗi skill, MCP server, package, provider, hook và agent có một luồng ghi lại thay đổi quyền, các lần bị từ chối khi chạy và việc sử dụng. Xem [Cấp quyền theo tài nguyên](/docs/security/access-grants#hoạt-động).
- **Nhật ký API key.** Trang **API key & tài liệu** của console có tab **Nhật ký** cho các key của bạn.
- **Sự kiện bảo mật.** Prompt injection bị phát hiện hoặc bị chặn và tin nhắn bị cắt bớt được ghi thành `security.injection_detected`, `security.injection_blocked` và `security.message_truncated`.
- **Trace.** Mỗi lượt chạy của agent ghi lại các lời gọi model và tool, nên bạn thấy được agent đã làm gì và vì sao. Xem [Tracing](/docs/concepts/tracing).

> [!NOTE]
> Lời gọi tới endpoint MCP công khai được ghi vào log của gateway. Chúng chưa xuất hiện trong phần xem trace.

### Cấu hình thông tin xác thực CLI cho agent

Thiết lập xác thực Git theo phạm vi hoặc CLI Google Workspace trong **CLI Credentials**. Nhập secret qua thẻ thiết lập bảo mật. Agent nhận mã tham chiếu và người dùng phê duyệt việc cấp hoặc sao chép quyền. Đặt `GIT_AUTHOR_NAME`, `GIT_AUTHOR_EMAIL`, `GIT_COMMITTER_NAME` và `GIT_COMMITTER_EMAIL` trên thông tin xác thực Git của agent. Git chạy với thông tin xác thực này bỏ qua cấu hình Git toàn cục hoặc hệ thống và từ chối kho được cấu hình chạy chương trình bên ngoài. Agent không thể sửa trực tiếp thư mục `.git`.

## Xoay vòng và thu hồi

| Credential | Cách thay thế |
|---|---|
| API key | Tạo key mới, chuyển client sang key mới, rồi thu hồi key cũ |
| Secret của webhook | Xoay vòng rồi cập nhật bên gửi ngay: không có thời gian ân hạn, secret cũ hết hiệu lực lập tức |
| API key của provider | Cập nhật trong **Nhà cung cấp & mô hình** rồi kiểm tra lại |
| Gateway token | Đổi `GOCLAW_GATEWAY_TOKEN` và khởi động lại gateway, rồi cập nhật các client đang dùng nó |
| Khoá mã hoá | Đừng đổi tuỳ tiện: secret đã mã hoá bằng khoá cũ không đọc được bằng khoá mới |
