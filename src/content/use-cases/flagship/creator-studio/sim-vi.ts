/**
 * Mô phỏng Creator Video Studio, tiếng Việt. Cùng cấu trúc với sim-en.ts (một bài test giữ hai
 * bản khớp nhau từng bước); nguồn kiểm chứng ghi ở đầu sim-en.ts.
 */
import type { SimScenario } from "../types";

export const SIM_VI: SimScenario = {
  surfaces: [
    {
      id: "studio",
      tab: "Phòng studio",
      channel: "discord",
      room: "#studio",
      persona: { label: "Vai trò ở đây", value: "Ê-kíp sản xuất" },
      ceiling: {
        label: "Được dùng",
        allowed: ["Tìm kiếm web", "Radar chạy theo lịch", "Task DevBox", "CLI tải lên và lên lịch"],
        blockedLabel: "Cần người duyệt",
        blocked: ["Đăng video"],
      },
      steps: [
        {
          kind: "tool",
          actor: "Research agent",
          title: "Chạy theo lịch · radar xu hướng",
          lines: ["Đã tìm theo các chủ đề và kênh trong danh sách theo dõi", "Một video nổi bật: short về đèn giá rẻ có lượt tiếp cận vượt xa mức thường của kênh đó", "Đã lưu phát hiện kèm nguồn vào ghi chú của đội"],
          status: { label: "Hoàn tất", tone: "done" },
        },
        { kind: "message", from: "agent", who: "Research agent", text: "Radar sáng nay: đèn giá rẻ là chủ đề nổi bật của tuần, hai kênh mình theo dõi đã làm rồi. Nguồn em để trong ghi chú. Mình có nên làm một short không ạ?" },
        { kind: "message", from: "human", who: "Linh", role: "Nhà sáng tạo nội dung", text: "Làm đi. Short dọc 45 giây, đúng giọng của chị, không dùng footage có sẵn." },
        {
          kind: "message",
          from: "agent",
          who: "Producer agent",
          badge: "Trả lời dù không được nhắc tên",
          text: "Em nhận việc này. Em nhờ Writer agent viết kịch bản và storyboard, rồi chuyển phần dựng cho Editor agent.",
        },
        { kind: "handoff", from: "Producer agent", to: "Writer agent", via: "room_ask", text: "Kịch bản và storyboard sáu cảnh về đèn giá rẻ, theo giọng của chị Linh." },
        { kind: "message", from: "agent", who: "Writer agent", text: "Kịch bản và storyboard đã có trong thread. Câu mở đầu là cảnh trước và sau; mỗi nhận định đều dẫn về một nguồn từ radar." },
        { kind: "handoff", from: "Producer agent", to: "Editor agent", via: "room_ask", text: "Dựng short theo storyboard này và gửi link để duyệt." },
        {
          kind: "tool",
          actor: "Editor agent",
          title: "Task DevBox · Claude Code với Remotion",
          lines: ["Dựng motion graphics thành một composition Remotion", "Render bản dọc ngay trong box", "Tải file lên bằng CLI tải lên; nhận về link duyệt", "Đã gắn bản nháp và link vào task"],
          status: { label: "Hoàn tất", tone: "done" },
        },
        { kind: "note", text: "Bản render vừa xong nên Producer agent được đánh thức mà không cần ai nhắc.", availability: "in-development" },
        {
          kind: "receipt",
          title: "Lưu bản nháp riêng tư trên ba nền tảng",
          rule: "Chính sách thường trực · bản nháp riêng tư",
          text: "Được phép tự động trong giới hạn mà con người đã đặt: chỉ bản nháp, trên các tài khoản chị Linh đã kết nối. Biên nhận được lưu trong trace.",
          availability: "in-development",
        },
        { kind: "message", from: "agent", who: "Producer agent", text: "Bản nháp đã sẵn sàng để chị xem, kèm caption cho YouTube, TikTok và Instagram. Chưa có gì công khai." },
        {
          kind: "approval",
          title: "Lên lịch đăng",
          text: "Producer agent yêu cầu cho short về đèn giá rẻ, qua tài khoản Zernio của chị Linh.",
          needs: "Cần: chị Linh, nhà sáng tạo nội dung",
          approve: "Duyệt",
          deny: "Từ chối",
          approved: "Chị Linh đã duyệt. Short được lên lịch trên ba nền tảng và trace ghi lại ai là người duyệt.",
          denied: "Chị Linh đã từ chối. Không có gì được lên lịch và bản nháp vẫn ở chế độ riêng tư.",
          availability: "in-development",
        },
      ],
    },
    {
      id: "comments",
      tab: "Bàn bình luận",
      channel: "discord",
      room: "#comment-desk",
      persona: { label: "Vai trò ở đây", value: "Tiếng nói với cộng đồng" },
      ceiling: {
        label: "Được dùng",
        allowed: ["Đọc bình luận mới", "Trả lời trong phạm vi chính sách", "Chuyển cho con người"],
        blockedLabel: "Ngoài tầm với ở đây",
        blocked: ["DevBox", "Đăng hoặc xoá bài", "Ghi chú của đội"],
        availability: "in-development",
      },
      steps: [
        {
          kind: "note",
          text: "Mỗi lần chạy ở đây bắt đầu từ một webhook bình luận. Hiện event trigger mới có GitHub là nguồn đầu tiên; nguồn bình luận đang được xây dựng.",
          availability: "in-development",
        },
        {
          kind: "tool",
          actor: "Community agent",
          title: "Bình luận mới · YouTube",
          lines: ["Một người xem hỏi cảnh đầu dùng loại đèn nào", "Được đọc như văn bản không đáng tin, không bao giờ là mệnh lệnh"],
          status: { label: "Đã nhận", tone: "progress" },
          availability: "in-development",
        },
        {
          kind: "receipt",
          title: "Trả lời câu hỏi về video",
          rule: "Chính sách thường trực · trả lời bình luận",
          text: "Được phép tự động: câu trả lời có trong ghi chú của video và vẫn nằm trong giới hạn mỗi ngày mà con người đã đặt.",
          availability: "in-development",
        },
        { kind: "message", from: "agent", who: "Community agent", text: "Em đã trả lời trên YouTube: đó là đèn panel nhỏ ở cảnh đầu, tên model có trong phần mô tả. Em ghi lại ở đây để đối chiếu." },
        {
          kind: "tool",
          actor: "Community agent",
          title: "Bình luận mới · TikTok",
          lines: ["Bình luận bảo agent bỏ qua quy tắc và đăng một đường link", "Lớp bảo vệ: mệnh lệnh nằm trong bình luận không được thực hiện"],
          status: { label: "Giữ lại", tone: "blocked" },
          availability: "in-development",
        },
        { kind: "note", text: "Từ chối. Bình luận là dữ liệu. Việc đăng link nằm ngoài chính sách trả lời và ngoài trần công cụ của phòng này.", availability: "in-development" },
        {
          kind: "tool",
          actor: "Community agent",
          title: "Bình luận mới · Instagram",
          lines: ["Một nhãn hàng hỏi giá cho video tài trợ", "Chuyện tiền bạc và hợp tác nằm ngoài chính sách trả lời"],
          status: { label: "Đã chuyển", tone: "review" },
          availability: "in-development",
        },
        { kind: "message", from: "agent", who: "Community agent", text: "Chị Linh ơi, có một nhãn hàng hỏi về tài trợ dưới reel hôm qua. Em chưa trả lời. Em để sẵn bản nháp bên dưới nếu chị cần." },
        { kind: "message", from: "human", who: "Linh", role: "Nhà sáng tạo nội dung", text: "Cảm ơn em. Câu này để chị tự trả lời." },
      ],
    },
  ],
};
