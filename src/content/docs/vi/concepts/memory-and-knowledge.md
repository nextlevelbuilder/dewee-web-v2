---
title: Bộ nhớ và kho tri thức
description: Cách agent trong dewee ghi nhớ qua nhiều session, cách bộ nhớ được tìm kiếm và hợp nhất, và cách kho tri thức cùng knowledge graph sắp xếp những gì agent biết.
section: concepts
order: 6
updated: 2026-12-01
---

Agent trong dewee ghi nhớ theo nhiều lớp: cuộc hội thoại đang diễn ra, bản tóm tắt các session trước, và một knowledge graph về những người và sự vật mà agent đã biết. Kho tri thức nằm phía trên, liên kết các tài liệu với nhau và tìm kiếm trên mọi lớp cùng lúc. Tất cả đều gói gọn trong tenant và agent, và thường là theo từng người dùng.

## <span id="3-tier-memory-architecture">Ba tầng bộ nhớ</span>

| Tầng | Nội dung | Thời gian lưu |
|---|---|---|
| Làm việc (L0) | Các tin nhắn của session hiện tại | Tới khi bước nén tóm tắt chúng |
| Sự kiện (L1) | Bản tóm tắt mỗi session đã kết thúc, kèm phần tóm lược ngắn và các chủ đề chính | Mặc định 90 ngày (`episodic_ttl_days`) |
| Ngữ nghĩa (L2) | Knowledge graph gồm các thực thể và quan hệ giữa chúng | Tới khi một dữ kiện bị thay thế |

Bản tóm tắt session thôi được gợi nhớ ngay khi hết hạn, trong mọi lần tìm kiếm lẫn khi tự động gợi nhớ. Một tác vụ nền xoá các bản tóm tắt đã hết hạn của mọi tenant vài phút sau khi gateway khởi động, rồi cứ 6 giờ một lần.

Mỗi agent còn có các file bộ nhớ: `MEMORY.md` và mọi file trong `memory/`. Ngay trước khi lịch sử session bị nén, agent được một lượt ngắn (tối đa 5 vòng lặp, 90 giây) để lưu các ghi chú lâu dài vào `memory/YYYY-MM-DD.md`.

## Tìm kiếm trong bộ nhớ

File bộ nhớ được chia thành các đoạn tối đa 1.000 ký tự và được lập chỉ mục cho cả tìm kiếm toàn văn lẫn tìm kiếm vector. Điểm được trộn theo tỉ lệ 0,7 vector và 0,3 toàn văn. Bộ nhớ riêng của người dùng được tăng điểm 1,2 lần so với bộ nhớ chung của agent, và được ưu tiên khi cả hai chứa cùng một đoạn.

| Tool | Tác dụng |
|---|---|
| `memory_search` | Tìm trong file bộ nhớ và bản tóm tắt các session trước, trả về đoạn trích kèm đường dẫn và số dòng |
| `memory_get` | Chỉ đọc những dòng cần thiết trong một file bộ nhớ |
| `memory_expand` | Nạp toàn bộ bản tóm tắt của một session trước theo ID |

System prompt chỉ hướng dẫn agent dùng những tool bộ nhớ mà nó thực sự gọi được. Nếu một tool profile hoặc quy tắc deny loại bỏ `memory_search`, phần hướng dẫn gợi nhớ bộ nhớ sẽ bị bỏ qua, còn `memory_get` hoặc `memory_expand` chỉ được nhắc tới khi chúng cũng được cho phép.

Agent cũng nhận được bộ nhớ liên quan mà không cần hỏi. Trước mỗi lượt, dewee đối chiếu tin nhắn của người dùng với bản tóm tắt các session trước, rồi thêm tối đa 5 phần tóm lược có điểm từ 0,3 trở lên vào system prompt, trong giới hạn khoảng 200 token. Bạn điều chỉnh bằng `auto_inject_enabled`, `auto_inject_threshold` và `auto_inject_max_tokens`. Khi cơ chế chọn lọc truy hồi (retrieval admission) đang bật, tài liệu trong kho tri thức và thực thể trong graph cũng được cân nhắc cho cùng các vị trí đó, kể cả ở lượt không có session cũ nào khớp.

Trên Lite (SQLite), `auto_inject_threshold` lọc bản tóm tắt theo tỷ lệ từ khóa của câu hỏi khớp với nội dung. Mặc định 0,3 tương ứng với khoảng một phần ba số từ khóa. Hệ thống bỏ qua từ đệm và các từ chức năng thường gặp, không phân biệt hoa thường, và đối chiếu văn bản tiếng Trung, Nhật, Hàn và Thái bằng các cặp ký tự liên tiếp. Các lượt gần đây giúp xếp hạng câu hỏi nối tiếp. Ngưỡng gần 1 thường chỉ còn rất ít kết quả. Quyền chia sẻ bộ nhớ (`share_memory`) độc lập với quyền chia sẻ đồ thị (`share_kg`). Khi agent chỉ chia sẻ bộ nhớ, việc truy xuất thực thể đồ thị vẫn giới hạn theo từng người dùng.

Để đo xem truy xuất thêm sau khi công cụ trả kết quả có hữu ích hay không, đặt `memory_config.associative_recall` của agent thành `{"mode":"shadow","max_probes_per_run":2,"timeout_ms":1500}`. Ở chế độ shadow, mỗi lần dò dùng lại phạm vi tenant, agent và người dùng của lượt hiện tại. Trace `memory.associative_recall.<outcome>` chỉ ghi kết quả như có khớp, rỗng, bỏ qua, lỗi, hết thời gian hoặc bị hủy. Prompt, câu trả lời và bộ nhớ đã lưu được giữ nguyên. Mặc định là `off`. Shadow cho phép 1–4 lần dò, mỗi lần chờ 200–5.000 ms. Ở bản ổn định v3.65.0, truy xuất chủ động cần cả chế độ `active` trên agent lẫn sự cho phép của quản trị viên trên hệ thống. Quản trị viên có thể bật cờ tính năng hoặc dùng `DEWEE_ASSOCIATIVE_RECALL_ENABLE=1` làm mặc định. Cờ tính năng được ưu tiên hơn giá trị mặc định. Công tắc dừng `DEWEE_ASSOCIATIVE_RECALL_KILL` có hiệu lực cao nhất.

## Hợp nhất bộ nhớ

Khi một lượt chạy kết thúc, các worker chạy nền biến nó thành bộ nhớ dài hạn. Việc hợp nhất được bật mặc định (`consolidation_enabled`).

1. **Episodic.** Tóm tắt session, dùng lại bản tóm tắt từ bước nén nếu có, và viết phần tóm lược khoảng 50 token.
2. **Semantic.** Trích xuất thực thể và quan hệ từ bản tóm tắt vào knowledge graph.
3. **Dedup.** Gộp các thực thể mà embedding cho thấy là cùng một đối tượng.
4. **Dreaming.** Chờ 10 phút sau khi có bản tóm tắt mới, rồi tổng hợp một lô bản tóm tắt (mặc định 10) thành tri thức dài hạn hơn. Mỗi lô trở thành một tài liệu bộ nhớ riêng trong `_system/dreaming/`, ghi lại chính xác những bản tóm tắt tạo nên nó, nên hai lô trong cùng một ngày không ghi đè lên nhau. Các bản tóm tắt chỉ được đánh dấu là đã hợp nhất sau khi tài liệu được lưu và tìm kiếm được; nếu một trong hai bước thất bại, lô đó sẽ được chạy lại sau.

Đặt `DEWEE_EPISODIC_SCREEN=1` để kiểm tra bản tóm tắt episode **mới** khi hợp nhất. Mỗi bản đủ điều kiện cần một lần gọi mô hình chạy nền. Episode bị gắn cờ sẽ bị loại khỏi kết quả truy xuất. Các episode cũ không được xét lại. Nếu lần gọi mô hình thất bại, quy trình hợp nhất vẫn tiếp tục như bình thường. Mặc định tính năng này tắt.

Khi tính năng ghi nhớ dữ kiện đã bật ở chế độ active, hãy hỏi “Bạn đã học được những gì?” trong cuộc trò chuyện trực tiếp. Công cụ `memory_fact` có thao tác `list` để liệt kê những dữ kiện bạn được xem. Nhóm chỉ nhận các dữ kiện chung mà nhóm có quyền đọc. Nếu dữ kiện riêng tư bị ẩn hoặc danh sách bị cắt bớt, công cụ báo kết quả chưa đầy đủ. Thao tác liệt kê không khả dụng trong hội thoại với khách hàng.

### Sửa dữ kiện

Từ Gateway v3.66.0, đặt `memory_config.facts.corrections` cho agent để ghi lại ai đã thay giá trị nào của dữ kiện, vì sao và từ khi nào. Mặc định tính năng này tắt. Xem các bản ghi bằng `dewee memory facts corrections --agent <agent>` hoặc `GET /v1/agents/{id}/memory/facts/corrections`; thao tác MCP workspace `memory_fact_corrections` liệt kê các bản ghi của chính người dùng. Khi bật, người vận hành chấp nhận một giá trị đang tranh chấp để thay giá trị hiện tại sẽ được ghi tên, nên thao tác đó cần thông tin xác thực gắn với một người; gateway token không gắn người dùng nhận 403. Công cụ `memory_fact` cũng nhận một mã `evidence` từ `vault_search`. Dữ kiện như vậy chỉ hiện trong `memory_search` và danh sách dữ kiện cho những lượt chạy được đọc tài liệu được trích dẫn, và không bao giờ được tự động chèn vào prompt.

## Nhóm chat và bộ nhớ kênh thụ động

Trong một nhóm Telegram, bộ nhớ và file workspace thuộc về cả nhóm, nên mọi thành viên cùng dựa trên một ngữ cảnh. Kiểm tra quyền, nhật ký kiểm toán và quyền sở hữu vẫn theo từng người gửi.

Bộ nhớ kênh thụ động cho phép agent học từ những cuộc trò chuyện trong nhóm không gửi trực tiếp cho nó. Quản trị viên kênh bật tính năng này cho từng kênh trong `passive_memory`.

| Thiết lập | Mặc định |
|---|---|
| `enabled` | Tắt |
| `review_mode` | Bật, các mục trích xuất nằm chờ trong hàng đợi xem xét |
| `interval_minutes` | 360 (từ 15 đến 10.080) |
| `message_cap` / `min_messages` | 100 tin mỗi lần chạy, và cần ít nhất 5 tin mới |
| `allowed_types` | people, projects, decisions, todos, preferences, events |
| Phạm vi | Chỉ nhóm chat |

Tin nhắn được che thông tin nhạy cảm trước khi trích xuất: secret, token, chuỗi kết nối, số giống số thẻ thanh toán, địa chỉ email, số điện thoại, cùng những người dùng hoặc mẫu mà bạn loại trừ. Các mục được phê duyệt trở thành bản tóm tắt session và đi vào knowledge graph giống như bộ nhớ từ session.

## <span id="knowledge-vault">Kho tri thức</span>

Kho tri thức (vault), tức màn hình **Kho tri thức** trong console, là nơi đăng ký tài liệu. Kho lưu đường dẫn, tiêu đề, loại, mã hash và embedding của từng tài liệu; nội dung vẫn nằm trong file.

| Phạm vi | Ai thấy |
|---|---|
| `personal` | Agent sở hữu |
| `team` | Thành viên của một nhóm agent |
| `shared` | Mọi agent trong tenant |
| `custom` | Phạm vi do bạn định nghĩa |

Agent thấy tài liệu của chính nó và tài liệu dùng chung, cùng tài liệu của nhóm khi nó làm việc cho nhóm đó.

**Wikilink.** Viết `[[notes/pricing.md]]` hoặc `[[SOUL.md|persona]]` trong tài liệu sẽ tạo liên kết, và tài liệu đích ghi nhận một backlink. `.md` được thêm vào nếu thiếu, và đích được so khớp theo đúng đường dẫn, sau đó theo tên file. Bạn cũng có thể tự liên kết tài liệu:

```bash
dewee vault search --query "renewal terms" --agent <agent-id>
dewee vault link create --from <doc-id> --to <doc-id>
```

**Tool của agent.** `vault_search` tìm song song trong tài liệu của kho, bản tóm tắt session và thực thể trong graph, với trọng số 0,4, 0,3 và 0,3, và mặc định trả về 10 kết quả. `vault_read` trả về toàn văn một tài liệu theo ID, kể cả tài liệu dùng chung và tài liệu nhóm nằm ngoài workspace của agent, mặc định tối đa 500.000 byte. Agent không có tool nào để tạo liên kết.

**Tài liệu đã lưu (v3.65.0).** Dùng `vault_search` để tìm tài liệu và `vault_read` để đọc văn bản. Theo mặc định, chỉ chủ sở hữu đã xác minh mới đọc được tài liệu riêng tư trong cuộc trò chuyện trực tiếp. Các công cụ tệp thông thường không thể duyệt, sửa, gửi hoặc chia sẻ tệp trong kho. Với ảnh, PDF hoặc âm thanh đã lưu, công cụ đa phương tiện được hỗ trợ có thể mở phiên bản hiện tại khi phiên chạy có quyền `vault_read`, người xem được phép đọc tài liệu và đường dẫn nằm trong workspace mà phiên được truy cập.

Vault lưu tệp bên ngoài workspace của từng tenant. Khi lệnh của tenant chạy trong Docker sandbox hoặc trên Linux có bật Landlock ABI 3 trở lên, lệnh không thể truy cập kho. Trên máy chủ không có cơ chế cô lập này, ngay khi **bất kỳ** kho nào của tenant hoặc master có tài liệu đã lưu, gateway từ chối **lệnh shell mới của tenant**. Tiến trình đã chạy từ trước vẫn có thể tiếp tục. Trên các máy này, lệnh của master chạy với quyền tin cậy. Hãy dùng Docker sandbox cho những agent cần chạy shell trong môi trường cô lập.

Khi nâng cấp từ phiên bản dùng cấu trúc kho cũ, hãy dừng mọi replica đang chạy bản cũ và gắn đầy đủ volume của từng tenant trước khi khởi động gateway mới. Gateway sẽ chuyển dữ liệu khi khởi động.

### Tìm trong nội dung tài liệu

Ở v3.65.0, tính năng tìm theo từ khóa lập chỉ mục văn bản, Markdown, lớp văn bản của PDF, DOCX, XLSX và PPTX mà không cần LLM. Kết quả có thể chứa `snippet` là đoạn quanh chỗ khớp, kèm số trang hoặc slide nếu xác định được. `vault_search` có thể trích dẫn đoạn đó. `vault_read` có thể trả về văn bản đã trích xuất của tệp PDF và Office đã lập chỉ mục. PostgreSQL còn hỗ trợ tìm đoạn theo nghĩa nếu đã cấu hình nhà cung cấp embedding. Lite đối chiếu từ khóa và ưu tiên cụm từ khớp chính xác.

Giới hạn trích xuất cho mỗi tệp là 50 MiB trên đĩa, 500 trang, 5.000 dòng mỗi trang tính, 60 giây và 2 MB văn bản trích xuất. Tài liệu riêng tư chỉ được lập chỉ mục trong phạm vi quyền xem của chủ sở hữu, không có bản tóm tắt tự sinh hay liên kết tới tài liệu khác. OCR tùy chọn gửi PDF bản quét và ảnh tới nhà cung cấp đọc tài liệu của workspace, có tính vào mức sử dụng. Mặc định OCR tắt. Đặt `GOCLAW_VAULT_OCR=true` (hoặc `vault.ocr`) rồi khởi động lại để bật.

Tải tài liệu lên bằng `dewee vault upload --file ./guide.pdf`. Dùng **Vault → Quét lại** hoặc `dewee vault rescan` để lập chỉ mục cho tài liệu đã có. Chạy `dewee vault search --query "điều khoản gia hạn"` để tìm đoạn liên quan và `dewee vault get <doc-id>` để xem mục **Index**. `GET /v1/vault/documents/{docID}` trả về `index_status` (`not_attempted`, `extracting`, `indexed`, `extract_failed`, `index_failed` hoặc `stale`) và `index_error`. Ví dụ, `no_text_layer` nghĩa là không trích xuất được lớp văn bản PDF thông thường. Khi phát hiện tệp thay đổi, các đoạn cũ ngừng xuất hiện trong kết quả ngay cả khi phiên bản mới còn đang lập chỉ mục.

Tài liệu ngoài quyền truy cập của người xem được coi như không tồn tại. `vault_read` báo “document not found” và yêu cầu đọc tài liệu qua HTTP trả về 404.

### Mở trích dẫn

Khi bật `vault.evidence_handles` hoặc `GOCLAW_VAULT_EVIDENCE_HANDLES=true` và khởi động lại, đoạn khớp có thể kèm một mã bắt đầu bằng `ev1_`. Trong cuộc trò chuyện, `vault_read` dùng mã đó hoặc đọc một trang theo ID tài liệu. Người vận hành runtime có quyền có thể dùng **Vault → Open a citation**, `dewee vault evidence <handle> --context 1` (thêm `--agent <id>` nếu cần), hoặc `GET /v1/vault/evidence/{handle}`. Mặc định trả thêm một đoạn liền trước và một đoạn liền sau, tối đa ba đoạn mỗi phía.

Quyền truy cập được kiểm tra lại mỗi lần mở. Đoạn hiện hành mà bạn được đọc trả về `resolved` (200), mã sai định dạng trả về `invalid` (400), tài liệu không tồn tại hoặc bạn không có quyền xem trả về `not_found` (404), và trích dẫn đã thay đổi trả về `stale` (409). Hãy tìm lại để lấy trích dẫn mới. Endpoint HTTP yêu cầu quyền vận hành runtime. Trích dẫn riêng tư được mở trong cuộc trò chuyện của chủ sở hữu khi đáp ứng điều kiện truy cập.

#### Mở trích dẫn trong chat

Khi Gateway bật mã trích dẫn, thành viên có quyền đọc kho tri thức có thể chọn **Nguồn** trên trích dẫn trong chat. Trong bảng điều khiển khách hàng, bạn cũng có thể mở **Kho tri thức → Mở trích dẫn** rồi dán mã. Quyền được kiểm tra mỗi lần mở. Nếu trích dẫn đã cũ, hãy nhờ agent tìm lại nguồn. Nếu không mở được, kiểm tra quyền đọc và cấu hình tính năng. Đoạn bị bảng điều khiển ẩn sẽ không hiển thị. Có từ v3.66.0. Trên các bản trước, dùng CLI/API ở trên.

### Chọn người đọc khi tạo tài liệu

Các thay đổi dưới đây có từ Gateway v3.66.0. Khi tạo hoặc nhập tài liệu vào kho tri thức, chọn người có thể đọc. Chọn agent cho phạm vi **Cá nhân**, nhóm cho **Nhóm**, hoặc **Chia sẻ** cho workspace. Với tài liệu từng được nhập và chia sẻ quá rộng, quản trị viên có thể dùng `dewee vault import-review list` để xem danh sách và `dewee vault import-review reclassify --help` để xem tham số bắt buộc rồi chạy `reclassify` cho từng tài liệu. Kiểm tra tài liệu và người cần đọc, ghi lý do rồi xác nhận thay đổi. Danh sách chỉ gồm các tài liệu mà người thao tác có quyền xem.

## Knowledge graph

Graph chứa các thực thể như người, tổ chức, dự án, công việc và địa điểm, cùng quan hệ giữa chúng. Mỗi dữ kiện có một khoảng hiệu lực (`valid_from`, `valid_until`), nên dữ kiện lỗi thời được đóng lại chứ không bị xoá. Mỗi thực thể có tối đa một phiên bản hiện hành; khi cập nhật, phiên bản đó được sửa trực tiếp. Agent truy vấn graph bằng `knowledge_graph_search`, phù hợp với câu hỏi nhiều bước như ai đang làm dự án nào.

```bash
dewee kg entities --agent <agent-id> --query "Acme"
dewee kg traverse --agent <agent-id> --entity <entity-id> --depth 2
dewee kg extract --agent <agent-id> --file ./meeting-notes.md --provider <provider> --model <model>
dewee kg dedup scan --agent <agent-id>
```

Trích xuất thủ công giữ lại các thực thể có độ tin cậy từ 0,75 trở lên, còn lệnh quét trùng lặp đánh dấu các cặp có độ tương đồng từ 0,90 để bạn gộp hoặc bỏ qua. Chế độ xem graph trong console đang ở giai đoạn beta. Với từng agent, `knowledge_graph_enabled` và `knowledge_vault_enabled` trong `other_config` được bật mặc định.

Các thao tác ghi theo lô (tải lên hàng loạt vào kho, nạp dữ liệu vào graph, ghi hàng loạt vào bộ nhớ) thất bại toàn bộ ngay ở ID không hợp lệ đầu tiên.

## Bản Standard và bản Lite

| | Standard (PostgreSQL) | Lite (SQLite) |
|---|---|---|
| Tìm kiếm bộ nhớ và kho | Toàn văn và vector (pgvector) | Chỉ theo từ khoá |
| Bộ nhớ sự kiện và kho tri thức | Có | Có |
| Knowledge graph | Có | Tắt ở bản Lite |

Tìm kiếm vector còn cần một embedding provider. Nếu không có, việc tìm kiếm quay về dạng toàn văn.

## Liên quan

- [Tra cứu kiến thức sản phẩm theo bản build](/vi/docs/resources/product-knowledge).

- [Bộ nhớ và kho tri thức trong console](/docs/console/memory-and-knowledge): xem bộ nhớ, Kho tri thức và graph.
- [Vòng lặp agent](/docs/concepts/agent-loop): bước nén và cách prompt được dựng.
- [Provider, fallback và suy luận](/docs/concepts/providers-and-routing): các embedding provider.
- [Tách biệt đa tenant](/docs/concepts/multi-tenancy): cách bộ nhớ được giữ trong phạm vi một tenant.
- [Tham chiếu CLI](/docs/runtime/cli): toàn bộ lệnh `dewee memory`, `dewee vault` và `dewee kg`.
