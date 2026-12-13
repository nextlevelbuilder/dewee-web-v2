/**
 * Các màn hình sản phẩm của Agency mạng xã hội, tiếng Việt. Cùng cấu trúc với mockups-en.ts;
 * nguồn kiểm chứng ghi ở đầu mockups-en.ts.
 */
import type { MockupTab } from "../types";

export const MOCKUPS_VI: MockupTab[] = [
  {
    id: "pipeline",
    tab: "Lịch nội dung",
    icon: "calendar-check",
    kind: "pipeline",
    title: "Mỗi bài đăng đều có một trạng thái rõ ràng",
    body: "Một bài đi từ bản nháp, qua bước khách hàng chốt, vào công cụ lên lịch rồi vào báo cáo tuần. Những phần đầu của Work Center, gồm trạng thái công việc và hộp việc cần chú ý, đã có trong bản stable nhưng mặc định tắt; màn hình gộp chung đang được xây dựng.",
    availability: "partial",
    columns: [
      { title: "Bản nháp", tone: "neutral", cards: [{ title: "Hậu trường: lò bánh lúc rạng sáng", owner: "Creative agent", meta: "Caption và ba phương án hình" }] },
      { title: "Khách duyệt", tone: "review", cards: [{ title: "Mở đặt trước bánh trung thu", owner: "Đang chờ chị Thảo", meta: "Facebook, Instagram, Threads, X" }] },
      { title: "Đã lên lịch", tone: "progress", cards: [{ title: "Ảnh khách hàng của tuần", owner: "Planner agent", meta: "Trong hàng chờ của công cụ lên lịch", wake: "Được đánh thức khi khách chốt" }] },
      { title: "Đã đăng", tone: "done", cards: [{ title: "Vị lá dứa mới", owner: "Chị Thảo đã duyệt", meta: "Đã đăng · có trong báo cáo tuần này" }] },
    ],
  },
  {
    id: "guardrails",
    tab: "Hàng rào an toàn",
    icon: "shield-check",
    kind: "guardrails",
    title: "Một đội, ba bộ giới hạn",
    body: "Agent được làm gì tuỳ vào nơi nó đang nói. Phòng của agency được soạn bài và lên lịch, phòng của khách được xem và duyệt, còn trang công khai chỉ được trả lời và chuyển cho người thật.",
    rowHeader: "Hàng rào",
    columns: ["Agency · Telegram", "Khách hàng · Discord", "Khán giả · Pancake"],
    rows: [
      { name: "Mỗi khách một workspace", cells: ["Dữ liệu, thông tin đăng nhập và bộ nhớ tách riêng cho từng khách", "Chỉ tư liệu của khách này", "Chỉ các trang của khách này"], availability: "available" },
      { name: "Input guard", cells: ["Tin nhắn đến được quét các mẫu chèn lệnh", "Tin nhắn đến được quét các mẫu chèn lệnh", "Bình luận và tin nhắn hộp thư được quét các mẫu chèn lệnh"], availability: "available" },
      { name: "Trần công cụ theo phòng", cells: ["Soạn bài, tạo hình ảnh, lên lịch, báo cáo", "Lịch nội dung và báo cáo: xem và duyệt", "Câu trả lời đã duyệt, phản hồi, chuyển người"], availability: "available" },
      { name: "Hàng rào khán giả không tin cậy", cells: ["Không áp dụng: thành viên là đội của bạn", "Không áp dụng: thành viên là đội của khách", "Áp dụng: mọi bình luận và tin nhắn đều được xem là dữ liệu"], availability: "available" },
      { name: "Trần chi tiêu", cells: ["Giới hạn sử dụng theo giờ, ngày, tuần hoặc tháng", "Giới hạn sử dụng theo giờ, ngày, tuần hoặc tháng", "Giới hạn sử dụng theo giờ, ngày, tuần hoặc tháng"], availability: "partial" },
      { name: "Chính sách thường trực", cells: ["Lên lịch các bài khách đã chốt", "Không có: lịch nào cũng chờ khách chốt", "Không có: việc nhạy cảm chuyển cho người thật"], availability: "available" },
      { name: "Con người phê duyệt", cells: ["Chủ agency duyệt từng workspace khách mới", "Khách hàng chốt từng lịch nội dung", "Khiếu nại và hoàn tiền chuyển cho quản lý khách hàng"], availability: "partial" },
    ],
  },
  {
    id: "blueprint",
    tab: "Blueprint",
    icon: "copy",
    kind: "blueprint",
    title: "Khách hàng mới bắt đầu từ cùng một đội",
    body: "Một Blueprint có tham số đóng gói cả đội, để mỗi khách hàng mới thành một workspace riêng dựng từ cùng một cách thiết lập. Mục tiêu thiết kế là có workspace cho khách mới trong khoảng một phút. Con số này chưa được đo, vì bước tạo workspace thẳng từ Blueprint chưa phát hành. Xuất và nhập Blueprint đã có trong bản stable, mặc định tắt.",
    availability: "partial",
    name: "Social Agency",
    includesLabel: "Blueprint mang theo những gì",
    includes: [
      "Planner, Creative và Community agent cùng vai trò của từng agent",
      "Phòng của agency, phòng của khách và phần bình luận, hộp thư của trang, mỗi nơi một giới hạn",
      "Tham số theo từng khách: tên thương hiệu, nền tảng, nhịp đăng bài và người chốt",
      "Lịch báo cáo tuần và quy tắc chuyển cho người thật",
      "Không có thông tin đăng nhập hay dữ liệu khách hàng: mỗi workspace tự kết nối của mình",
    ],
    pending: "Tính năng sao chép một chạm sẽ mở khi bước này phát hành. Trước lúc đó, chúng tôi cùng bạn dựng workspace cho từng khách hàng.",
    tryIt: { label: "Hỏi dewee về cách thiết lập này" },
  },
];
