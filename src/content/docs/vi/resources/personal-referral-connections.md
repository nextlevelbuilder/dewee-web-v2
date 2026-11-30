---
title: Kết nối tài khoản giới thiệu cá nhân
description: Kiểm tra quyền kết nối Dewee Advocates cấp cho CLI, trợ lý hoặc máy chủ tự lưu trữ, xem trạng thái và thu hồi quyền truy cập từ tài khoản cá nhân của bạn.
section: resources
order: 5
updated: 2026-11-30
---

<span id="dewee-advocates">Dewee v3.65.0 hỗ trợ kết nối tài khoản cá nhân cho Dewee Advocates.</span> Chương trình mặc định tắt trên dịch vụ được lưu trữ. Ở nơi chưa bật, trang `/referrals` và API trả 404. Việc cài CLI hoặc tự vận hành Dewee không quyết định chương trình đã mở hay chưa. <span id="in-the-web-app-referrals">Nếu đã có quyền truy cập, hãy đăng nhập tài khoản của mình trên dịch vụ được lưu trữ để xem các tính năng đang bật cho bạn.</span> Bạn không cần có workspace.

## <span id="on-a-self-hosted-dewee">Trên Dewee tự lưu trữ</span>

Khi người vận hành bật kết nối tài khoản, mở `/referrals` trên hệ thống tự lưu trữ và chọn **Connect to dewee.sh**. Trang sẽ hiển thị một mã ngắn. Mở liên kết đăng nhập trong trình duyệt của bạn, nhập mã rồi kiểm tra tên máy chủ trước khi phê duyệt. Quay lại trang tự lưu trữ để xem trạng thái kết nối. Nếu mã đã hết hạn, hãy tạo yêu cầu mới.

Máy chủ tự lưu trữ giữ thông tin xác thực của kết nối. Các liên kết giới thiệu, số dư và bản ghi chi trả được hiển thị lấy từ tài khoản của bạn trên dịch vụ được lưu trữ. Người vận hành máy chủ có thể thực hiện thao tác mà thông tin xác thực đó cho phép. Chỉ kết nối máy chủ mà bạn tin cậy. Việc tham gia và thay đổi nơi nhận tiền yêu cầu đăng nhập trực tiếp vào tài khoản được lưu trữ.

Chọn **Disconnect** để gỡ liên kết và thu hồi quyền. Nếu không liên lạc được với dịch vụ lưu trữ, hệ thống vẫn gỡ liên kết cục bộ. Khi đó, mở phần công cụ đã kết nối trong tài khoản được lưu trữ và thu hồi quyền ở đó.

<span id="payout-timing">Để xem tiến độ chi trả, hãy kiểm tra trạng thái trong tài khoản trên dịch vụ lưu trữ nếu dịch vụ đã bật chức năng chi trả.</span>

## <span id="personal-referral-grants">Quyền kết nối tài khoản giới thiệu cá nhân</span>

Quyền kết nối cá nhân cho phép client thao tác trên **tài khoản giới thiệu của chính bạn**. Quyền này không cho phép quản trị workspace hoặc nền tảng, đăng ký tài khoản vào chương trình, thay đổi nơi nhận tiền hay cấp quyền kết nối mới. Khi dịch vụ lưu trữ bật các tính năng tương ứng, client có thể đọc thông tin tài khoản và thông tin nhận tiền đã che một phần, quản lý liên kết, chuyển hoa hồng thành credit hoặc yêu cầu hay hủy yêu cầu chi trả. Kiểm tra nội dung xác nhận trước khi cho phép thay đổi.

<span id="from-the-cli-dewee-referral">Với CLI</span>, chạy `dewee referral login`, xem tên client trong trình duyệt đã đăng nhập rồi phê duyệt mã ngắn. CLI lưu quyền kết nối trên máy. Dùng các lệnh sau để xem trạng thái, liệt kê kết nối và thu hồi kết nối không còn dùng:

```bash
dewee referral status
dewee referral grants list
dewee referral grants revoke <grantId> --yes
```

Quyền hết hạn sau 90 ngày kể từ khi phê duyệt. Mỗi tài khoản có tối đa 10 quyền kết nối đang hoạt động. Việc thu hồi có hiệu lực từ yêu cầu tiếp theo. Nếu hệ thống lưu trữ tắt tính năng cấp quyền cá nhân, bạn không thể hoàn tất kết nối mới.

<span id="from-an-assistant-mcp">Trợ lý mà bạn tin cậy</span> có thể dùng quyền cá nhân để gọi endpoint `/api/referrals/mcp` trên dịch vụ lưu trữ. Chẳng hạn, `referral_get_profile` đọc hồ sơ và `referral_list_grants` liệt kê các kết nối của bạn. Công cụ giữ tiền cho yêu cầu chi trả cần xác nhận rõ ràng. Hãy cấu hình thông tin xác thực trong phần lưu secret của client và giữ kín quyền kết nối cũng như cookie trình duyệt khi trò chuyện.
