/**
 * Phần đo lường của Software Factory, tiếng Việt. Cùng cấu trúc với telemetry-en.ts; nguồn kiểm
 * chứng ghi ở đầu telemetry-en.ts. Bảng kết quả chỉ nêu nhóm chỉ số, không có số liệu khách hàng.
 */
import type { TelemetryScenario } from "../types";

export const TELEMETRY_VI: TelemetryScenario = {
  trace: {
    title: "Một lần chạy, từ yêu cầu tới kết quả",
    body: "Mỗi bước của lần sửa lỗi coupon đều để lại một span, nên người review lần theo được nhân quả thay vì đọc ngược cả đoạn chat.",
    label: "Trace minh hoạ của một lần chạy, vẽ thành thác các span",
    spans: [
      { name: "Run", detail: "PM agent nhận báo lỗi", depth: 0, start: 0, width: 100, availability: "available" },
      { name: "Model", detail: "Lập kế hoạch và hỏi đồng nghiệp", depth: 1, start: 2, width: 14, availability: "available" },
      { name: "Tool · DevBox", detail: "Bản sửa, test, pull request", depth: 1, start: 16, width: 46, availability: "available" },
      { name: "Chính sách · phê duyệt", detail: "Staging được phép, production được duyệt", depth: 1, start: 62, width: 18, availability: "partial" },
      { name: "Bàn giao", detail: "Deploy và trả lời trong phòng", depth: 1, start: 80, width: 12, availability: "partial" },
      { name: "record_outcome", detail: "Kết quả được báo về vào hôm sau", depth: 2, start: 92, width: 8, availability: "in-development" },
    ],
    gauges: [
      { label: "Thời gian", bound: "Bị chặn bởi thời hạn của mỗi lượt", fill: 58 },
      { label: "Token", bound: "Bị chặn bởi giới hạn token của chuỗi", fill: 41 },
      { label: "Ngân sách", bound: "Bị chặn bởi hạn mức sử dụng của workspace", fill: 23 },
    ],
  },
  loop: {
    title: "Kết quả quay về và thay đổi lần chạy sau",
    body: "Bàn giao chưa phải là điểm kết của bản ghi. Điều xảy ra sau đó mới là bằng chứng để đánh giá thay đổi kế tiếp.",
    label: "Vòng lặp cải thiện, theo thứ tự",
    nodes: [
      { title: "Bàn giao", body: "Bản sửa được deploy và trace được đóng lại.", availability: "available" },
      { title: "record_outcome", body: "Mỗi ngày một lần, kết quả bên ngoài được báo về cho lần chạy: bản sửa có trụ được không, pull request có bị revert không.", availability: "in-development" },
      { title: "Optimizer", body: "Thay đổi đề xuất cho agent được chạy lại trên các ví dụ đã lưu và phải được duyệt trước khi áp dụng.", availability: "partial" },
      { title: "Canary và rollback", body: "Thay đổi đã duyệt chạy thử trên một phần lưu lượng thật trước, và được rollback nếu kết quả kém đi.", availability: "partial" },
      { title: "Playbook", body: "Cách làm nào còn hiệu quả sẽ được ghi lại thành playbook để các agent trong đội cùng dùng.", availability: "in-development" },
    ],
    returns: "Quay lại lần chạy kế tiếp",
  },
  outcomes: {
    title: "Đội nhận được gì, và bạn đo điều gì",
    body: "Đây là các sản phẩm bàn giao của cách thiết lập này và nhóm chỉ số mà các đội thường theo dõi. Chúng tôi không in số liệu khách hàng nào ở đây.",
    columns: { deliverable: "Sản phẩm bàn giao", cadence: "Nhịp độ", checkpoint: "Con người tham gia", kpi: "Nhóm chỉ số bạn theo dõi" },
    rows: [
      { deliverable: "Báo lỗi đã phân loại, kèm các bước tái hiện", cadence: "Khi có báo lỗi", checkpoint: "Tech lead xem lại mức ưu tiên", kpi: "Thời gian từ lúc báo tới lúc phân loại" },
      { deliverable: "Pull request kèm test, chạy trong DevBox", cadence: "Theo từng task", checkpoint: "Kỹ sư review và merge", kpi: "Thời gian review mỗi pull request" },
      { deliverable: "Các lần deploy staging có biên nhận", cadence: "Sau mỗi bản sửa được merge", checkpoint: "Chính sách thường trực do con người đặt", kpi: "Tần suất deploy" },
      { deliverable: "Các bản phát hành production", cadence: "Khi được duyệt", checkpoint: "Tech lead duyệt từng lần", kpi: "Tỷ lệ thay đổi gây lỗi" },
      { deliverable: "Câu trả lời cho cộng đồng và issue đã tạo", cadence: "Khi có câu hỏi", checkpoint: "Đội trả lời các luồng nhạy cảm", kpi: "Thời gian phản hồi đầu tiên" },
      { deliverable: "Bản tóm tắt bàn giao trong phòng của đội", cadence: "Hằng tuần", checkpoint: "Trưởng nhóm đọc và điều chỉnh", kpi: "Khối lượng bàn giao so với kế hoạch" },
    ],
    note: "Đây là nhóm chỉ số, không phải lời hứa. Con số của bạn tuỳ vào codebase, người review và mức độ bạn giao việc cho agent.",
  },
};
