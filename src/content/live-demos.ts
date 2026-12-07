/**
 * Live demos: a use case's sample chat can be swapped for a real conversation with a sandbox
 * agent, served by the same website chat backend as the advisor (src/components/webchat).
 *
 * A demo is offered only when the chat backend lists its agent, so until an operator adds the
 * agent to the "Website chat" integration every page keeps its illustrative transcript. The copy
 * below therefore promises nothing about tools or colleagues: what a visitor sees is whatever the
 * agent really does. Suggestions are prompts for the visitor, not claims about results.
 */
import { pick, type Bi, type Locale } from "~/i18n/config";

export type LiveDemo = {
  /** Use case the demo belongs to (src/content/use-cases). */
  slug: string;
  /** Agent key the chat backend must list for the demo to be offered. */
  agent: string;
  title: Bi;
  greeting: Bi;
  placeholder: Bi;
  suggestions: Bi<string[]>;
};

export const LIVE_DEMOS: LiveDemo[] = [
  {
    slug: "ai-coworker-in-group-chats",
    agent: "demo-team-coworker",
    title: { en: "Team coworker sandbox", vi: "Sandbox đồng nghiệp AI" },
    greeting: {
      en: "Treat this like your team chat. Hand me a small piece of work and see how I pick it up.",
      vi: "Cứ xem đây là nhóm chat của đội bạn. Giao cho mình một việc nhỏ và xem mình nhận việc thế nào.",
    },
    placeholder: { en: "Give the coworker a task…", vi: "Giao một việc cho đồng nghiệp AI…" },
    suggestions: {
      en: ["Turn these notes into action items with owners", "Draft a polite reminder for an overdue task", "What should we check before Friday's launch?"],
      vi: ["Biến ghi chú này thành đầu việc có người phụ trách", "Soạn lời nhắc lịch sự cho một việc đã trễ hạn", "Cần kiểm tra gì trước buổi ra mắt thứ Sáu?"],
    },
  },
  {
    slug: "creative-ad-production",
    agent: "demo-creative-production",
    title: { en: "Creative production sandbox", vi: "Sandbox sản xuất sáng tạo" },
    greeting: {
      en: "Drop a short brief here, the way a creative director would in the team chat.",
      vi: "Gửi một brief ngắn vào đây, như cách giám đốc sáng tạo gửi vào nhóm chat.",
    },
    placeholder: { en: "Describe the campaign…", vi: "Mô tả chiến dịch…" },
    suggestions: {
      en: ["Three concepts for a Tet campaign for a coffee brand", "Write a 15-second script for an oat milk latte", "Turn that script into a six-frame storyboard"],
      vi: ["Ba ý tưởng cho chiến dịch Tết của một thương hiệu cà phê", "Viết kịch bản 15 giây cho món latte sữa yến mạch", "Dựng kịch bản đó thành storyboard sáu khung hình"],
    },
  },
];

export const liveDemoBySlug = (slug: string): LiveDemo | undefined => LIVE_DEMOS.find((d) => d.slug === slug);

/** Labels around the demo, shared by every page that shows one. */
export const LIVE_DEMO_UI: Bi<{
  hint: string;
  start: string;
  starting: string;
  failed: string;
  back: string;
  caption: string;
  subtitle: string;
  intro: string;
}> = {
  en: {
    hint: "Prefer to try it yourself? Talk to a sandbox agent right here.",
    start: "Try it live",
    starting: "Opening the sandbox…",
    failed: "The sandbox could not be opened. Please try again in a moment.",
    back: "Back to the example",
    caption: "Live sandbox. A real dewee agent answers, so replies can be wrong and nothing here is advice.",
    subtitle: "Live sandbox · a real agent answers",
    intro: "This is a public sandbox. Please don't share passwords, API keys or personal data.",
  },
  vi: {
    hint: "Muốn tự mình thử? Trò chuyện với agent sandbox ngay tại đây.",
    start: "Dùng thử trực tiếp",
    starting: "Đang mở sandbox…",
    failed: "Chưa mở được sandbox. Bạn thử lại sau ít phút nhé.",
    back: "Quay lại ví dụ",
    caption: "Sandbox trực tiếp. Agent dewee thật đang trả lời nên câu trả lời có thể sai và không phải lời tư vấn.",
    subtitle: "Sandbox trực tiếp · agent thật trả lời",
    intro: "Đây là sandbox công khai. Vui lòng không gửi mật khẩu, API key hay dữ liệu cá nhân.",
  },
};

/** Homepage section that lets a visitor pick one of the demos. */
export const HOME_LIVE_DEMOS: Bi<{ eyebrow: string; title: string; lede: string; pick: string; read: string }> = {
  en: {
    eyebrow: "See it in a chat",
    title: "Two jobs, *as they look* in the chat.",
    lede: "Pick a job and read how the conversation goes. Where a sandbox agent is switched on, you can take over the keyboard and try it yourself.",
    pick: "Choose a job",
    read: "Read the full case",
  },
  vi: {
    eyebrow: "Xem trong khung trò chuyện",
    title: "Hai công việc, *đúng như* trong khung chat.",
    lede: "Chọn một việc và đọc xem cuộc trò chuyện diễn ra thế nào. Ở nơi agent sandbox đã được bật, bạn có thể tự gõ để dùng thử.",
    pick: "Chọn một công việc",
    read: "Đọc toàn bộ ứng dụng",
  },
};

/** Everything the browser island needs for one demo, already in the visitor's language. */
export type LiveDemoStrings = {
  agent: string;
  title: string;
  subtitle: string;
  greeting: string;
  intro: string;
  placeholder: string;
  suggestions: string[];
  start: string;
  starting: string;
  failed: string;
};

export function liveDemoStrings(demo: LiveDemo, locale: Locale): LiveDemoStrings {
  const ui = pick(LIVE_DEMO_UI, locale);
  return {
    agent: demo.agent,
    title: pick(demo.title, locale),
    subtitle: ui.subtitle,
    greeting: pick(demo.greeting, locale),
    intro: ui.intro,
    placeholder: pick(demo.placeholder, locale),
    suggestions: pick(demo.suggestions, locale),
    start: ui.start,
    starting: ui.starting,
    failed: ui.failed,
  };
}
