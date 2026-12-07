/**
 * Flagship showcase pages: long-form, interactive stories that sit next to the fourteen short
 * use cases. Each one is a static route (src/pages/[...lang]/use-cases/<slug>.astro) built from
 * the same three engine blocks and one `FlagshipScenario`.
 *
 * This registry is what /use-cases and the homepage link to, in display order. A flagship slug
 * must not equal a slug in USE_CASES, because both live under /use-cases/ (a test checks it).
 * Only type imports from `~/…` are allowed here, so the content test can run in plain vitest.
 */
import type { Bi } from "~/i18n/config";
import type { IconName } from "~/components/ui/icon-paths";
import type { ChannelId } from "../types";
import type { FlagshipScenario } from "./types";
import { SOFTWARE_FACTORY } from "./software-factory";
import { CREATOR_STUDIO } from "./creator-studio";
import { SOCIAL_AGENCY } from "./social-agency";

export type { Availability, FlagshipScenario, MockupTab, SimScenario, SimStep, SimSurface, TelemetryScenario } from "./types";
export { FLAGSHIP_UI } from "./ui";

/** Date the flagship copy was last checked against the dewee repository (Article JSON-LD dates). */
export const FLAGSHIPS_REVIEWED = "2026-12-07";

export type Flagship = {
  slug: string;
  icon: IconName;
  /** Short card title and summary for /use-cases and the homepage */
  title: Bi;
  summary: Bi;
  audience: Bi;
  channels: ChannelId[];
  scenario: Bi<FlagshipScenario>;
};

export const FLAGSHIPS: Flagship[] = [
  {
    slug: "software-factory",
    icon: "factory",
    title: { en: "Software Factory", vi: "Software Factory" },
    summary: {
      en: "One agent team builds in your internal Telegram room and helps your public Discord community, under different limits in each.",
      vi: "Một đội agent vừa phát triển trong phòng Telegram nội bộ, vừa hỗ trợ cộng đồng Discord công khai, với giới hạn riêng cho từng nơi.",
    },
    audience: { en: "Outsourcing firms, SaaS and software companies", vi: "Công ty outsourcing, SaaS và công ty phần mềm" },
    channels: ["telegram", "discord"],
    scenario: SOFTWARE_FACTORY,
  },
  {
    slug: "creator-studio",
    icon: "clapperboard",
    title: { en: "Creator Video Studio", vi: "Creator Video Studio" },
    summary: {
      en: "One agent team turns a trend into a scheduled video in your Discord studio and answers comments inside a policy you set.",
      vi: "Một đội agent biến xu hướng thành video đã lên lịch ngay trong studio Discord của bạn, và trả lời bình luận theo chính sách bạn đặt.",
    },
    audience: { en: "Creators, influencers, KOLs and KOCs", vi: "Creator, influencer, KOL và KOC" },
    channels: ["discord"],
    scenario: CREATOR_STUDIO,
  },
  {
    slug: "social-agency",
    icon: "megaphone",
    title: { en: "Social Media Agency", vi: "Agency mạng xã hội" },
    summary: {
      en: "One agent team plans, drafts, replies and reports for every client, each in a workspace of its own, and nothing is published without a sign-off.",
      vi: "Một đội agent lên lịch, soạn bài, trả lời và báo cáo cho từng khách hàng, mỗi khách một workspace riêng, và không bài nào được đăng khi chưa chốt.",
    },
    audience: { en: "Creative, digital marketing and social agencies", vi: "Agency sáng tạo, digital marketing và mạng xã hội" },
    channels: ["telegram", "discord", "pancake"],
    scenario: SOCIAL_AGENCY,
  },
];

export const flagshipBySlug = (slug: string): Flagship | undefined => FLAGSHIPS.find((f) => f.slug === slug);

/** Copy for the flagship strip on /use-cases and the homepage. */
export const FLAGSHIP_STRIP: Bi<{ eyebrow: string; title: string; lede: string; read: string; tag: string; label: string }> = {
  en: {
    eyebrow: "Flagship showcase",
    title: "See a whole team *at work*.",
    lede: "A longer, interactive story: play the conversation, open the product views and follow the trace.",
    read: "Open the showcase",
    tag: "Interactive",
    label: "Flagship showcases",
  },
  vi: {
    eyebrow: "Tình huống tiêu biểu",
    title: "Xem cả một đội *đang làm việc*.",
    lede: "Một câu chuyện dài hơn, có tương tác: phát lại cuộc hội thoại, mở các màn hình sản phẩm và lần theo trace.",
    read: "Mở trang minh hoạ",
    tag: "Có tương tác",
    label: "Các tình huống tiêu biểu",
  },
};
