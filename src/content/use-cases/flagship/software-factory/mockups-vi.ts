/**
 * Các màn hình sản phẩm của Software Factory, tiếng Việt. Cùng cấu trúc với mockups-en.ts;
 * nguồn kiểm chứng ghi ở đầu mockups-en.ts.
 */
import type { MockupTab } from "../types";

export const MOCKUPS_VI: MockupTab[] = [
  {
    id: "pipeline",
    tab: "Luồng công việc",
    icon: "kanban",
    kind: "pipeline",
    title: "Mỗi yêu cầu đều có một trạng thái rõ ràng",
    body: "Công việc đi từ hàng chờ, qua một lần chạy trong DevBox, tới kết quả đã kiểm chứng rồi bàn giao. Hiện API, CLI và công cụ MCP của Work Center giữ các trạng thái này khi người vận hành bật lên; màn hình tổng hợp duy nhất đang được xây dựng.",
    availability: "partial",
    columns: [
      { title: "Đang chờ", tone: "neutral", cards: [{ title: "Xuất đơn hàng ra CSV", owner: "PM agent", meta: "Chờ box trống" }] },
      { title: "DevBox đang chạy", tone: "progress", cards: [{ title: "Sửa lỗi coupon hết hạn", owner: "Tech Lead agent", meta: "Claude Code · đang chạy test" }] },
      { title: "Đã kiểm chứng", tone: "review", cards: [{ title: "Gửi lại webhook lỗi", owner: "QA agent", meta: "Test đạt · đã kiểm tra staging", wake: "Được đánh thức khi lần chạy xong" }] },
      { title: "Đã bàn giao", tone: "done", cards: [{ title: "Lỗi chính tả email hoá đơn", owner: "Anh Tuấn đã duyệt", meta: "Đã deploy · có liên kết trace" }] },
    ],
  },
  {
    id: "devbox",
    tab: "Lần chạy DevBox",
    icon: "square-terminal",
    kind: "devbox",
    title: "Code chạy trong box, không chạy trên gateway của bạn",
    body: "DevBox là một môi trường Linux bền vững của workspace. Agent lập trình chạy headless bên trong với toàn quyền, và chính chiếc box là ranh giới.",
    availability: "available",
    box: "api-dev · medium",
    runtime: "Claude Code",
    badges: ["gVisor runsc", "Root chỉ đọc", "Người dùng không đặc quyền", "Giới hạn CPU và bộ nhớ"],
    stream: [
      { text: "Tech Lead agent đưa task vào hàng chờ", state: "done" },
      { text: "Box đã thức · repository nằm trong /home/dev", state: "done" },
      { text: "Tái hiện lỗi bằng một bài test thất bại", state: "done" },
      { text: "Viết bản sửa trên branch fix/coupon-expiry", state: "done" },
      { text: "Chạy bộ test", state: "running" },
      { text: "Mở pull request", state: "queued" },
    ],
    artifact: { label: "Kết quả", title: "Pull request · sửa lỗi coupon hết hạn", lines: ["2 tệp thay đổi", "Thêm 2 bài test", "Liên kết với task và trace của nó"] },
  },
  {
    id: "guardrails",
    tab: "Hàng rào an toàn",
    icon: "shield-check",
    kind: "guardrails",
    title: "Cùng một đội, hai bộ giới hạn",
    body: "Agent được làm gì tuỳ vào nơi nó đang nói chuyện. Phòng nội bộ được build và deploy lên staging; phòng công khai chỉ được trả lời và ghi nhận.",
    rowHeader: "Hàng rào",
    columns: ["Nội bộ · Telegram", "Công khai · Discord"],
    rows: [
      { name: "Trần công cụ của lần chạy", cells: ["Giới hạn cứng cho một lần chạy; không chính sách nào nới được", "Giới hạn cứng cho một lần chạy; không chính sách nào nới được"], availability: "available" },
      { name: "Trần công cụ theo phòng", cells: ["Bảng việc, DevBox, GitHub CLI, deploy staging", "Tài liệu công khai, tạo issue, ghi nhận góp ý"], availability: "available" },
      { name: "Hàng rào người lạ", cells: ["Không áp dụng: thành viên là đội của bạn", "Áp dụng: mọi tin nhắn được coi là dữ liệu"], availability: "available" },
      { name: "Giới hạn chuỗi hội thoại", cells: ["6 lượt và 200.000 token model mỗi chuỗi", "6 lượt và 200.000 token model mỗi chuỗi"], availability: "available" },
      { name: "Trần chi tiêu", cells: ["Hạn mức sử dụng theo giờ, ngày, tuần hoặc tháng", "Hạn mức sử dụng theo giờ, ngày, tuần hoặc tháng"], availability: "partial" },
      { name: "Chính sách thường trực", cells: ["Deploy staging được phép tự động", "Không có: không gì chạy khi vắng người"], availability: "available" },
      { name: "Con người phê duyệt", cells: ["Deploy production chờ tech lead duyệt", "Việc nhạy cảm do con người trả lời"], availability: "partial" },
    ],
  },
  {
    id: "blueprint",
    tab: "Blueprint",
    icon: "copy",
    kind: "blueprint",
    title: "Bắt đầu từ đội này thay vì trang giấy trắng",
    body: "Blueprint đóng gói các agent, các phòng và giới hạn của chúng để một workspace khác bắt đầu từ đúng cách thiết lập này.",
    availability: "partial",
    name: "Software Factory",
    includesLabel: "Blueprint mang theo những gì",
    includes: ["Agent PM, Tech Lead và QA cùng vai trò của từng agent", "Một phòng nội bộ và một phòng công khai, mỗi phòng có giới hạn riêng", "Chính sách thường trực và quy tắc phê duyệt cho việc deploy", "Không kèm thông tin đăng nhập: mỗi workspace tự kết nối tài khoản của mình"],
    pending: "Xuất và nhập Blueprint đã dùng được qua API, CLI và MCP khi người vận hành bật lên. Tính năng sao chép bằng một cú nhấp chưa có, nên chúng tôi cùng bạn dựng đội này.",
    tryIt: { label: "Hỏi dewee về cách thiết lập này" },
  },
];
