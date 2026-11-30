---
title: Sáu quy trình để thử trong workspace
description: Thử sáu quy trình Dewee cho hỗ trợ, bán hàng, tiếp thị, tuyển dụng, phát triển phần mềm và vận hành. Kiểm tra kết quả và hoàn tác thiết lập sau mỗi lần thử.
section: resources
order: 4
updated: 2026-11-30
---

Chọn một quy trình để thử trong workspace bạn quản lý. Mỗi quy trình bắt đầu với một agent và một đầu vào nhỏ. Kiểm tra kết quả trong cuộc trò chuyện riêng trước khi kết nối kênh công khai hoặc đặt lịch gửi.

## Hỗ trợ khách hàng — chuyển cuộc trò chuyện cho nhân viên

Dùng agent chat website đã bật [chuyển giao cho nhân viên](/vi/docs/integrations/website-chat) và bố trí một người trực trên Live. Mở chat thử với tư cách khách, đặt một câu hỏi rồi chọn **Gặp nhân viên**. Widget sẽ hiển thị trạng thái chờ. Nhờ nhân viên tiếp nhận trong Live và trả lời. Kiểm tra khách nhận đúng một câu trả lời và agent tạm ngừng trong lúc nhân viên tiếp quản. Thử thêm tình huống ngoài giờ trực: trợ lý tiếp tục hỗ trợ và widget hỏi cách liên lạc lại. Khi thử xong, kết thúc tiếp quản và tắt tùy chọn trên host.

## Bán hàng — trả lời từ tài liệu sản phẩm

Trong [Bộ nhớ và tri thức](/vi/docs/console/memory-and-knowledge), đưa tài liệu sản phẩm đã duyệt vào phạm vi Shared hoặc Team mà agent bán hàng có thể đọc, có một giới hạn cụ thể và ngày hiệu lực. Hỏi “Gói này có tính năng đó không, và điều khoản nằm ở đâu?”. Đối chiếu câu trả lời với tài liệu. Tiếp theo, hỏi về một tính năng tài liệu chưa đề cập. Người bán cần phân biệt được điều khoản đã công bố với câu hỏi phải chuyển cho người phụ trách sản phẩm. Giữ câu trả lời ở dạng nháp đến khi được duyệt. Gỡ tài liệu thử khỏi phạm vi đó khi tài liệu hết hiệu lực.

## Tiếp thị — duyệt nội dung chiến dịch trước khi đăng

Gửi bản mô tả chiến dịch, nội dung đã duyệt và đối tượng dự kiến cho agent trong chat riêng. Yêu cầu hai tiêu đề nháp và câu trong bản mô tả làm căn cứ cho từng tuyên bố. Người phụ trách chiến dịch đối chiếu các căn cứ rồi chọn tiêu đề. Lần thử này không cần quyền đăng bài. Có thể dùng lại bản mô tả và câu hỏi trong cuộc trò chuyện mới. Bỏ bản nháp nếu nguồn hoặc đối tượng thay đổi.

## Tuyển dụng — soạn bộ câu hỏi phỏng vấn

Dùng mô tả vị trí đã duyệt và các tiêu chí công việc mà người phỏng vấn cung cấp. Yêu cầu agent viết một câu hỏi cho mỗi tiêu chí, kèm phần mô tả vị trí làm căn cứ. Người phỏng vấn duyệt cách diễn đạt, bỏ yêu cầu thiếu căn cứ và chịu trách nhiệm về quyết định tuyển dụng. Lần thử này không cần hồ sơ ứng viên hay quyền vào hệ thống tuyển dụng. Khi vị trí thay đổi, ngừng dùng bộ câu hỏi cũ và soạn lại theo mô tả mới.

## Phát triển phần mềm — duyệt thay đổi trước khi áp dụng

Cung cấp bản thay đổi đề xuất và tiêu chí nghiệm thu của kho mã cho agent review. Hỏi hành vi nào bị tác động, lỗi hồi quy nào có thể xảy ra và bài kiểm tra nào sẽ phát hiện lỗi đó. Đối chiếu từng phát hiện với diff rồi chạy bài kiểm tra theo quy trình của kho mã. Nếu agent cần thư mục làm việc cách ly và hệ thống đã bật tính năng, dùng [DevBox](/vi/docs/runtime/devbox). Kiểm tra thay đổi trước khi đưa lên nhánh. Để hoàn tác, bỏ bản nháp và thu hồi quyền tạm thời.

## Vận hành — gửi bản cập nhật đầu ngày vào nhóm thử

Tạo bot bằng BotFather của Telegram và lưu token trong [cấu hình kênh](/vi/docs/integrations/channels). Kết nối đúng agent với một nhóm thử riêng. Nhắc tên bot và kiểm tra tin nhắn đến đúng agent trước khi đặt lịch. Trong [Lịch chạy](/vi/docs/console/schedules-and-workflows), chọn agent đó, lịch 09:00 các ngày làm việc, múi giờ của nhóm rồi bật **Gửi kết quả đến kênh**. Chọn Telegram và nhập ID nhóm thử vào ô **Người nhận**. Cung cấp cập nhật trước đó của nhóm rồi yêu cầu liệt kê việc còn mở và người phụ trách. Chọn **Chạy ngay**, đối chiếu tin nhắn nhận được với lịch sử lượt chạy. Tạm dừng lịch nếu sai giờ, sai nhóm hoặc sai nội dung. Gỡ kênh thử khi hoàn tất.
