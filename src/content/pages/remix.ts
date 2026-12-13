/**
 * /r/<slug>: the public page of a shared Dewee Blueprint, with its one-click remix. The blueprint's own title,
 * description, steps and replay come from the hosted app (src/lib/server/blueprint-share.ts); this file holds
 * only the page's own words. What a blueprint contains and that it never carries secrets follow the
 * `dewee.blueprint.v1` resource archive (credential values are omitted, never masked).
 */
import type { Bi } from "~/i18n/config";

type Family = { icon: string; label: string; body: string };
type Kinds = { trigger: string; agent: string; tool: string; approval: string; output: string };
type Roles = { user: string; agent: string; tool: string; approval: string };

export interface RemixPage {
  /** Social card for remix pages that carry no image of their own. */
  card: { title: string; description: string };
  hero: {
    eyebrow: string;
    by: string;
    updated: string;
    /** Shown when the creator wrote the blueprint in the other language. */
    writtenIn: string;
    remix: string;
    start: string;
    tryIt: string;
    inside: string;
    fine: string;
    /** The same line while copying is not open: only what is true without the copy. */
    fineClosed: string;
    closed: string;
  };
  flow: { title: string; caption: string; kinds: Kinds };
  inside: {
    eyebrow: string;
    title: string;
    lede: string;
    included: string;
    families: Record<"agents" | "teams" | "workflows" | "skills", Family>;
    /** Body for a family this page has no description for; the family's own name is the label. */
    otherFamily: string;
    needs: string;
    packages: string;
    mcpServers: string;
    devboxTools: string;
    noNeeds: string;
    how: { title: string; items: string[] };
  };
  replay: { eyebrow: string; title: string; lede: string; room: string; label: string; caption: string; roles: Roles };
  cta: { title: string; body: string; closedBody: string; secondary: string; note: string };
}

export const REMIX: Bi<RemixPage> = {
  en: {
    card: {
      title: "Dewee Blueprints",
      description: "A shared team of agents, workflows and skills. Open it, see how it runs, and copy it into your own workspace.",
    },
    hero: {
      eyebrow: "Dewee Blueprint",
      by: "Shared by",
      updated: "Updated",
      writtenIn: "Written in Vietnamese by its creator",
      remix: "Copy to my dewee workspace (Free)",
      start: "Start a free workspace",
      tryIt: "Try it live",
      inside: "See what is inside",
      fine: "Copying is free. Secrets are never part of a blueprint: you add your own credentials afterwards.",
      fineClosed: "Secrets are never part of a blueprint: a copy starts with your own credentials.",
      closed: "Copying this blueprint is not open yet. You can still read how it works.",
    },
    flow: {
      title: "Workflow preview",
      caption: "The steps this blueprint runs, as its creator shared them.",
      kinds: { trigger: "Trigger", agent: "Agent", tool: "Tool", approval: "Approval", output: "Result" },
    },
    inside: {
      eyebrow: "What is inside",
      title: "Everything it takes to *run this*.",
      lede: "A blueprint bundles the pieces of a working setup, so you start from something that already runs and change it from there.",
      included: "Included",
      families: {
        agents: { icon: "bot", label: "Agents", body: "The agents, with their instructions and the tools they may use." },
        teams: { icon: "users", label: "Teams", body: "Who leads, who the work is handed to, and the shared task board." },
        workflows: { icon: "workflow", label: "Workflows", body: "The steps that run in order, including where a person approves." },
        skills: { icon: "puzzle", label: "Skills", body: "Reusable know-how the agents load when a task calls for it." },
      },
      otherFamily: "Included in this blueprint.",
      needs: "What you will need",
      packages: "Packages",
      mcpServers: "MCP servers",
      devboxTools: "DevBox tools",
      noNeeds: "Nothing beyond a dewee workspace.",
      how: {
        title: "How copying works",
        items: [
          "You get your own copy in your workspace. The original stays with its creator.",
          "No API keys, tokens or passwords travel with a blueprint.",
          "After copying, dewee asks for the credentials the setup needs in a secure step, not in chat.",
          "Everything is editable: rename agents, change steps, remove what you do not use.",
        ],
      },
    },
    replay: {
      eyebrow: "See it run",
      title: "One run, *start to finish*.",
      lede: "A replay the creator chose to share. Names, secrets and private details were removed before it was published.",
      room: "Redacted replay",
      label: "Redacted replay of one run of this blueprint",
      caption: "Redacted replay shared by the creator, not a live conversation.",
      roles: { user: "Person", agent: "Agent", tool: "Tool call", approval: "Approval" },
    },
    cta: {
      title: "Make it *yours*.",
      body: "Copy the blueprint into a free workspace, add your own credentials and change anything you like.",
      closedBody: "Copying is not open yet. Start a free workspace now and build your first agent while you wait.",
      secondary: "Ask about this blueprint",
      note: "Your copy. Your rules.",
    },
  },
  vi: {
    card: {
      title: "Dewee Blueprints",
      description: "Một đội agent, quy trình và skill được chia sẻ sẵn. Mở ra, xem cách nó chạy, rồi sao chép về workspace của bạn.",
    },
    hero: {
      eyebrow: "Dewee Blueprint",
      by: "Chia sẻ bởi",
      updated: "Cập nhật",
      writtenIn: "Tác giả viết bằng tiếng Anh",
      remix: "Sao chép về workspace dewee của tôi (Miễn phí)",
      start: "Tạo workspace miễn phí",
      tryIt: "Dùng thử trực tiếp",
      inside: "Xem bên trong có gì",
      fine: "Sao chép miễn phí. Blueprint không bao giờ chứa thông tin bí mật: bạn tự thêm credential của mình sau đó.",
      fineClosed: "Blueprint không bao giờ chứa thông tin bí mật: bản sao bắt đầu bằng credential của chính bạn.",
      closed: "Blueprint này chưa mở để sao chép. Bạn vẫn có thể xem cách nó hoạt động.",
    },
    flow: {
      title: "Xem trước quy trình",
      caption: "Các bước blueprint này chạy, theo đúng những gì tác giả chia sẻ.",
      kinds: { trigger: "Kích hoạt", agent: "Agent", tool: "Công cụ", approval: "Phê duyệt", output: "Kết quả" },
    },
    inside: {
      eyebrow: "Bên trong có gì",
      title: "Đủ mọi thứ để *chạy được ngay*.",
      lede: "Blueprint gói sẵn các phần của một bộ thiết lập đang hoạt động, nên bạn bắt đầu từ thứ đã chạy được rồi chỉnh dần theo ý mình.",
      included: "Bao gồm",
      families: {
        agents: { icon: "bot", label: "Agent", body: "Các agent, kèm hướng dẫn và những công cụ chúng được phép dùng." },
        teams: { icon: "users", label: "Đội", body: "Ai dẫn dắt, việc được giao cho ai, và bảng công việc chung." },
        workflows: { icon: "workflow", label: "Quy trình", body: "Các bước chạy theo thứ tự, kể cả chỗ cần con người phê duyệt." },
        skills: { icon: "puzzle", label: "Skill", body: "Kiến thức dùng lại được, agent nạp khi công việc cần đến." },
      },
      otherFamily: "Có trong blueprint này.",
      needs: "Bạn cần chuẩn bị",
      packages: "Package",
      mcpServers: "MCP server",
      devboxTools: "Công cụ DevBox",
      noNeeds: "Chỉ cần một workspace dewee.",
      how: {
        title: "Sao chép hoạt động thế nào",
        items: [
          "Bạn nhận một bản sao riêng trong workspace của mình. Bản gốc vẫn thuộc về tác giả.",
          "Không có API key, token hay mật khẩu nào đi kèm blueprint.",
          "Sau khi sao chép, dewee hỏi những credential cần thiết qua một bước bảo mật riêng, không phải trong khung chat.",
          "Mọi thứ đều chỉnh được: đổi tên agent, sửa các bước, bỏ phần bạn không dùng.",
        ],
      },
    },
    replay: {
      eyebrow: "Xem nó chạy",
      title: "Một lần chạy, *từ đầu đến cuối*.",
      lede: "Bản phát lại do tác giả chọn chia sẻ. Tên, thông tin bí mật và chi tiết riêng tư đã được lược bỏ trước khi đăng.",
      room: "Bản phát lại đã lược bỏ",
      label: "Bản phát lại đã lược bỏ của một lần chạy blueprint này",
      caption: "Bản phát lại đã lược bỏ do tác giả chia sẻ, không phải cuộc trò chuyện trực tiếp.",
      roles: { user: "Người dùng", agent: "Agent", tool: "Gọi công cụ", approval: "Phê duyệt" },
    },
    cta: {
      title: "Biến nó thành *của bạn*.",
      body: "Sao chép blueprint về một workspace miễn phí, thêm credential của riêng bạn và chỉnh bất cứ thứ gì bạn muốn.",
      closedBody: "Tính năng sao chép chưa mở. Bạn có thể tạo workspace miễn phí ngay bây giờ và dựng agent đầu tiên trong lúc chờ.",
      secondary: "Hỏi về blueprint này",
      note: "Bản sao của bạn. Quy tắc của bạn.",
    },
  },
};
