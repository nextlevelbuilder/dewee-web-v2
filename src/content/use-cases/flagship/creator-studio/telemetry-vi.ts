/**
 * Phần giám sát của Creator Video Studio, tiếng Việt: trace, vòng lặp cải thiện và những gì
 * creator nhận được. Cùng cấu trúc với telemetry-en.ts; nguồn kiểm chứng ghi ở đó.
 */
import type { TelemetryScenario } from "../types";

export const TELEMETRY_VI: TelemetryScenario = {
  trace: {
    title: "Một video, từ ý tưởng tới bài đăng đã lên lịch",
    body: "Mỗi bước của short về đèn giá rẻ đều để lại một span, nên bạn thấy được điều gì đã được nghiên cứu, thứ gì đã được render và ai đã duyệt bài đăng.",
    label: "Trace minh hoạ của một lần chạy, vẽ thành thác các span",
    spans: [
      { name: "Run", detail: "Producer agent nhận đề bài", depth: 0, start: 0, width: 100, availability: "available" },
      { name: "Model", detail: "Kế hoạch, kịch bản và storyboard", depth: 1, start: 2, width: 16, availability: "available" },
      { name: "Tool · DevBox", detail: "Composition, render, tải lên", depth: 1, start: 18, width: 44, availability: "available" },
      { name: "Chính sách · phê duyệt", detail: "Bản nháp được phép, việc đăng được duyệt", depth: 1, start: 62, width: 16, availability: "partial" },
      { name: "Bàn giao", detail: "Lên lịch và báo lại trong phòng", depth: 1, start: 78, width: 14, availability: "partial" },
      { name: "record_outcome", detail: "Kết quả từ nền tảng được báo về vào hôm sau", depth: 2, start: 92, width: 8, availability: "in-development" },
    ],
    gauges: [
      { label: "Thời gian", bound: "Bị chặn bởi thời hạn của mỗi lượt", fill: 64 },
      { label: "Token", bound: "Bị chặn bởi giới hạn token của chuỗi", fill: 37 },
      { label: "Ngân sách", bound: "Bị chặn bởi hạn mức sử dụng của workspace", fill: 28 },
    ],
  },
  loop: {
    title: "Kết quả quay về và thay đổi video kế tiếp",
    body: "Đăng bài chưa phải là điểm kết của bản ghi. Video chạy ra sao mới là bằng chứng để đánh giá kịch bản tiếp theo.",
    label: "Vòng lặp cải thiện, theo thứ tự",
    nodes: [
      { title: "Đăng bài", body: "Short đã duyệt được đăng đúng lịch và trace được đóng lại.", availability: "available" },
      { title: "record_outcome", body: "Mỗi ngày một lần, kết quả từ nền tảng được báo về cho lần chạy: lượt xem, tỷ lệ giữ chân và tỷ lệ nhấp.", availability: "in-development" },
      { title: "Optimizer", body: "Thay đổi đề xuất cho agent được chạy lại trên các ví dụ đã lưu và phải được duyệt trước khi áp dụng.", availability: "partial" },
      { title: "Canary và rollback", body: "Thay đổi đã duyệt chạy thử trên một phần công việc thật trước, và được rollback nếu kết quả kém đi.", availability: "partial" },
      { title: "Playbook", body: "Câu mở đầu và định dạng nào còn hiệu quả sẽ được ghi lại thành playbook để các agent của studio cùng dùng.", availability: "in-development" },
    ],
    returns: "Quay lại video kế tiếp",
  },
  outcomes: {
    title: "Studio bàn giao gì, và bạn đo điều gì",
    body: "Đây là các sản phẩm bàn giao của cách thiết lập này và nhóm chỉ số mà creator thường theo dõi. Chúng tôi không in số liệu khách hàng nào ở đây.",
    columns: { deliverable: "Sản phẩm bàn giao", cadence: "Nhịp độ", checkpoint: "Con người tham gia", kpi: "Nhóm chỉ số bạn theo dõi" },
    rows: [
      { deliverable: "Radar xu hướng, video nổi bật và đối thủ, kèm nguồn", cadence: "Hằng ngày", checkpoint: "Creator chọn nội dung sẽ làm", kpi: "Số ý tưởng được chọn so với số được đề xuất" },
      { deliverable: "Kịch bản và storyboard theo giọng của bạn", cadence: "Theo từng video", checkpoint: "Creator sửa hoặc duyệt kịch bản", kpi: "Số vòng chỉnh sửa mỗi kịch bản" },
      { deliverable: "Bản nháp đã render kèm link duyệt", cadence: "Theo từng video", checkpoint: "Creator xem từng bản dựng", kpi: "Thời gian từ ý tưởng tới bản nháp" },
      { deliverable: "Bài đăng đã lên lịch trên từng nền tảng", cadence: "Khi được duyệt", checkpoint: "Creator duyệt từng bài đăng", kpi: "Lượt xem, tỷ lệ giữ chân và tỷ lệ nhấp" },
      { deliverable: "Câu trả lời bình luận trong phạm vi chính sách", cadence: "Khi có bình luận", checkpoint: "Bình luận nhạy cảm chuyển cho creator", kpi: "Thời gian trả lời và tỷ lệ phải chuyển tiếp" },
      { deliverable: "Bản tóm tắt kết quả trong phòng studio", cadence: "Hằng ngày", checkpoint: "Creator đọc và điều chỉnh", kpi: "Tăng trưởng khán giả so với kế hoạch" },
    ],
    note: "Đây là nhóm chỉ số, không phải lời hứa. Con số của bạn tuỳ vào ngách nội dung, khán giả và mức độ bạn giao việc cho agent.",
  },
};
