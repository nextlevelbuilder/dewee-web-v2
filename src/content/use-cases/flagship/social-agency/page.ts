/**
 * Page copy for /use-cases/social-agency, EN + VI: the frame around the three engine blocks.
 * The scenario data lives next to this file (sim-*, mockups-*, telemetry-*). No metrics, no
 * customers: the page says plainly which parts are released and which are being built, and
 * that the scheduler is a third-party service the agency connects.
 * Inline markup: *em*, ==mark==, ~~scribble~~ (see src/lib/inline-markup.ts).
 */
import type { Bi } from "~/i18n/config";
import type { FlagshipPageCopy } from "../types";

export const PAGE: Bi<FlagshipPageCopy> = {
  en: {
    meta: {
      title: "Social Media Agency: an AI team per client",
      description:
        "One dewee agent team plans the calendar, drafts posts, answers comments and reports weekly, with a separate workspace and a human sign-off for each client.",
      crumb: "Social Media Agency",
    },
    hero: {
      eyebrow: "Flagship use case · Social agencies",
      title: "One agent team. *Every client* in a workspace of its own.",
      lede: "In your agency room the team plans the calendar, writes the posts and sends the weekly report. In the client's room it waits for a sign-off. On the client's page it answers comments and inbox messages, and hands complaints to your account manager.",
      note: "nothing goes out unsigned",
      primary: "Build this with us",
      secondary: "Watch the simulation",
      audience: "For creative, digital marketing and social agencies",
    },
    honesty: {
      title: "What is real today, and what is not yet",
      body: "This page shows where the Social Media Agency setup is going. Team Rooms, image generation, schedules, Pancake and Facebook replies, human handoff, separate workspaces and traces are in stable releases. Per-room limits, standing policies and outcome reporting are in the stable release too, switched on by your operator. Work Center and Blueprints are *Partly shipped*. Posting runs through a scheduler you connect yourself, such as Zernio, which is a third-party service. The parts tagged *In development* are designed and being built; we show them so you can judge the direction, not to sell them as finished.",
    },
    sim: {
      eyebrow: "Watch it work",
      title: "One client, *seen from three sides*.",
      lede: "Switch between the agency room, the client's room and the client's public page. The agents are the same; the persona, the tools and the limits are not.",
    },
    mockups: {
      eyebrow: "Inside the product",
      title: "Where the work *is visible*.",
      lede: "Three views of the same month: the state of every post, the limits around each surface and the Blueprint that starts the next client.",
    },
    telemetry: {
      eyebrow: "Monitoring and outcomes",
      title: "Every post leaves *a record you can check*.",
      lede: "A trace for each calendar, a loop that feeds results back, and an honest list of what the team delivers and what you would measure.",
    },
    cta: {
      title: "Want this team for *your* clients?",
      body: "Tell us which chat your account managers live in and which pages you look after. We set up the agents, the limits and the sign-offs with you, one client at a time.",
      primary: "Talk to the team",
      secondary: "Ask dewee first",
      note: "your clients stay yours",
    },
  },
  vi: {
    meta: {
      title: "Agency mạng xã hội: mỗi khách một đội AI",
      description:
        "Một đội agent dewee lên lịch nội dung, soạn bài, trả lời bình luận và gửi báo cáo tuần, với workspace riêng và bước chốt của con người cho từng khách hàng.",
      crumb: "Agency mạng xã hội",
    },
    hero: {
      eyebrow: "Tình huống tiêu biểu · Agency social",
      title: "Một đội agent. *Mỗi khách hàng* một workspace.",
      lede: "Trong phòng của agency, đội agent lên lịch nội dung, viết bài và gửi báo cáo tuần. Trong phòng của khách, đội chờ khách chốt. Trên trang của khách, đội trả lời bình luận, tin nhắn hộp thư và chuyển khiếu nại cho account manager của bạn.",
      note: "chưa chốt thì chưa đăng",
      primary: "Cùng chúng tôi dựng đội này",
      secondary: "Xem mô phỏng",
      audience: "Dành cho agency sáng tạo, digital marketing và mạng xã hội",
    },
    honesty: {
      title: "Điều gì đã có thật, điều gì chưa",
      body: "Trang này cho thấy hướng đi của cách thiết lập Agency mạng xã hội. Team Room, tạo hình ảnh, lịch chạy định kỳ, trả lời trên Pancake và Facebook, human handoff, workspace tách riêng và trace đã có trong bản stable. Giới hạn theo từng phòng, chính sách thường trực và báo cáo kết quả cũng đã có trong bản stable, do người vận hành bật. Work Center và Blueprint được gắn nhãn *Đã có một phần*. Việc đăng bài đi qua một công cụ lên lịch do bạn tự kết nối, ví dụ Zernio, vốn là dịch vụ của bên thứ ba. Những phần gắn nhãn *Đang phát triển* đã được thiết kế và đang xây dựng; chúng tôi đưa lên để bạn đánh giá hướng đi, không phải để bán như thứ đã xong.",
    },
    sim: {
      eyebrow: "Xem đội làm việc",
      title: "Một khách hàng, *nhìn từ ba phía*.",
      lede: "Chuyển qua lại giữa phòng của agency, phòng của khách và trang công khai của khách. Agent vẫn là những agent đó; vai trò, công cụ và giới hạn thì khác.",
    },
    mockups: {
      eyebrow: "Bên trong sản phẩm",
      title: "Nơi công việc *hiện ra rõ ràng*.",
      lede: "Ba góc nhìn về cùng một tháng: trạng thái của từng bài đăng, các giới hạn quanh mỗi nơi làm việc và Blueprint dùng để bắt đầu khách hàng tiếp theo.",
    },
    telemetry: {
      eyebrow: "Giám sát và kết quả",
      title: "Mỗi bài đăng để lại *một bản ghi kiểm tra được*.",
      lede: "Một trace cho mỗi lịch nội dung, một vòng lặp đưa kết quả quay về, và một danh sách thẳng thắn về những gì đội bàn giao cùng những gì bạn nên đo.",
    },
    cta: {
      title: "Muốn có đội này cho khách hàng *của bạn*?",
      body: "Hãy cho chúng tôi biết các quản lý khách hàng của bạn làm việc trong nhóm chat nào và bạn đang chăm những trang nào. Chúng tôi cùng bạn thiết lập agent, giới hạn và các bước chốt, lần lượt từng khách hàng.",
      primary: "Trao đổi với đội ngũ",
      secondary: "Hỏi dewee trước",
      note: "khách của bạn vẫn là của bạn",
    },
  },
};
