/**
 * Phần đo lường của Agency mạng xã hội, tiếng Việt. Cùng cấu trúc với telemetry-en.ts; nguồn kiểm
 * chứng ghi ở đầu telemetry-en.ts. Bảng kết quả chỉ nêu nhóm chỉ số, không có số liệu khách hàng.
 */
import type { TelemetryScenario } from "../types";

export const TELEMETRY_VI: TelemetryScenario = {
  trace: {
    title: "Một lịch nội dung, từ brief tới bài đã đăng",
    body: "Mỗi bước của lịch nội dung tháng đều để lại một span, nên quản lý khách hàng thấy được ai soạn, ai duyệt và bài nào đã lên, không cần kéo ngược cả đoạn chat.",
    label: "Trace minh hoạ của một lần chạy, vẽ thành thác các span",
    spans: [
      { name: "Run", detail: "Planner agent nhận brief", depth: 0, start: 0, width: 100, availability: "available" },
      { name: "Model", detail: "Lên kế hoạch tháng và hỏi đồng nghiệp", depth: 1, start: 2, width: 12, availability: "available" },
      { name: "Tool · bản nháp", detail: "Caption và các phương án hình", depth: 1, start: 14, width: 34, availability: "available" },
      { name: "Chính sách · phê duyệt", detail: "Khách chốt, được phép lên lịch", depth: 1, start: 48, width: 20, availability: "partial" },
      { name: "Bàn giao", detail: "Bài vào hàng chờ, báo cho cả hai phòng", depth: 1, start: 68, width: 16, availability: "partial" },
      { name: "record_outcome", detail: "Lượt tiếp cận và tương tác được báo về", depth: 2, start: 86, width: 12, availability: "in-development" },
    ],
    gauges: [
      { label: "Thời gian", bound: "Giới hạn bởi thời gian chờ của lượt", fill: 52 },
      { label: "Token", bound: "Giới hạn bởi trần token của chuỗi", fill: 37 },
      { label: "Ngân sách", bound: "Giới hạn bởi trần sử dụng của workspace", fill: 19 },
    ],
  },
  loop: {
    title: "Kết quả quay về và định hình lịch tuần sau",
    body: "Đăng bài chưa phải là điểm kết thúc của bản ghi. Cách khán giả phản hồi chính là bằng chứng để đánh giá lịch nội dung tiếp theo.",
    label: "Vòng lặp cải tiến, theo thứ tự",
    nodes: [
      { title: "Đăng bài", body: "Các bài đã chốt được đăng qua công cụ lên lịch và trace được đóng lại.", availability: "available" },
      { title: "record_outcome", body: "Mỗi ngày một lần, kết quả bên ngoài được báo về cho đúng những bài đã tạo ra nó: lượt tiếp cận, tương tác và tốc độ trả lời bình luận.", availability: "in-development" },
      { title: "Optimizer", body: "Các thay đổi đề xuất cho agent được chạy lại trên những ví dụ đã lưu và phải được duyệt trước khi áp dụng.", availability: "partial" },
      { title: "Canary và rollback", body: "Thay đổi đã duyệt chạy thử trên một phần lưu lượng thật trước, và được rollback nếu kết quả kém đi.", availability: "partial" },
      { title: "Playbook", body: "Những gì hiệu quả bền vững với một khách hàng được ghi lại thành playbook mà các agent của khách đó dùng chung.", availability: "in-development" },
    ],
    returns: "Quay lại lịch nội dung tuần sau",
  },
  outcomes: {
    title: "Agency nhận được gì, và bạn đo điều gì",
    body: "Đây là những gì cách thiết lập này bàn giao và các nhóm chỉ số mà agency thường theo dõi tương ứng. Chúng tôi không in số liệu của khách hàng nào ở đây.",
    columns: { deliverable: "Sản phẩm bàn giao", cadence: "Tần suất", checkpoint: "Con người tham gia", kpi: "Nhóm chỉ số bạn theo dõi" },
    rows: [
      { deliverable: "Lịch nội dung kèm caption và các phương án hình", cadence: "Hằng tháng, chỉnh hằng tuần", checkpoint: "Khách hàng chốt trước khi lên lịch", kpi: "Số bài bàn giao so với kế hoạch" },
      { deliverable: "Bài đăng chỉnh theo từng nền tảng, vào hàng chờ của công cụ lên lịch", cadence: "Theo từng bài đã duyệt", checkpoint: "Quản lý khách hàng kiểm tra ngẫu nhiên hàng chờ", kpi: "Độ đều đặn khi đăng bài" },
      { deliverable: "Trả lời bình luận và câu hỏi trong hộp thư", cadence: "Khi có tin nhắn đến", checkpoint: "Câu trả lời lấy từ kiến thức khách hàng đã duyệt", kpi: "Thời gian phản hồi đầu tiên" },
      { deliverable: "Ca chuyển cho người thật kèm mạch hội thoại và bản tóm tắt", cadence: "Khi phát sinh", checkpoint: "Quản lý khách hàng chịu trách nhiệm mọi ca nhạy cảm", kpi: "Thời gian xử lý xong" },
      { deliverable: "Báo cáo hiệu quả cho từng khách hàng", cadence: "Hằng tuần", checkpoint: "Quản lý khách hàng đọc trước khi gửi khách", kpi: "Lượt tiếp cận và tỷ lệ tương tác" },
      { deliverable: "Một workspace cho mỗi khách hàng mới", cadence: "Khi ký khách hàng mới", checkpoint: "Chủ agency duyệt từng workspace", kpi: "Thời gian từ lúc ký tới lịch nội dung đầu tiên" },
    ],
    note: "Đây là nhóm chỉ số, không phải lời hứa. Con số của bạn tuỳ vào khách hàng, khán giả của họ và mức độ bạn giao việc cho agent.",
  },
};
