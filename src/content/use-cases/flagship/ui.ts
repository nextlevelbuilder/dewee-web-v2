/**
 * Interface labels shared by every flagship showcase page: the simulator's controls, the
 * availability tags and the "illustrative" captions. Scenario copy lives next to each scenario.
 */
import type { Bi } from "~/i18n/config";
import type { Availability } from "./types";

export type FlagshipUi = {
  back: string;
  crumb: string;
  /** Self-serve call to action: opens the app with this scenario's Starter Recipe ready in the first chat.
   * It does not say "free": the full team needs more agents and channels than the Free plan has. */
  tryIt: string;
  availability: Record<Availability, string>;
  /** Legend shown once per page, next to the first block that uses the tags. */
  legend: { title: string; items: Record<Availability, string> };
  sim: {
    /** Accessible name of the whole simulator; `{room}` is the active room. */
    label: string;
    caption: string;
    surfaces: string;
    controls: string;
    play: string;
    pause: string;
    prev: string;
    next: string;
    restart: string;
    /** Speed toggle; `{speed}` is 1 or 2. */
    speed: string;
    speedLabel: string;
    /** Live-region progress; `{step}` and `{total}` are filled in by the island. */
    progress: string;
    typing: string;
    transcript: string;
    waiting: string;
    ifApproved: string;
    ifDenied: string;
    human: string;
    agent: string;
  };
  mockups: { label: string; caption: string; tabs: string; states: { done: string; running: string; queued: string } };
  telemetry: { caption: string };
};

export const FLAGSHIP_UI: Bi<FlagshipUi> = {
  en: {
    back: "All use cases",
    crumb: "Use cases",
    tryIt: "Start with this setup",
    availability: { available: "Available", partial: "Partly shipped", "in-development": "In development" },
    legend: {
      title: "How to read the tags",
      items: {
        available: "In a stable dewee release today. Some parts are switched on by the operator.",
        partial: "The first parts are released; the rest is being built.",
        "in-development": "Designed and being built. Not in a release yet, so no date is promised.",
      },
    },
    sim: {
      label: "Illustrative simulation of the room {room}",
      caption: "Illustrative simulation · not a customer conversation",
      surfaces: "Where the team is working",
      controls: "Playback controls",
      play: "Play",
      pause: "Pause",
      prev: "Previous step",
      next: "Next step",
      restart: "Restart",
      speed: "{speed}x",
      speedLabel: "Playback speed",
      progress: "Step {step} of {total}",
      typing: "is typing",
      transcript: "Conversation",
      waiting: "Waiting for a person",
      ifApproved: "If approved",
      ifDenied: "If denied",
      human: "Person",
      agent: "AI agent",
    },
    mockups: { label: "Illustrative product views", caption: "Illustrative mock-up drawn for this page · not a screenshot", tabs: "Product views", states: { done: "Done", running: "Running", queued: "Queued" } },
    telemetry: { caption: "Illustrative values · the shape of the record, not a customer's numbers" },
  },
  vi: {
    back: "Tất cả tình huống",
    crumb: "Ứng dụng",
    tryIt: "Bắt đầu với thiết lập này",
    availability: { available: "Đã có", partial: "Đã có một phần", "in-development": "Đang phát triển" },
    legend: {
      title: "Cách đọc các nhãn",
      items: {
        available: "Đã có trong bản stable của dewee. Một số phần do người vận hành bật.",
        partial: "Những phần đầu đã phát hành; phần còn lại đang được xây dựng.",
        "in-development": "Đã thiết kế và đang xây dựng. Chưa có trong bản phát hành nào nên chúng tôi không hứa ngày.",
      },
    },
    sim: {
      label: "Mô phỏng minh hoạ phòng {room}",
      caption: "Mô phỏng minh hoạ · không phải hội thoại của khách hàng",
      surfaces: "Nơi đội đang làm việc",
      controls: "Điều khiển phát lại",
      play: "Phát",
      pause: "Tạm dừng",
      prev: "Bước trước",
      next: "Bước sau",
      restart: "Phát lại từ đầu",
      speed: "{speed}x",
      speedLabel: "Tốc độ phát",
      progress: "Bước {step} trên {total}",
      typing: "đang nhập",
      transcript: "Hội thoại",
      waiting: "Đang chờ người duyệt",
      ifApproved: "Nếu duyệt",
      ifDenied: "Nếu từ chối",
      human: "Con người",
      agent: "AI agent",
    },
    mockups: { label: "Màn hình sản phẩm minh hoạ", caption: "Bản vẽ minh hoạ cho trang này · không phải ảnh chụp màn hình", tabs: "Màn hình sản phẩm", states: { done: "Xong", running: "Đang chạy", queued: "Đang chờ" } },
    telemetry: { caption: "Giá trị minh hoạ · thể hiện hình dạng bản ghi, không phải số liệu của khách hàng" },
  },
};
