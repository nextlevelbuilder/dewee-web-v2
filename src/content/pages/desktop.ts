/**
 * /desktop copy, EN + VI: the "coming soon" page for Dewee Desktop. app.dewee.sh sends its root
 * here while the desktop app is unreleased (nextlevelbuilder/dewee docs/adr/adr-034-console-dewee-sh-host.md);
 * the console moved to console.dewee.sh. Claims stay within what nextlevelbuilder/dewee-desktop-app
 * states today: a desktop workspace for people and AI agents, powered by Dewee, not yet released.
 */
import type { Bi } from "~/i18n/config";

export type DesktopPage = {
  meta: { title: string; description: string; crumb: string };
  hero: { eyebrow: string; title: string; lede: string; note: string; primary: string; secondary: string };
  moved: { title: string; body: string; link: string };
};

export const DESKTOP_PAGE: Bi<DesktopPage> = {
  en: {
    meta: {
      title: "Dewee Desktop is coming soon",
      description: "Dewee Desktop, a desktop workspace where your team and its AI agents work together, is on its way. The Dewee console is at console.dewee.sh.",
      crumb: "Desktop",
    },
    hero: {
      eyebrow: "Coming soon",
      title: "Dewee Desktop is on its way",
      lede: "A desktop workspace where your team and its AI agents work side by side, powered by Dewee.",
      note: "Already use Dewee? Your workspace, agents and billing are in the console.",
      primary: "Go to Console",
      secondary: "Explore Dewee",
    },
    moved: {
      title: "The console has a new address",
      body: "The Dewee console moved from app.dewee.sh to console.dewee.sh. Old links still work and take you to the same page. Sign in once on the new address.",
      link: "Open console.dewee.sh",
    },
  },
  vi: {
    meta: {
      title: "Dewee Desktop sắp ra mắt",
      description: "Dewee Desktop, không gian làm việc trên máy tính nơi đội ngũ và các AI agent cùng làm việc, sắp ra mắt. Bảng điều khiển Dewee nằm tại console.dewee.sh.",
      crumb: "Desktop",
    },
    hero: {
      eyebrow: "Sắp ra mắt",
      title: "Dewee Desktop đang đến",
      lede: "Không gian làm việc trên máy tính, nơi đội ngũ của bạn và các AI agent làm việc cùng nhau, chạy trên nền Dewee.",
      note: "Bạn đã dùng Dewee? Workspace, agent và thanh toán của bạn nằm trong Console.",
      primary: "Đi tới Console",
      secondary: "Tìm hiểu Dewee",
    },
    moved: {
      title: "Console đã đổi địa chỉ",
      body: "Bảng điều khiển Dewee đã chuyển từ app.dewee.sh sang console.dewee.sh. Link cũ vẫn dùng được và đưa bạn tới đúng trang đó. Bạn chỉ cần đăng nhập lại một lần trên địa chỉ mới.",
      link: "Mở console.dewee.sh",
    },
  },
};
