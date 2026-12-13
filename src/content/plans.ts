/**
 * Deployment models and prices, from the deployment diagram supplied by the founders and
 * dewee docs/commercial-runtime-control-plane.md. Self-install (free to install, a $500/year
 * licence to connect channels) is the owners' decision. Vietnam: Self-install and On-Premises as plans;
 * the hosted Free plan below is where every visitor can start.
 */
import type { Bi } from "~/i18n/config";
import { SITE } from "~/content/site";

/**
 * The hosted Free plan every "start" call to action opens, in both languages: a workspace at app.dewee.sh with
 * these limits (dewee-app free-tier entitlements; the same numbers as the /pricing FAQ). Chat channels are not
 * part of it. The plan cards are unchanged: `plansFor("vi")` still lists Self-install and On-Premises only.
 */
export const CLOUD_FREE = {
  href: SITE.appUrl,
  limits: { agents: 1, members: 1, messagesPerMonth: 100, apiKeys: 1, channels: false },
} as const;

export type PlanId = "self-hosted" | "saas" | "dedicated" | "on-premises";

export type Plan = {
  id: PlanId;
  icon: string;
  name: Bi;
  price: Bi;
  period: Bi;
  tagline: Bi;
  includes: Bi<string[]>;
  tradeoffs: Bi<string[]>;
  cta: Bi;
  /** Site path the plan's call to action opens; without it the CTA opens the contact form for the plan. */
  ctaPath?: string;
  highlight?: boolean;
  /** Markets where this plan is offered; undefined = everywhere except where overridden */
  vietnam: boolean;
  /** Numeric USD price for structured data (the starting price for quote-led plans, the licence for Self-install) */
  priceUsd: number;
};

export const PLANS: Plan[] = [
  {
    id: "self-hosted",
    icon: "download",
    name: { en: "Self-install", vi: "Tự cài đặt" },
    price: { en: "$0", vi: "$0" },
    period: { en: "to install · $500/year per workspace to connect channels", vi: "để cài đặt · license $500/năm mỗi workspace để kết nối kênh chat" },
    tagline: { en: "Install dewee on your own machine and set it up yourself.", vi: "Tự cài dewee lên máy của bạn và tự thiết lập." },
    includes: {
      en: ["Standalone binary for macOS and Linux, or Docker", "Runs on your laptop, server or VPS", "Dashboard with guided onboarding", "Agents, providers and skills without a licence", "Channels unlock with a $500/year licence per workspace", "Your data stays on your machine"],
      vi: ["Bản chạy độc lập cho macOS, Linux, hoặc Docker", "Chạy trên laptop, máy chủ hoặc VPS của bạn", "Bảng điều khiển có hướng dẫn thiết lập từng bước", "Dùng agent, nhà cung cấp và skill không cần license", "Mở kết nối kênh chat với license $500/năm cho mỗi workspace", "Dữ liệu nằm trên máy của bạn"],
    },
    tradeoffs: {
      en: ["You run and update it yourself", "No setup help: On-Premises is the done-for-you option", "Chat channels need the licence"],
      vi: ["Bạn tự vận hành và cập nhật", "Không kèm hỗ trợ cài đặt: muốn chúng tôi làm giúp, hãy chọn On-Premises", "Kết nối kênh chat cần license"],
    },
    cta: { en: "Install dewee", vi: "Cài đặt dewee" },
    ctaPath: "/install",
    vietnam: true,
    priceUsd: 500,
  },
  {
    id: "saas",
    icon: "cloud",
    name: { en: "AaaS", vi: "AaaS" },
    price: { en: "$500", vi: "$500" },
    period: { en: "per year · about $42 a month", vi: "mỗi năm" },
    tagline: { en: "AI as a Service: start today on our shared cloud.", vi: "Bắt đầu ngay trên cloud dùng chung." },
    includes: {
      en: ["Hosted runtime gateway", "Customer control plane at app.dewee.sh", "Up to 25 agents, 25 members and 50,000 messages a month", "Agent, channel and skill templates", "Role-based access for your team", "14-day refund, no questions asked (one per account)"],
      vi: ["Runtime gateway được vận hành sẵn", "Bảng điều khiển tại app.dewee.sh", "Tối đa 25 agent, 25 thành viên và 50.000 tin nhắn mỗi tháng", "Mẫu agent, kênh và skill", "Phân quyền theo vai trò", "Hoàn tiền trong 14 ngày (một lần cho mỗi tài khoản)"],
    },
    tradeoffs: {
      en: ["Shared infrastructure, so a small chance of data exposure", "No custom runtime packages"],
      vi: ["Hạ tầng dùng chung, vẫn có một rủi ro nhỏ lộ dữ liệu", "Không cài thêm package cho runtime"],
    },
    cta: { en: "Start with AaaS", vi: "Bắt đầu với AaaS" },
    vietnam: false,
    priceUsd: 500,
  },
  {
    id: "dedicated",
    icon: "server",
    name: { en: "Dedicated on TOSE", vi: "Dedicated trên TOSE" },
    price: { en: "$500", vi: "$500" },
    period: { en: "per year licence + $99 TOSE credit deposit", vi: "mỗi năm + $99 ký quỹ TOSE" },
    tagline: { en: "Your own isolated runtime, one click away.", vi: "Runtime riêng, tách biệt, chỉ một cú click." },
    includes: {
      en: ["Isolated runtime on TOSE.sh (from 1 vCPU / 2 GB)", "Install the runtime packages and CLIs you need", "Same control plane and templates", "Licence-key activation", "Top up TOSE credits as you grow"],
      vi: ["Runtime tách biệt trên TOSE.sh (từ 1 vCPU / 2 GB)", "Tự cài package và CLI cần thiết", "Cùng bảng điều khiển và mẫu", "Kích hoạt bằng license key", "Nạp thêm credit TOSE khi mở rộng"],
    },
    tradeoffs: {
      en: ["Higher running cost than AaaS", "You look after your packages and credits", "Longer setup and a little more to learn"],
      vi: ["Chi phí vận hành cao hơn AaaS", "Bạn tự quản lý package và credit", "Triển khai lâu hơn, cần làm quen thêm"],
    },
    cta: { en: "Set up a dedicated runtime", vi: "Tạo runtime riêng" },
    highlight: true,
    vietnam: false,
    priceUsd: 500,
  },
  {
    id: "on-premises",
    icon: "hard-drive",
    name: { en: "On-Premises", vi: "On-Premises" },
    price: { en: "From $5K", vi: "Từ $5K" },
    period: { en: "custom quote · includes the $500/year licence", vi: "báo giá theo nhu cầu · đã gồm license $500/năm" },
    tagline: { en: "Everything on your hardware. We do the setup.", vi: "Mọi thứ trên hạ tầng của bạn. Chúng tôi lo cài đặt." },
    includes: {
      en: ["Runtime on your VPS or Mac mini", "5 custom workflows built with your team", "1 year of maintenance and updates", "Licence-key guard, billing switched off", "Runs inside your network"],
      vi: ["Runtime trên VPS hoặc Mac mini của bạn", "5 quy trình tuỳ chỉnh dựng cùng đội ngũ bạn", "1 năm bảo trì và cập nhật", "Bảo vệ bằng license key, không tính phí theo lượt", "Vận hành trong hạ tầng của bạn"],
    },
    tradeoffs: {
      en: ["Longer setup (1–3 weeks)", "You own the hardware"],
      vi: ["Thời gian triển khai 1–3 tuần", "Bạn sở hữu và quản lý phần cứng"],
    },
    cta: { en: "Get an on-prem quote", vi: "Nhận báo giá On-Premises" },
    vietnam: true,
    priceUsd: 5000,
  },
];

/** Plans shown for a locale: Vietnamese visitors see the plans marked `vietnam` (Self-install and On-Premises). */
export const plansFor = (locale: "en" | "vi") => (locale === "vi" ? PLANS.filter((p) => p.vietnam) : PLANS);

/**
 * The honest side-by-side on /pricing. Each row answers one question a buyer asks, per plan.
 * Sources: the founders' deployment diagram (pros/cons), docs/commercial-runtime-control-plane.md
 * (isolation, packages, licence), the homepage FAQ (setup time) and the owners' Self-install terms.
 */
export type PlanComparisonRow = { key: string; icon: string; label: Bi; values: Record<PlanId, Bi> };

export const PLAN_COMPARISON: PlanComparisonRow[] = [
  {
    key: "infrastructure",
    icon: "server",
    label: { en: "Infrastructure", vi: "Hạ tầng" },
    values: {
      "self-hosted": { en: "Your laptop, server or VPS", vi: "Laptop, máy chủ hoặc VPS của bạn" },
      saas: { en: "A shared VPS that we run", vi: "VPS dùng chung do chúng tôi vận hành" },
      dedicated: { en: "Your own runtime on TOSE.sh, from 1 vCPU / 2 GB", vi: "Runtime riêng trên TOSE.sh, từ 1 vCPU / 2 GB" },
      "on-premises": { en: "Your VPS or a Mac mini", vi: "VPS hoặc Mac mini của công ty bạn" },
    },
  },
  {
    key: "isolation",
    icon: "shield",
    label: { en: "Isolation", vi: "Mức tách biệt" },
    values: {
      "self-hosted": { en: "Physical: it runs on your machine", vi: "Tách biệt vật lý: chạy trên máy của bạn" },
      saas: { en: "Per workspace, on shared servers: a small chance of exposure remains", vi: "Theo workspace trên máy chủ dùng chung, vẫn còn rủi ro nhỏ" },
      dedicated: { en: "One isolated runtime per workspace", vi: "Mỗi workspace một runtime riêng" },
      "on-premises": { en: "Physical: the machine is yours", vi: "Tách biệt vật lý: máy là của bạn" },
    },
  },
  {
    key: "packages",
    icon: "package",
    label: { en: "Custom runtime packages", vi: "Cài package riêng cho runtime" },
    values: {
      "self-hosted": { en: "Yes, it is your machine", vi: "Có, máy là của bạn" },
      saas: { en: "No. Ask support for a curated package", vi: "Không. Gửi yêu cầu để đội ngũ xem xét" },
      dedicated: { en: "Yes, install your own packages and CLIs", vi: "Có, tự cài package và CLI" },
      "on-premises": { en: "Yes, agreed with you during setup", vi: "Có, thống nhất cùng bạn khi triển khai" },
    },
  },
  {
    key: "setup",
    icon: "timer",
    label: { en: "Setup time", vi: "Thời gian triển khai" },
    values: {
      "self-hosted": { en: "Run the install script, then onboard in the dashboard", vi: "Chạy script cài đặt, rồi thiết lập theo hướng dẫn" },
      saas: { en: "Same day", vi: "Trong ngày" },
      dedicated: { en: "Longer: provisioning, licence activation, a learning curve", vi: "Lâu hơn: khởi tạo, kích hoạt license, làm quen" },
      "on-premises": { en: "Usually 1–3 weeks, workflows included", vi: "Thường 1–3 tuần, gồm cả quy trình tuỳ chỉnh" },
    },
  },
  {
    key: "maintenance",
    icon: "wrench",
    label: { en: "Who maintains it", vi: "Ai bảo trì" },
    values: {
      "self-hosted": { en: "You do: updates and backups are yours", vi: "Bạn tự lo cập nhật và sao lưu" },
      saas: { en: "We do, all of it", vi: "Chúng tôi lo toàn bộ" },
      dedicated: { en: "You do, while TOSE runs the servers", vi: "Bạn tự lo, TOSE vận hành máy chủ" },
      "on-premises": { en: "We do for the first year; you own the hardware", vi: "Chúng tôi bảo trì năm đầu, bạn sở hữu phần cứng" },
    },
  },
  {
    key: "data",
    icon: "database",
    label: { en: "Where your data lives", vi: "Dữ liệu nằm ở đâu" },
    values: {
      "self-hosted": { en: "On your machine", vi: "Trên máy của bạn" },
      saas: { en: "On our shared servers", vi: "Trên máy chủ dùng chung của chúng tôi" },
      dedicated: { en: "In your runtime on TOSE.sh", vi: "Trong runtime riêng trên TOSE.sh" },
      "on-premises": { en: "Inside your company, on your hardware.", vi: "Trong công ty bạn, trên hạ tầng của bạn" },
    },
  },
  {
    key: "price",
    icon: "receipt",
    label: { en: "Price", vi: "Giá" },
    values: {
      "self-hosted": { en: "Free to install; $500 a year per workspace to connect channels", vi: "Cài đặt miễn phí; license $500 mỗi năm cho mỗi workspace để kết nối kênh chat" },
      saas: { en: "$500 a year", vi: "$500 mỗi năm" },
      dedicated: { en: "$500 a year + $99 TOSE credit deposit", vi: "$500 mỗi năm + $99 ký quỹ TOSE" },
      "on-premises": { en: "From $5K, custom quote, first-year licence included", vi: "Từ $5K theo báo giá, đã gồm license năm đầu" },
    },
  },
];
