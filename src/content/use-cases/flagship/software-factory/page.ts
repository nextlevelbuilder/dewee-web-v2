/**
 * Page copy for /use-cases/software-factory, EN + VI: the frame around the three engine blocks.
 * The scenario data lives next to this file (sim-*, mockups-*, telemetry-*). No metrics, no
 * customers: the page says plainly which parts are released and which are being built.
 * Inline markup: *em*, ==mark==, ~~scribble~~ (see src/lib/inline-markup.ts).
 */
import type { Bi } from "~/i18n/config";
import type { FlagshipPageCopy } from "../types";

export const PAGE: Bi<FlagshipPageCopy> = {
  en: {
    meta: {
      title: "Software Factory: an AI agent team that ships",
      description:
        "One dewee agent team builds in your internal Telegram room and helps your public Discord community, with DevBox runs, approvals and a trace for every change.",
      crumb: "Software Factory",
    },
    hero: {
      eyebrow: "Flagship use case · Software teams",
      title: "One agent team. *Two rooms.* Different limits in each.",
      lede: "In your internal Telegram room the team triages, fixes, tests and deploys to staging. In your public Discord it answers questions and files issues, and can touch nothing else. A person approves every production release.",
      note: "same agents, different house rules",
      primary: "Build this with us",
      secondary: "Watch the simulation",
      audience: "For outsourcing firms, SaaS and software companies",
    },
    honesty: {
      title: "What is real today, and what is not yet",
      body: "This page shows where the Software Factory is going. Team Rooms, DevBox runs, tool ceilings and traces are in stable releases; room limits, standing policies and completion wake-ups shipped in v3.70.0 and are switched on by the operator. The parts tagged *Partly shipped* or *In development* are still being built; we show them so you can judge the direction, not to sell them as finished.",
    },
    sim: {
      eyebrow: "Watch it work",
      title: "The same team, *seen from both sides*.",
      lede: "Switch between the internal room and the public community. The agents are the same; the persona, the tools and the limits are not.",
    },
    mockups: {
      eyebrow: "Inside the product",
      title: "Where the work *is visible*.",
      lede: "Four views of the same piece of work: its state, the box it runs in, the limits around it and the Blueprint that carries the setup.",
    },
    telemetry: {
      eyebrow: "Monitoring and outcomes",
      title: "Every change leaves *a record you can check*.",
      lede: "A trace for each run, a loop that feeds results back, and an honest list of what the team delivers and what you would measure.",
    },
    cta: {
      title: "Want this team in *your* rooms?",
      body: "Tell us which chat your engineers live in and where your community asks for help. We set up the agents, the limits and the approvals with you.",
      primary: "Talk to the team",
      secondary: "Ask dewee first",
      note: "you keep the merge button",
    },
  },
  vi: {
    meta: {
      title: "Software Factory: đội AI agent biết giao sản phẩm",
      description:
        "Một đội agent dewee vừa phát triển trong phòng Telegram nội bộ, vừa hỗ trợ cộng đồng Discord công khai, kèm DevBox, bước phê duyệt và trace cho mọi thay đổi.",
      crumb: "Software Factory",
    },
    hero: {
      eyebrow: "Tình huống tiêu biểu · Đội phần mềm",
      title: "Một đội agent. *Hai phòng.* Mỗi phòng một giới hạn.",
      lede: "Trong phòng Telegram nội bộ, đội agent phân loại, sửa lỗi, chạy test và deploy lên staging. Trong Discord công khai, chính đội đó trả lời câu hỏi, tạo issue và không chạm được vào thứ gì khác. Mỗi bản phát hành production đều do con người duyệt.",
      note: "cùng agent, khác nội quy",
      primary: "Cùng chúng tôi dựng đội này",
      secondary: "Xem mô phỏng",
      audience: "Dành cho công ty outsourcing, SaaS và công ty phần mềm",
    },
    honesty: {
      title: "Điều gì đã có thật, điều gì chưa",
      body: "Trang này cho thấy hướng đi của Software Factory. Team Room, các lần chạy DevBox, trần công cụ và trace đã có trong bản stable; giới hạn theo phòng, chính sách thường trực và cơ chế đánh thức khi xong việc đã phát hành ở v3.70.0 và do người vận hành bật. Những phần gắn nhãn *Đã có một phần* hoặc *Đang phát triển* vẫn đang được xây dựng; chúng tôi đưa lên để bạn đánh giá hướng đi, không phải để bán như thứ đã xong.",
    },
    sim: {
      eyebrow: "Xem đội làm việc",
      title: "Cùng một đội, *nhìn từ hai phía*.",
      lede: "Chuyển qua lại giữa phòng nội bộ và cộng đồng công khai. Agent vẫn là những agent đó; vai trò, công cụ và giới hạn thì khác.",
    },
    mockups: {
      eyebrow: "Bên trong sản phẩm",
      title: "Nơi công việc *hiện ra rõ ràng*.",
      lede: "Bốn góc nhìn về cùng một việc: trạng thái của nó, chiếc box nó chạy bên trong, các giới hạn bao quanh và Blueprint mang theo toàn bộ cách thiết lập.",
    },
    telemetry: {
      eyebrow: "Giám sát và kết quả",
      title: "Mỗi thay đổi để lại *một bản ghi kiểm tra được*.",
      lede: "Một trace cho mỗi lần chạy, một vòng lặp đưa kết quả quay về, và một danh sách thẳng thắn về những gì đội bàn giao cùng những gì bạn nên đo.",
    },
    cta: {
      title: "Muốn có đội này trong phòng *của bạn*?",
      body: "Hãy cho chúng tôi biết kỹ sư của bạn làm việc trong nhóm chat nào và cộng đồng của bạn hỏi ở đâu. Chúng tôi cùng bạn thiết lập agent, giới hạn và các bước phê duyệt.",
      primary: "Trao đổi với đội ngũ",
      secondary: "Hỏi dewee trước",
      note: "nút merge vẫn là của bạn",
    },
  },
};
