---
title: Tổng quan bảo mật
description: Những gì dewee khoá sẵn theo mặc định, những năng lực của agent còn mở cho tới khi bạn siết lại, và năm lớp kiểm tra giữa một tin nhắn với hệ thống của bạn.
section: security
order: 1
updated: 2026-12-05
---

Trang này viết cho người phải ký duyệt việc dùng dewee: cái gì được bảo vệ ngay từ đầu, cái gì bạn cần tự cấu hình, và mỗi lớp kiểm tra nằm ở đâu. Nội dung mô tả đúng những gì runtime đang làm, kể cả các mặc định còn thoáng. Bản tóm tắt ở mức sản phẩm có tại trang [Bảo mật](/security).

## Tóm tắt nhanh

- **Vòng ngoài đóng theo mặc định.** Không ai gọi được gateway từ máy khác nếu không có token, người lạ không nhắn được cho agent khi chưa được phê duyệt, và endpoint MCP công khai đang tắt.
- **Năng lực của agent bắt đầu ở mức thoáng.** Gateway mới cho agent dùng toàn bộ tool, chạy lệnh mà không hỏi, và sandbox Docker đang tắt. Bạn thu hẹp lại bằng chính sách, cho cả gateway và từng agent.
- **Secret được mã hoá khi đã đặt khoá mã hoá.** Onboarding và bộ cài Docker tự sinh khoá này. API key chỉ được lưu dưới dạng hash.
- **Các tenant được tách biệt trong mọi truy vấn.** Request không có ngữ cảnh tenant sẽ thất bại.

## Đóng theo mặc định

| Phạm vi | Mặc định |
|---|---|
| Truy cập gateway | Bắt buộc có token trên mọi địa chỉ không phải loopback; thiếu token thì gateway không khởi động. Trên loopback cũng vậy khi đặt `GOCLAW_REQUIRE_AUTH=1`, điều cần làm khi có reverse proxy trên cùng máy |
| WebSocket | Frame đầu tiên phải là `connect` đã xác thực; mọi thứ khác bị từ chối |
| Phương thức RPC | Phương thức chưa được phân loại quyền sẽ bị từ chối |
| Tin nhắn riêng trên ứng dụng chat | Người gửi lạ nhận mã ghép nối và chờ được phê duyệt |
| Endpoint MCP công khai | Tắt cho tới khi người vận hành bật |
| Ngữ cảnh tenant | Bắt buộc; thiếu tenant là lỗi, không có giá trị dự phòng |
| Cấp quyền cho CLI có credential | Nếu bước kiểm tra quyền không trả lời trong 2 giây, lệnh bị từ chối |

## Còn mở cho tới khi bạn siết lại

Các mặc định này ưu tiên việc bắt đầu nhanh. Hãy rà lại trước khi agent xử lý dữ liệu thật.

| Thiết lập | Mặc định | Lựa chọn chặt hơn |
|---|---|---|
| Tool profile (`tools.profile`) | `full` | `minimal`, `coding`, `messaging`, cùng danh sách allow và deny |
| Phê duyệt lệnh (`tools.execApproval`) | Chạy không cần hỏi | `ask`: `on-miss` hoặc `always`; `security`: `allowlist` hoặc `deny` |
| Sandbox Docker (`agents.defaults.sandbox.mode`) | `off` | `non-main` hoặc `all` |
| Xử lý prompt injection (`gateway.injection_action`) | `warn` | `block` |
| Web fetch (`tools.web_fetch.policy`) | `allow_all` | `allowlist` |
| Origin của WebSocket (`gateway.allowed_origins`) | Mọi origin khi để trống | Danh sách origin của bạn |
| Nhóm chat (`group_policy`) | `open` với phần lớn loại channel | `allowlist` hoặc `disabled` |
| Danh sách IP cho webhook | Để trống, tức mọi IP | Địa chỉ của bên gửi |
| Quyền dùng provider và package | Mở cho mọi agent của workspace | `restricted`, kèm quyền `use` cho từng agent cần dùng; xem [Cấp quyền theo tài nguyên](/docs/security/access-grants) |

Cách các lớp chính sách tool chồng lên nhau được giải thích trong [Tool và quyền](/docs/concepts/tools-and-permissions).

## Năm lớp kiểm tra

### Transport

Token được so sánh trong thời gian không đổi. Frame WebSocket giới hạn 512 KB và body HTTP giới hạn 1 MB. Request chat bị giới hạn tần suất theo người dùng hoặc IP bằng token bucket, mặc định 20 request mỗi phút, và HTTP API trả về `429` kèm `Retry-After` khi vượt ngưỡng. Lời gọi tool có giới hạn riêng, mặc định 150 lần mỗi giờ cho mỗi session.

### Input

Mọi tin nhắn đến được kiểm tra với sáu mẫu prompt injection, như cố ghi đè chỉ dẫn hay chèn thẻ hệ thống. Hành động xử lý là `log`, `warn`, `block` hoặc `off`; với mặc định `warn`, tin nhắn vẫn tới model và một sự kiện bảo mật được ghi lại. Tin nhắn dài hơn 32.000 ký tự bị cắt bớt, và model được báo điều đó.

### Tool

- **Nhóm lệnh shell bị chặn** gồm bảy loại: thao tác phá huỷ file và ổ đĩa, lệnh hệ thống, fork bomb, thực thi mã từ xa như `curl | sh`, reverse shell và eval injection.
- **Bảo vệ đường dẫn** không cho tool ra khỏi workspace của agent. Danh sách chặn của workspace cũng áp dụng cho đường dẫn đi qua liên kết, nên `list_files` và `search_files` không hiện các liên kết trỏ vào đường dẫn bị chặn.
- **File gửi ra ngoài** qua `message`, `send_file` hoặc `write_file` có gửi kèm tới kênh chat được sao chép ra khỏi tầm với của lượt chạy trước khi gửi. Từ Gateway v3.66.0, file lớn hơn 200 MB, file bị thay đổi trong lúc kiểm tra, hoặc file vượt quá 64 file hay 1 GB đang chờ gửi cho cuộc hội thoại đó sẽ bị từ chối, và lý do trả về dưới dạng kết quả của tool. Chat trên web, CLI và agent con không cần sao chép.
- **Chống SSRF** chặn địa chỉ nội bộ, loopback, link-local, metadata và các dải dành riêng, kể cả địa chỉ IPv4 nằm bên trong địa chỉ IPv6 NAT64 hoặc 6to4. Cơ chế này cũng cố định kết quả DNS và kiểm tra lại mọi lần chuyển hướng.
- **Phê duyệt lệnh** có thể giữ lệnh lại cho tới khi một người phê duyệt.

### Output

Đầu ra của tool được làm sạch trước khi model hay người dùng nhìn thấy. API key của provider, token GitHub và AWS, giá trị bearer, chuỗi kết nối cơ sở dữ liệu, chuỗi hex dài và giá trị thật của các secret của chính gateway được thay bằng `[REDACTED]`, còn IP máy chủ thành `[SERVER_IP]`. Nội dung lấy từ web được bọc trong dấu đánh dấu là không đáng tin cậy.

Việc ẩn credential giữ lại tên trường và cấu trúc xung quanh trong khi thay thế giá trị. JSON hợp lệ, kể cả JSON được tuần tự hóa trong chuỗi, vẫn đọc và phân tích được; các cách đặt tên trường credential phổ biến được xử lý mà không ẩn các mã định danh metadata thông thường. Áp dụng lại cho đầu ra đã an toàn không làm thay đổi kết quả. Xem [Tool và quyền](/docs/concepts/tools-and-permissions) để biết hành vi với đầu ra của tool.

### Cách ly

Mỗi agent làm việc trong workspace riêng, với thư mục con cho từng người dùng. Khi bật sandbox, lệnh chạy trong container Docker có root filesystem chỉ đọc, bỏ mọi capability, không có mạng, và giới hạn 512 MB bộ nhớ, một CPU, 256 tiến trình và 300 giây. Bản thân container gateway chạy dưới người dùng không phải root.

### Chạy lệnh shell trên máy chủ gateway

`tools.exec.tenant_host_policy` (có thể ghi đè bằng biến `GOCLAW_EXEC_TENANT_HOST_POLICY`) áp dụng cho agent của tenant và cả người gọi chỉ có quyền trong một tenant khi chạy agent của workspace chính. Quy tắc này bao gồm phiên khách hàng, API key giới hạn theo tenant, Agent MCP và extension. Phiên có toàn quyền của người vận hành dùng chính sách riêng.

Với `deny`, các lượt chạy này cần dùng Docker sandbox. Với `warn` (mặc định ở v3.65), hệ thống cho chạy lệnh đủ điều kiện trên máy chủ và ghi cảnh báo. Với `allow`, lệnh đủ điều kiện được chạy mà không có cảnh báo chính sách. Trên Linux có Landlock ABI 3 trở lên (kernel 6.2+), cả lệnh và tiến trình con đều bị giới hạn. Chúng được làm việc trong thư mục đã cấp cho lượt chạy. Skill và gói runtime dùng chung chỉ được đọc, còn gói cài mới nằm ở thư mục runtime riêng. Cấu hình gateway, dữ liệu của tenant khác và workspace khác vẫn được bảo vệ. Nếu hệ điều hành thiếu cơ chế giới hạn này, chế độ `warn` từ chối lượt chạy trên workspace chính của người gọi giới hạn theo tenant. Hãy dùng Docker sandbox trên các máy đó. Chọn `allow` cho phép chạy trên máy chủ mà không có lớp giới hạn của kernel nếu các lớp bảo vệ khác cho phép.

Trên gateway dùng chung, bật Docker sandbox và đặt `deny`. Chính sách này cũng từ chối CLI dùng thông tin xác thực nếu CLI cần chạy trên máy chủ. Lệnh trong sandbox đọc dữ liệu của tenant qua thư mục gắn ở chế độ chỉ đọc. Nếu Docker không khả dụng, lệnh sẽ thất bại. Agent Claude CLI dùng cầu nối MCP của Dewee cũng nhận thư mục chỉ đọc đó trong Docker. Cầu nối không cấp ngoại lệ truy cập dữ liệu tenant cho lệnh trên máy chủ. Terminal ACP và Bash tích hợp của nhà cung cấp Claude CLI có cơ chế kiểm soát riêng.

Trên máy chủ Linux có giới hạn kernel, lệnh của tenant làm việc được trong vùng dữ liệu và workspace của chính tenant, gồm thư mục nhóm và tệp tải lên. Runtime dùng chung và các skill dùng chung được cấp quyền chỉ có thể đọc. Với người gọi giới hạn theo tenant trong workspace chính, gateway còn bảo vệ `skills/` và `.agents/skills/`. Người gọi không thể liệt kê, tạo hoặc đổi tên mục trực tiếp dưới gốc workspace hay `.agents/`, nhưng vẫn dùng được các thư mục con đã được phép. Kernel giới hạn truy cập bộ nhớ, biến môi trường và tệp đang mở của tiến trình khác qua `/proc`. Giới hạn hệ thống tệp không cách ly tín hiệu tiến trình hoặc toàn bộ siêu dữ liệu.

Nếu gateway ghi `security.exec_fs_confinement_unavailable`, lệnh chạy trên máy chủ mất quyền truy cập thư mục dữ liệu của tenant. Dùng Docker nếu lệnh cần đọc thư mục này. Các mẫu lệnh shell bị cấm và kiểm tra đường dẫn dữ liệu cũng áp dụng cho subagent và worker gốc. Thời gian chờ mặc định của lệnh là 60 giây. Xem [Công cụ và quyền](/vi/docs/concepts/tools-and-permissions) để cấu hình.

### Lượt chạy Claude CLI và MCP server stdio

Tính năng này đang ở giai đoạn beta, có từ Gateway v3.68.0-beta.BETA_VERSION_TODO.

Trên bản Standard chạy Linux có Landlock ABI 3 trở lên, mỗi lượt chạy Claude CLI có sandbox riêng, và mỗi MCP server stdio do gateway khởi động cũng vậy. Các lượt chạy dùng chung một tài khoản trên máy chủ, nên nếu không có lớp này, mã trong một lượt, như hook hay MCP server stdio, có thể chạm tới một lượt khác đang chạy cùng lúc. Giờ đây một lượt chạy không đọc được thư mục dữ liệu của gateway (`GOCLAW_DATA_DIR`) hay file cấu hình, cũng không đọc được cấu hình MCP, biến môi trường, bộ nhớ hay transcript của lượt khác đang chạy. Lượt chạy không sửa được file của lượt khác, script hook, bản cài CLI, hay bất cứ thứ gì trong thư mục home và `~/.claude`, những nơi nó chỉ được đọc. Chỉ `~/.claude.json` và thông tin xác thực Claude của người vận hành vẫn ghi được từ mọi lượt, vì CLI cần chúng.

Những gì người vận hành sẽ thấy:

- **Bộ nhớ đệm gói theo từng phiên.** Mỗi phiên Claude CLI có thư mục cache, cấu hình và file tạm riêng trong `cli-turn-env` thuộc thư mục dữ liệu, nên `npx`, `uvx` và `pip` không còn dùng chung cache giữa các phiên. Phiên mới sẽ tải lại các gói mà MCP server stdio của nó dùng; việc này có thể lâu tới mức một server chậm vượt quá thời gian chờ kết nối của CLI, và cache của mỗi phiên như vậy có thể lên tới 100 MB hoặc hơn. Thư mục của một phiên bị xoá khi phiên được đặt lại hoặc bị xoá, và gateway xoá các thư mục không lượt nào dùng trong 7 ngày, lúc khởi động rồi mỗi giờ một lần.
- **MCP server trên máy chủ.** Trên mọi máy chủ, dù có Landlock hay không, lượt chạy của workspace không phải master workspace đều khởi động CLI với `--strict-mcp-config`, nên không còn nạp các MCP server ghi trong `~/.claude.json` của người dùng trên máy chủ. Mọi lượt chạy có sandbox cũng vậy, nên trên máy chủ có sandbox, lượt chạy của master workspace cũng thôi nạp các server đó. Chỉ lượt chạy của master workspace không có sandbox mới giữ chúng.
- **MCP server stdio sẽ lỗi.** MCP server stdio, dù do lượt chạy hay gateway khởi động, giờ sẽ lỗi nếu đọc thư mục dữ liệu, ghi vào thư mục home, hoặc cài vào các thư mục gói runtime dùng chung. Hãy cài các gói đó qua [Gói runtime](/docs/console/tools-mcp-and-hooks#gói-runtime).
- **Server stdio do gateway khởi động.** Server stdio của workspace không phải master workspace chỉ ghi được trong thư mục của workspace đó và không chạm tới workspace khác. Server stdio của master workspace, hoặc server lấy từ file cấu hình, ghi được trong workspace của agent nhưng chỉ đọc được thư mục của các workspace khác. Ở cả hai trường hợp, các thư mục skill trong thư mục của chính server chỉ được đọc. Mỗi server giữ cache cùng file tạm trong một thư mục riêng dưới `mcp-stdio-state` thuộc thư mục dữ liệu. Lần khởi động đầu tiên sau khi nâng cấp sẽ tải lại gói của nó. `XDG_CONFIG_HOME` và `XDG_CACHE_HOME` của server trỏ vào thư mục riêng đó, nên server không còn thấy cài đặt và thông tin xác thực của công cụ trong `~/.config` (ví dụ `gh` hay `gcloud`) và nội dung đã cài dưới `~/.cache` (ví dụ trình duyệt của Playwright). Muốn dùng chúng, hãy đặt biến đó, hoặc biến riêng của công cụ, trong biến môi trường của server.
- **Script hook** chuyển từ thư mục tạm của hệ thống sang `cli-hooks` trong thư mục dữ liệu.

Giới hạn: Landlock không cách ly tín hiệu, abstract socket hay TCP, nên một lượt chạy vẫn gửi được tín hiệu tới tiến trình của lượt khác hoặc kết nối tới cổng mà lượt khác đang nghe. Các thư mục nằm ngoài vùng giới hạn, như `/tmp` ngoài thư mục tạm riêng của lượt chạy và `/dev/shm`, vẫn dùng chung giữa các lượt, và Unix socket trong đó cũng vậy. Agent ACP và các lệnh terminal của chúng không có sandbox. Ở nơi không có Landlock ABI 3, lượt chạy và server stdio chạy không có sandbox, trừ việc lượt chạy của workspace không phải master workspace vẫn dùng `--strict-mcp-config`, và gateway ghi `security.claude_cli_turn_unconfined` và `security.mcp_stdio_unconfined` một lần; ở đó, mã trong một lượt vẫn đọc được cấu hình MCP của lượt khác đang chạy cùng lúc. Bản Lite cũng không dùng sandbox cho chúng. Server stdio do gateway khởi động mà không thuộc workspace nào và không đến từ file cấu hình sẽ bị từ chối và ghi log `security.mcp_stdio_owner_unknown`.

## Credential mà agent sử dụng

Khi agent cần một CLI có credential như `gh`, `aws`, `gcloud`, `kubectl` hay `terraform`, dewee chạy binary đó thay cho agent mà không qua shell và chèn credential lúc chạy. Agent không bao giờ thấy giá trị gốc. Trước mỗi lệnh, các biến môi trường trông giống secret (tên kết thúc bằng `_TOKEN`, `_SECRET`, `_KEY`, `_PASSWORD`, `_DSN` hoặc `_CREDENTIAL`, và các biến của chính gateway) bị gỡ bỏ, và đầu ra được làm sạch.

## Cách ly nhiều tenant

Mọi bảng thuộc về tenant đều có tenant ID, và mọi truy vấn đều lọc theo nó. Sự kiện được lọc theo tenant ngay trên máy chủ, đường dẫn file được ký, và mỗi kết nối channel thuộc về đúng một tenant. Tạm ngưng một tenant sẽ dừng công việc runtime của tenant đó, và quyền bị thu hồi được đẩy ngay tới các client đang kết nối. Chi tiết trong [Multi-tenancy](/docs/concepts/multi-tenancy).

## Kết nối đi ra và quyền của agent con

Gateway kiểm tra máy chủ MCP do workspace lưu khi thêm, nhập, kiểm thử và kết nối. Mặc định, kết nối trực tiếp từ chối địa chỉ riêng hoặc dành riêng. Gateway từ chối chuyển hướng sang nguồn khác. Nếu proxy đi ra thực hiện phân giải địa chỉ, người vận hành proxy phải áp dụng các hạn chế mạng tương ứng. Owner của runtime có master scope có thể cho phép một máy chủ MCP đã lưu kết nối tới một máy riêng và các cổng cụ thể. Thao tác cấp quyền được ghi nhật ký. Thu hồi quyền sẽ đóng các kết nối đang mở tới máy chủ đó. Xem [máy chủ MCP và quyền truy cập](/vi/docs/console/tools-mcp-and-hooks).

Địa chỉ tùy chỉnh của provider model và giọng nói được kiểm tra khi lưu. Provider giọng nói kiểm tra lại địa chỉ trước khi sử dụng và chỉ theo chuyển hướng cùng nguồn. Với mạng provider tự lưu trữ đáng tin cậy, hãy xem phạm vi ảnh hưởng của thiết lập toàn hệ thống trong [biến môi trường runtime](/vi/docs/runtime/environment-variables) trước khi cho phép địa chỉ riêng.

Agent của tenant có thể đọc các kỹ năng hệ thống được phép và dữ liệu trong tenant của mình. Quyền đọc kỹ năng dùng chung rộng hơn của agent thuộc master tenant không mở quyền đọc dữ liệu tenant khác. Tệp prompt theo phiên của provider nằm ngoài phạm vi công cụ tệp của agent. Agent con và worker kế thừa giới hạn công cụ lẫn phạm vi tệp. Danh sách cho phép của worker chỉ có thể thu hẹp quyền này.

## Thông tin xác thực để quản trị nền tảng

Admin Control Plane (ACP) kiểm tra quyền theo từng thao tác. Đăng nhập bằng tài khoản vận hành được cấp quyền hoặc dùng thông tin xác thực ACP có giới hạn scope cho tác vụ tự động. Super admin có thể cấp API key với scope đã chọn và thời hạn tối đa 90 ngày. Secret chỉ hiện một lần. Kiểm tra danh tính hiện tại bằng `dewee admin whoami`. Thu hồi key để từ chối ngay yêu cầu tiếp theo hoặc xoay key với khoảng chuyển tiếp cho client. Thông tin xác thực Gateway và workspace có phạm vi riêng theo dịch vụ. ACP ghi nhận các thao tác thành công và bị từ chối, đồng thời giữ kín thông tin xác thực.

## Trước khi chạy thật

1. Luôn đặt `GOCLAW_ENCRYPTION_KEY`, và cất khoá cùng bản sao lưu.
2. Đặt gateway token đủ mạnh và đặt TLS phía trước gateway. Nếu một reverse proxy trên cùng máy công bố gateway ra ngoài, hãy đặt `GOCLAW_REQUIRE_AUTH=1`; xem [Cài đặt và chạy gateway](/docs/runtime/install-and-run#sau-reverse-proxy-trên-cùng-máy).
3. Thu hẹp tool profile và bật phê duyệt lệnh cho agent có thể chạy lệnh.
4. Bật sandbox cho agent thực thi mã.
5. Đặt `gateway.injection_action` thành `block` nếu agent của bạn trò chuyện với người ngoài.
6. Liệt kê origin của bạn trong `gateway.allowed_origins`, và đặt danh sách IP cùng chữ ký HMAC cho webhook.
7. Cấp cho mỗi người vai trò nhỏ nhất đủ dùng; xem [Secret, vai trò và nhật ký kiểm toán](/docs/security/secrets-roles-and-audit).
