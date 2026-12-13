/**
 * Page copy for /use-cases/creator-studio, EN + VI: the frame around the three engine blocks.
 * The scenario data lives next to this file (sim-*, mockups-*, telemetry-*). No metrics, no
 * customers: the page says plainly which parts are released, which are being built and which
 * tools are the creator's own.
 * Inline markup: *em*, ==mark==, ~~scribble~~ (see src/lib/inline-markup.ts).
 */
import type { Bi } from "~/i18n/config";
import type { FlagshipPageCopy } from "../types";

export const PAGE: Bi<FlagshipPageCopy> = {
  en: {
    meta: {
      title: "Creator Video Studio: an AI agent team on Discord",
      description:
        "A dewee agent team on Discord tracks trends, writes scripts, builds videos in a DevBox and prepares posts for YouTube, TikTok and Instagram. You approve.",
      crumb: "Creator Video Studio",
    },
    hero: {
      eyebrow: "Flagship use case · Creators",
      title: "From trend to scheduled video. *You approve every post.*",
      lede: "In one Discord room an agent team watches trends, writes the script, builds the video in a DevBox and prepares the posts. In a second room it answers comments inside a policy you set. Nothing goes public without you.",
      note: "you stay the face of the channel",
      primary: "Build this with us",
      secondary: "Watch the simulation",
      audience: "For creators, influencers, KOLs and KOCs",
    },
    honesty: {
      title: "What is real today, and what is not yet",
      body: "This page shows where the Creator Video Studio is going. Team Rooms on Discord, scheduled runs, web search, DevBox tasks and traces are in stable releases. Remotion, the upload CLI and the Zernio account are tools you bring: dewee runs them for you, it does not own them. Some *Available* parts, such as room limits, standing policies, completion wake-ups and outcome reporting, are in the stable release but off by default; we switch them on with you. Work Center has its API, CLI and MCP tools but not yet its single view, so it is tagged *Partly available*. The parts tagged *In development* are designed and being built; we show them so you can judge the direction, not to sell them as finished.",
    },
    sim: {
      eyebrow: "Watch it work",
      title: "One team, *a studio and a comment desk*.",
      lede: "Switch between the room where videos are made and the room where comments are answered. The agents are the same; the persona, the tools and the limits are not.",
    },
    mockups: {
      eyebrow: "Inside the product",
      title: "Where the work *is visible*.",
      lede: "Four views of the same video: its state, the box it is built in, the limits around it and the Blueprint that carries the setup.",
    },
    telemetry: {
      eyebrow: "Monitoring and outcomes",
      title: "Every video leaves *a record you can check*.",
      lede: "A trace for each run, a loop that feeds results back, and an honest list of what the studio delivers and what you would measure.",
    },
    cta: {
      title: "Want this studio behind *your* channel?",
      body: "Tell us where you publish and how you like to work. We set up the agents, the limits and the approvals with you, on the accounts you already have.",
      primary: "Talk to the team",
      secondary: "Ask dewee first",
      note: "you keep the publish button",
    },
  },
  vi: {
    meta: {
      title: "Creator Video Studio: đội AI agent trên Discord",
      description:
        "Đội agent dewee trên Discord theo dõi xu hướng, viết kịch bản, dựng video trong DevBox và chuẩn bị bài đăng cho YouTube, TikTok, Instagram. Bạn là người duyệt.",
      crumb: "Creator Video Studio",
    },
    hero: {
      eyebrow: "Tình huống tiêu biểu · Creator",
      title: "Từ xu hướng tới video đã lên lịch. *Bạn duyệt từng bài đăng.*",
      lede: "Trong một phòng Discord, đội agent theo dõi xu hướng, viết kịch bản, dựng video trong DevBox và chuẩn bị bài đăng. Ở phòng thứ hai, chính đội đó trả lời bình luận theo chính sách bạn đặt. Không gì được công khai khi chưa có bạn.",
      note: "bạn vẫn là gương mặt của kênh",
      primary: "Cùng chúng tôi dựng đội này",
      secondary: "Xem mô phỏng",
      audience: "Dành cho creator, influencer, KOL và KOC",
    },
    honesty: {
      title: "Điều gì đã có thật, điều gì chưa",
      body: "Trang này cho thấy hướng đi của Creator Video Studio. Team Room trên Discord, các lần chạy theo lịch, tìm kiếm web, task DevBox và trace đã có trong bản stable. Remotion, CLI tải lên và tài khoản Zernio là công cụ do bạn mang tới: dewee chạy chúng giúp bạn chứ không sở hữu chúng. Một số phần gắn nhãn *Đã có*, như giới hạn theo phòng, chính sách thường trực, đánh thức khi việc xong và báo cáo kết quả, nằm trong bản stable nhưng mặc định tắt; chúng tôi cùng bạn bật chúng lên. Work Center đã có API, CLI và công cụ MCP nhưng chưa có màn hình tổng hợp, nên được gắn nhãn *Đã có một phần*. Những phần gắn nhãn *Đang phát triển* đã được thiết kế và đang xây dựng; chúng tôi đưa lên để bạn đánh giá hướng đi, không phải để bán như thứ đã xong.",
    },
    sim: {
      eyebrow: "Xem đội làm việc",
      title: "Một đội, *một studio và một bàn trả lời bình luận*.",
      lede: "Chuyển qua lại giữa phòng làm video và phòng trả lời bình luận. Agent vẫn là những agent đó; vai trò, công cụ và giới hạn thì khác.",
    },
    mockups: {
      eyebrow: "Bên trong sản phẩm",
      title: "Nơi công việc *hiện ra rõ ràng*.",
      lede: "Bốn góc nhìn về cùng một video: trạng thái của nó, chiếc box nơi nó được dựng, các giới hạn bao quanh và Blueprint mang theo toàn bộ cách thiết lập.",
    },
    telemetry: {
      eyebrow: "Giám sát và kết quả",
      title: "Mỗi video để lại *một bản ghi kiểm tra được*.",
      lede: "Một trace cho mỗi lần chạy, một vòng lặp đưa kết quả quay về, và một danh sách thẳng thắn về những gì studio bàn giao cùng những gì bạn nên đo.",
    },
    cta: {
      title: "Muốn có studio này phía sau kênh *của bạn*?",
      body: "Hãy cho chúng tôi biết bạn đăng ở đâu và thích làm việc thế nào. Chúng tôi cùng bạn thiết lập agent, giới hạn và các bước phê duyệt, trên chính những tài khoản bạn đang có.",
      primary: "Trao đổi với đội ngũ",
      secondary: "Hỏi dewee trước",
      note: "nút đăng bài vẫn là của bạn",
    },
  },
};
