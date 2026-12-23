import type { Bi } from "~/i18n/config";

/** Facts that appear across the site. Numbers carry their source in comments. */
export const SITE = {
  name: "dewee",
  domain: "dewee.sh",
  url: "https://dewee.sh",
  email: "hi@nextlevelbuilder.io",
  owner: "NextLevelBuilder.io",
  ownerUrl: "https://nextlevelbuilder.io",
  appUrl: "https://app.dewee.sh",
  cdn: "https://cdn.dewee.sh",
  /** Google Tag Manager container; loaded on production only, behind Consent Mode (see GoogleTagManager.astro). */
  gtmId: "GTM-TQX8KNXV",
  tagline: {
    en: "The hard part is ours. The future is yours.",
    vi: "Phần khó để chúng tôi lo. Tương lai là của bạn.",
  } satisfies Bi,
  /**
   * The product positioning, used where the site describes itself (default OG card, llms.txt).
   * The tagline above is the secondary brand line (footer, default OG title).
   */
  description: {
    en: "dewee is the multiplayer agent platform: people and AI agents work as one team, with lead agents that delegate, a shared task board, human approval and the chat channels your team already uses.",
    vi: "dewee là nền tảng cộng tác giữa con người và AI agent: agent trưởng nhóm giao việc cho các agent khác, bảng công việc chung, con người phê duyệt, và tất cả diễn ra ngay trong các kênh chat đội ngũ đang dùng.",
  } satisfies Bi,
} as const;

/**
 * The self-install route shown on /install. The port is where the install script and the Docker
 * compose file start the dashboard (the customer control plane, dewee-app): it MUST match the
 * product installer's `DEWEE_APP_PORT` default in the dewee repo (scripts/install-self-hosted.sh).
 */
const SELF_INSTALL_PORT = 4321;
export const SELF_INSTALL = {
  port: SELF_INSTALL_PORT,
  dashboardUrl: `http://localhost:${SELF_INSTALL_PORT}`,
  commands: {
    /** Standalone binary on macOS or Linux (amd64 and arm64) */
    script: "curl -fsSL https://dewee.sh/install.sh | bash",
    /** Docker on macOS or Linux: fetch the compose file, then start it */
    docker: ["curl -fsSL https://dewee.sh/docker-compose.yml -o docker-compose.yml", "docker compose up -d"],
    /** Docker Desktop on Windows, in PowerShell */
    dockerWindows: ["iwr https://dewee.sh/docker-compose.yml -OutFile docker-compose.yml", "docker compose up -d"],
  },
} as const;

/** The dewee Chrome extension (side panel client) on the Chrome Web Store. */
export const CHROME_EXTENSION = {
  id: "fckahaihlmpbcldmlopffgmocflpnjha",
  get storeUrl() {
    return `https://chromewebstore.google.com/detail/${this.id}`;
  },
} as const;

export const SOCIAL = {
  discord: { label: "Discord", href: "https://dewee.sh/discord", target: "https://discord.gg/eFtJerUrfw" },
  facebook: { label: "Facebook", href: "https://dewee.sh/facebook", target: "https://www.facebook.com/GoClawVietNam" },
  x: { label: "X", href: "https://x.com/nlb_io" },
  github: { label: "GitHub", href: "https://github.com/nextlevelbuilder" },
  email: { label: "Email", href: "mailto:hi@nextlevelbuilder.io" },
} as const;

/** Brand-link redirects served by the worker (see src/lib/server/edge-routes.ts). */
export const BRAND_REDIRECTS: Record<string, string> = {
  "/discord": SOCIAL.discord.target,
  "/facebook": SOCIAL.facebook.target,
  "/x": SOCIAL.x.href,
  "/github": SOCIAL.github.href,
};

export type NavLink = { href: string; label: Bi; description?: Bi; badge?: Bi };
export type NavGroup = { label: Bi; items: NavLink[] };

export const NAV_PRODUCT: NavGroup = {
  label: { en: "Product", vi: "Sản phẩm" },
  items: [
    { href: "/features", label: { en: "Features", vi: "Tính năng" }, description: { en: "Everything dewee can do, newest first", vi: "Mọi thứ dewee làm được, mới nhất trước" } },
    { href: "/architecture", label: { en: "Architecture", vi: "Kiến trúc" }, description: { en: "Pipeline, memory, teams, tenancy", vi: "Pipeline, bộ nhớ, đội agent, đa người thuê" } },
    { href: "/security", label: { en: "Security", vi: "Bảo mật" }, description: { en: "Shut at the door, five layers deep", vi: "Đóng từ cửa, phòng thủ 5 lớp" } },
    { href: "/integrations", label: { en: "Integrations", vi: "Tích hợp" }, description: { en: "Channels, LLM providers, MCP", vi: "Kênh chat, nhà cung cấp LLM, MCP" } },
    { href: "/install", label: { en: "Install", vi: "Cài đặt" }, description: { en: "Run dewee on your own machine, free", vi: "Tự cài dewee lên máy của bạn, miễn phí" } },
    { href: "/chrome-extension", label: { en: "Chrome extension", vi: "Tiện ích Chrome" }, description: { en: "dewee in a side panel, next to your work", vi: "dewee trong khung bên, ngay cạnh công việc" } },
    { href: "/changelog", label: { en: "Changelog", vi: "Nhật ký thay đổi" }, description: { en: "Every stable and beta release, written down", vi: "Mọi bản stable và beta, ghi lại đầy đủ" } },
    { href: "/roadmap", label: { en: "Roadmap", vi: "Lộ trình" }, description: { en: "What we are building next", vi: "Những gì sắp ra lò" } },
  ],
};

export const NAV_COMPANY: NavGroup = {
  label: { en: "Company", vi: "Công ty" },
  items: [
    { href: "/story", label: { en: "From GoClaw to dewee", vi: "Từ GoClaw đến dewee" }, description: { en: "Why we closed the source", vi: "Vì sao chúng tôi đóng mã nguồn" } },
    { href: "/about", label: { en: "About & founders", vi: "Về chúng tôi" }, description: { en: "NextLevelBuilder and the ecosystem", vi: "NextLevelBuilder và hệ sinh thái" } },
    { href: "/partners", label: { en: "Partners", vi: "Đối tác" }, description: { en: "Build, sell, earn with dewee", vi: "Triển khai, bán, cùng hưởng" } },
    { href: "/referral", label: { en: "Advocates", vi: "Advocates" }, description: { en: "Recommend dewee, share the reward", vi: "Giới thiệu dewee, cùng chia thưởng" } },
    { href: "/contributors", label: { en: "Builders", vi: "Builders" }, description: { en: "Contribute to dewee, grow with it", vi: "Đóng góp cho dewee, cùng phát triển" } },
    { href: "/blog", label: { en: "Blog", vi: "Blog" }, description: { en: "Notes, launches, lessons", vi: "Ghi chép, ra mắt, bài học" } },
    { href: "/contact", label: { en: "Contact", vi: "Liên hệ" }, description: { en: "Talk to a human", vi: "Nói chuyện với người thật" } },
  ],
};

export const NAV_TOP: NavLink[] = [
  { href: "/use-cases", label: { en: "Use cases", vi: "Ứng dụng" } },
  { href: "/pricing", label: { en: "Pricing", vi: "Bảng giá" } },
  { href: "/docs", label: { en: "Docs", vi: "Tài liệu" } },
];

export const FOOTER_COLUMNS: NavGroup[] = [
  {
    label: { en: "Product", vi: "Sản phẩm" },
    items: [
      { href: "/features", label: { en: "Features", vi: "Tính năng" } },
      { href: "/use-cases", label: { en: "Use cases", vi: "Ứng dụng" } },
      { href: "/architecture", label: { en: "Architecture", vi: "Kiến trúc" } },
      { href: "/security", label: { en: "Security", vi: "Bảo mật" } },
      { href: "/integrations", label: { en: "Integrations", vi: "Tích hợp" } },
      { href: "/pricing", label: { en: "Pricing & deployment", vi: "Bảng giá & triển khai" } },
      { href: "/install", label: { en: "Install dewee", vi: "Cài đặt dewee" } },
      { href: "/chrome-extension", label: { en: "Chrome extension", vi: "Tiện ích Chrome" } },
    ],
  },
  {
    label: { en: "Resources", vi: "Tài nguyên" },
    items: [
      { href: "/docs", label: { en: "Documentation", vi: "Tài liệu" } },
      { href: "/changelog", label: { en: "Changelog", vi: "Nhật ký thay đổi" } },
      { href: "/roadmap", label: { en: "Roadmap", vi: "Lộ trình" } },
      { href: "/blog", label: { en: "Blog", vi: "Blog" } },
      { href: "/developers", label: { en: "API, CLI & MCP", vi: "API, CLI & MCP" } },
      { href: "/llms.txt", label: { en: "llms.txt", vi: "llms.txt" } },
    ],
  },
  {
    label: { en: "Company", vi: "Công ty" },
    items: [
      { href: "/story", label: { en: "Our story", vi: "Câu chuyện" } },
      { href: "/about", label: { en: "About & founders", vi: "Về chúng tôi" } },
      { href: "/partners", label: { en: "Partners", vi: "Đối tác" } },
      { href: "/referral", label: { en: "Advocates", vi: "Advocates" } },
      { href: "/contributors", label: { en: "Builders", vi: "Builders" } },
      { href: "/contact", label: { en: "Contact", vi: "Liên hệ" } },
    ],
  },
  {
    label: { en: "Legal", vi: "Pháp lý" },
    items: [
      { href: "/terms", label: { en: "Terms of Service", vi: "Điều khoản dịch vụ" } },
      { href: "/policy", label: { en: "Policies & refunds", vi: "Chính sách & hoàn tiền" } },
      { href: "/privacy", label: { en: "Privacy", vi: "Quyền riêng tư" } },
      { href: "/cookies", label: { en: "Cookies", vi: "Cookie" } },
      { href: "/gdpr", label: { en: "GDPR", vi: "GDPR" } },
      { href: "/delete-account", label: { en: "Delete account", vi: "Xoá tài khoản" } },
    ],
  },
];
