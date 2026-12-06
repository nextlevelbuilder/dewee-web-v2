---
title: Hướng dẫn Dewee Advocates
description: "Luật chơi Dewee Advocates: liên kết và cách chia thưởng, khách hàng đủ điều kiện, hạng và ân hạn, tiền mặt, credits, ngày chi trả và hoàn tiền."
section: resources
order: 6
updated: 2026-12-06
---

Dewee Advocates là chương trình giới thiệu dành cho người muốn giới thiệu dewee. Bạn chia sẻ một liên kết, người mua được giảm giá và bạn nhận hoa hồng từ lần mua đầu của họ. Trang chương trình: [dewee.sh/vi/referral](/vi/referral).

> **Trạng thái:** chưa mở đăng ký. Đăng ký sẽ mở từ tài khoản dewee của bạn. Khi chương trình đang tắt, trang và API của chương trình trên tài khoản hosted trả về 404. Nội dung hướng dẫn này chưa phải là một đề nghị cho tới khi chương trình mở với tài khoản của bạn.

## Tài khoản và liên kết

Chương trình chạy trên tài khoản dewee cá nhân, không cần workspace. Khi tham gia, bạn chấp nhận điều khoản chương trình trong tài khoản và nhận một liên kết giới thiệu có mã 12 ký tự. Bạn có thể tạo thêm liên kết, ví dụ mỗi chiến dịch một liên kết.

Liên kết có thể dẫn tới ba nơi. Thêm đích đến vào liên kết:

| Thêm vào liên kết | Dẫn tới |
|---|---|
| không thêm gì | Bảng giá |
| `?to=license` | Thanh toán license Tự cài đặt |
| `?to=app` | Đăng ký hoặc đăng nhập |

Liên kết cũng dùng được trên website dưới dạng `dewee.sh/r/<mã>`. Cả hai địa chỉ đều dẫn tới cùng một liên kết hosted. Nếu liên kết không tồn tại, đang tạm dừng hoặc chương trình đang tắt, người xem vẫn tới đích đến của liên kết (mặc định là bảng giá) nhưng không có giảm giá. Mã không thể tồn tại, nhập trên `dewee.sh/r/`, sẽ dẫn về trang chương trình. Trang thanh toán luôn hiển thị giá thật trước khi ai đó trả tiền.

## Cách chia

Mỗi hạng có một mức trần: phần trăm giá niêm yết trước thuế mà một giao dịch có thể chi ra. Bạn quyết định bao nhiêu trong đó là giảm giá cho người mua; phần còn lại là hoa hồng của bạn. Cách chia thay đổi theo từng điểm phần trăm. Liên kết mới chia đôi mức trần.

Với mức trần 20% của hạng Explorer, trên license $500:

| Cách chia (người mua/bạn) | Người mua được giảm | Hoa hồng của bạn | Người mua trả |
|---|---|---|---|
| 10/10 (mặc định) | $50 | $50 | $450 |
| 15/5 | $75 | $25 | $425 |
| 20/0 | $100 | $0 | $400 |
| 0/20 | $0 | $100 | $500 |

Mỗi sản phẩm có thể có trần riêng, và mức thấp hơn được áp dụng. Hiện mọi sản phẩm được thưởng đều có trần 30%. Phiên thanh toán đã mở giữ nguyên cách chia lúc được báo giá.

## Khách hàng đủ điều kiện

- Giao dịch được tính khi đó là lần mua đầu của người mua, trong vòng 90 ngày kể từ lúc bấm liên kết.
- Gia hạn và đổi gói không được tính.
- Sau 30 ngày không hoàn tiền, người mua thành khách hàng đủ điều kiện và hoa hồng của bạn khả dụng.
- Giao dịch qua liên kết của chính bạn, hoặc của người dùng chung workspace với bạn, không được thưởng.
- Mỗi giao dịch chỉ thưởng một lần. Nếu bạn cũng là Builder, giao dịch được thưởng theo chương trình trả cao hơn cho sản phẩm đó.

## Hạng

Hạng của bạn dựa trên số khách hàng đủ điều kiện trong 90 ngày gần nhất.

| Hạng | Mức trần | Để lên hạng | Để giữ hạng |
|---|---|---|---|
| Explorer | 20% | ngay từ ngày đầu | — |
| Advocate | 25% | 4 khách hàng | 2 khách hàng |
| Champion | 30% | 12 khách hàng | 8 khách hàng |

Nếu thấp hơn mức hạng cần, bạn có 14 ngày ân hạn. Lấy lại kịp thì không có gì thay đổi. Hết ân hạn, bạn xuống một hạng. Các hạng cao hơn chưa được áp dụng.

## Tiền mặt hay Dewee Credits

- **Tiền mặt.** Yêu cầu chi trả khi có từ $50 khả dụng. Tài khoản hiển thị phí, khoản khấu trừ (nếu có) và tỷ giá trước khi bạn xác nhận. Chi trả qua chuyển khoản ngân hàng hoặc PayPal, nếu quốc gia của bạn được hỗ trợ.
- **Dewee Credits.** Quy đổi hoa hồng khả dụng từ $1. Credits dùng để thanh toán license Tự cài đặt. Kỳ gia hạn tính đủ giá. Giao dịch trả bằng credits không được thưởng và không dùng chung với mã khuyến mãi hay liên kết giới thiệu.

## Ngày chi trả

Yêu cầu chi trả trong tháng được gom thành một đợt vào ngày 1–10 tháng sau, giờ Việt Nam (UTC+7). Một người ở bộ phận tài chính duyệt đợt chi trả và một người khác thực hiện, nên tiền có thể về sau ngày 10. Không có khoản chi trả nào tự động chuyển tiền.

## Hoàn tiền

Hoàn tiền toàn bộ trong 30 ngày giữ sẽ huỷ hoa hồng; hoàn một phần thì giảm theo tỷ lệ. Hoàn tiền sau khi đã chi trả được trừ vào hoa hồng sau này của bạn.

## Chia sẻ đúng mực

- Nói rõ đây là liên kết giới thiệu và bạn có thể nhận hoa hồng, ngay trong bài viết.
- Kể dewee đã giúp bạn thế nào. Đừng hứa kết quả, giá hay tính năng mà dewee không công bố.
- Chia sẻ ở nơi người khác muốn nghe. Không nhắn tin hàng loạt khi chưa được hỏi.

## CLI và trợ lý AI

Để đọc tài khoản và liên kết từ CLI, trợ lý AI hoặc dewee tự lưu trữ, xem [Kết nối tài khoản giới thiệu cá nhân](/vi/docs/resources/personal-referral-connections).
