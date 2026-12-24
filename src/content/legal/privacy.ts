/**
 * /privacy: Privacy Policy. Data facts are taken from this codebase: leads in Cloudflare D1
 * (migrations/0001_init.sql), the website chat answered by dewee's own advisor agent through the
 * dewee-webchat widget (src/lib/server/webchat), optional Discord team notifications
 * (src/lib/server/notify.ts), self-hosted fonts (astro.config.mjs). Security facts come from the
 * dewee product (AES-256-GCM secrets at rest, SHA-256 hashed API keys). Retention periods are not
 * decided yet, so only the criteria are stated. The VI version is On-Premises only, apart from the
 * Chrome extension section, which mirrors docs/privacy-policy.md in nextlevelbuilder/dewee-chrome-ext.
 * The "app-analytics" section describes the dewee app's opt-in activation events, as specified by
 * the dewee product; this site's own PostHog setup is in PosthogAnalytics.astro.
 */
import type { Bi } from "~/i18n/config";
import type { LegalDoc } from "./types";
import { LEGAL_EMAIL } from "./legal-ui";

const mail = `[${LEGAL_EMAIL}](mailto:${LEGAL_EMAIL})`;

export const PRIVACY: Bi<LegalDoc> = {
  en: {
    meta: {
      title: "Privacy Policy",
      description: "What personal data dewee collects on its website, chat, product and Chrome extension, why, where it is kept, who processes it, how long and your rights.",
      crumb: "Privacy",
    },
    hero: {
      eyebrow: "Legal · Privacy",
      title: "Your data, *explained*.",
      lede: "What we collect, why we need it, where it lives and how you stay in control. No ads, analytics events are sent only with your consent, and we would rather collect too little than too much.",
    },
    sections: [
      {
        id: "who-we-are",
        title: "Who is responsible",
        short: "NextLevelBuilder, the team behind dewee, is responsible for the data on this website. Inside your own workspace, your organisation is in charge of its data.",
        body: [
          "NextLevelBuilder (“we”, “us”) is the controller of the personal data we collect through dewee.sh, the website chat, our sales conversations and our customer relationship with you. You can reach us about privacy at " + mail + ".",
          "When your organisation uses dewee, it decides what data goes into its workspace. For that content your organisation is the controller, and, on our shared AaaS cloud, we process it on its behalf. In a Dedicated runtime the data lives in your own runtime on TOSE.sh. With On-Premises it stays on your own machines and we do not receive it.",
        ],
      },
      {
        id: "what-we-collect",
        title: "What we collect",
        short: "What you type into our forms and chat, basic account and licence details if you are a customer, and the technical data every website needs to work safely.",
        body: [
          {
            table: {
              head: ["What", "Examples", "Where it comes from"],
              rows: [
                ["Enquiries", "Name, email, company, your message, your language and the page you came from", "Contact and quote forms you fill in"],
                ["Website chat", "The messages you type, a random chat ID, your language, and the contact details (email, phone or Zalo number) you choose to leave", "The chat on this website"],
                ["Customer details", "Account email, workspace members and roles, order and billing records", "You, when you buy and use dewee"],
                ["Workspace content", "Prompts, files, agent settings and conversations, plus AI provider keys (stored encrypted)", "You and your team, inside dewee"],
                ["Licence check-ins", "An activation ID, a runtime token and the time of each check-in; never the raw key and never your content", "Dedicated and On-Premises runtimes"],
                ["Technical data", "IP address, browser type and request logs", "Your browser, via our hosting provider Cloudflare"],
                ["App analytics", "Which setup milestones a new account reached, the sign-in method, the kind of first team action and a random anonymous ID", "The dewee app at app.dewee.sh; events are sent to PostHog only after you choose “Allow analytics”"],
              ],
            },
          },
          "We use Google Analytics, through Google Tag Manager, only if you press “Accept” on our cookie notice; until then it sets no cookies. We do not sell personal data and we do not use it for advertising. The fonts on this site are served from our own domain, so loading a page does not send your IP address to a font service.",
        ],
      },
      {
        id: "how-we-use",
        title: "How we use it, and on what legal basis",
        short: "To answer you, to run dewee for customers, to keep things secure and to meet our legal duties. Nothing else.",
        body: [
          {
            table: {
              head: ["Purpose", "Data used", "Legal basis (GDPR)"],
              rows: [
                ["Reply to your enquiry and prepare a quote", "Enquiries, website chat", "Steps you asked for before a contract; our legitimate interest in answering you"],
                ["Provide, support and bill dewee", "Customer details, workspace content", "Performance of our contract with you"],
                ["Check that licences are valid", "Licence check-ins", "Performance of our contract"],
                ["Alert our team to a new contact request", "The contact details and need you confirmed in the chat", "Legitimate interest in replying quickly"],
                ["Keep the site and product secure and prevent abuse", "Technical data, chat ID, per-IP request counters", "Legitimate interest in security"],
                ["Learn how new accounts get started, so we can improve setup", "App analytics", "Your consent, which you can withdraw at any time"],
                ["Keep accounting and legal records", "Order and billing records", "Legal obligation"],
              ],
            },
          },
          "Where we rely on legitimate interests, you can object at any time; see [your rights](/gdpr#rights).",
        ],
      },
      {
        id: "where-stored",
        title: "Where it is stored, and who helps us",
        short: "The website, forms and chat run on Cloudflare. Our team gets chat alerts in Discord. Customer runtimes live where your plan puts them.",
        body: [
          {
            defs: [
              ["Cloudflare", "Hosts this website. Enquiries, the contact details you leave in the chat and admin sign-in sessions are stored in Cloudflare’s databases (D1 and KV)."],
              ["Google", "If you accept analytics cookies, Google Analytics (loaded through Google Tag Manager) receives anonymous page views and basic device data. See our [Cookie Policy](/cookies)."],
              ["PostHog", "Our product analytics service, one project for this website and the dewee app. On this website it stores its random ID in a cookie only after you press “Accept”; from the app it receives only the events described in [Analytics in the dewee app](/privacy#app-analytics), and only after you choose “Allow analytics”."],
              ["Discord", "When you agree to be contacted in the chat, our team receives the contact details and need you confirmed in a private Discord channel and by email."],
              ["dewee support agent", "The website chat is answered by dewee’s own advisor agent, which runs on dewee and keeps the conversation there. A person on our team may read it to follow up or improve the answers."],
              ["Your AI providers", "When your agents call a model, your content goes to the provider you configured, with your own API key."],
              ["Your runtime", "AaaS runtimes run on shared servers we operate. Dedicated runtimes run on TOSE.sh. On-Premises runtimes run on your own machines."],
            ],
          },
          "The full list of the companies that process personal data for us is on our [GDPR page](/gdpr#sub-processors).",
        ],
      },
      {
        id: "app-analytics",
        title: "Analytics in the dewee app",
        short: "Only with your consent, the app sends anonymous setup milestones and claim outcomes. No email, names or content.",
        body: [
          "The dewee app at app.dewee.sh asks once, with “Essential only” or “Allow analytics”, whether it may measure how new accounts get from signup to their first team action. It sends no analytics events to PostHog before you allow them. After consent, it can send four setup milestones: `activation_signed_up`, `activation_workspace_onboarded`, `activation_first_agent_response` and `activation_first_team_action`. A complimentary-access claim can also send `claim_succeeded` or `claim_failed` under the same consent rules.",
          "Before you answer, the app may hold the sign-in method and account creation time in a short-lived cookie and record workspace milestones on its server. If you allow analytics later, it may send the pending signup within one day and unsettled milestones from the previous 14 days for workspaces you own, using their original times. A milestone reached by a request that already carried a decline is not sent later. See our [Cookie Policy](/cookies#app) for the cookies.",
          { sub: "What the events carry" },
          {
            list: [
              "A random anonymous ID, kept in the app’s `dewee_analytics` cookie.",
              "The event time, which can be the original time of a milestone sent after you opt in.",
              "The sign-in method: `github`, `google` or `magic_link`.",
              "The kind of first team action: `task`, `invite` or `approval`.",
              "For a claim outcome, the access mode or a limited failure-reason code, never the claim code.",
              "`site`, which names the app as the source of the event.",
            ],
          },
          { sub: "What these events do not collect" },
          "Your email, your name, your workspace’s name, the content of messages or tasks, a location worked out from your IP address, or any tokens. PostHog person profiles and GeoIP enrichment are turned off for these events. Self-hosted installs of dewee never send them.",
          { sub: "One ID for this website and the app" },
          "If you already accepted cookies on this website, choosing “Allow analytics” in the app reuses its PostHog ID when the website cookie contains a valid anonymous ID. Otherwise the app creates a new random ID. When reused, the ID links the two, never through your name or email.",
          { sub: "How to withdraw" },
          "In the app, open “Account → Product analytics” and turn off “Share setup analytics”. The choice applies to this browser. You can also clear the `dewee_analytics` cookie for app.dewee.sh; the app then asks again, and you can choose “Essential only”. Our [Cookie Policy](/cookies#app) lists the cookies involved.",
        ],
      },
      {
        id: "chrome-extension",
        title: "The dewee Chrome extension",
        short: "The extension talks only to the dewee server you connect it to. It has no analytics or trackers, and it never reads your other tabs.",
        body: [
          "The dewee Chrome extension is a side panel client for your dewee Cloud account or your own dewee Gateway. It sends data only to that server, and it has no analytics, telemetry, advertising or third-party trackers.",
          {
            table: {
              head: ["What", "When", "Where it goes and where it is kept"],
              rows: [
                ["Connection profiles (server address, name, theme, language)", "When you add or change a profile", "Kept in the browser (chrome.storage.local); not sent anywhere"],
                ["Your sign-in: dewee Cloud tokens or a personal, scoped Gateway API key", "When you connect", "Sent only to that server to authenticate. Kept in browser session storage, cleared when the browser closes, unless you turn on “Remember on this device”. Never synced"],
                ["Chat messages and agent replies", "When you chat", "Your dewee server; the extension does not store them"],
                ["Values you type into a credential card an agent sends", "When you submit the card", "Only that card’s answer endpoint on your dewee server; never stored by the extension"],
                ["Text you select on a page, with its title and address (“Ask dewee”, off by default)", "Only when you press Ask dewee and then send", "Your dewee server, as a chat message"],
                ["Content of tabs an agent operates (“connected browser”, off by default)", "Only in tabs the agent opened, on sites you allowed, while access is valid", "Your dewee server, so the agent can read and act on the page"],
              ],
            },
          },
          "The connected browser never reads your other tabs. Password, payment and one-time-code values are never read and never typed by an agent, and actions that look like submitting, publishing, deleting or paying ask you first. You can pause, stop or revoke access in the side panel at any time.",
          "Site access is optional and asked for one site at a time. Signing out or removing a profile deletes its sign-in from the browser, and removing the extension deletes everything it stored. Its use of information received from Chrome APIs follows the [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/policies), including the Limited Use requirements.",
        ],
      },
      {
        id: "transfers",
        title: "International transfers",
        short: "Some of our providers work outside your country. Where the law requires it, we rely on approved safeguards.",
        body: [
          "Cloudflare runs a global network, and Discord is based in the United States, so your data may be processed outside the country where you live. Where personal data leaves the European Economic Area or the UK, we rely on the safeguards the law provides, such as the European Commission’s Standard Contractual Clauses offered by our providers.",
        ],
      },
      {
        id: "retention",
        title: "How long we keep it",
        short: "Only as long as we need it for the reason we collected it, or as long as the law requires. Ask us and we will delete it sooner where we can.",
        body: [
          {
            list: [
              "Enquiries and chat conversations: while we are talking with you, and for a reasonable time afterwards in case you come back to us.",
              "Customer details: for as long as you are a customer, and afterwards for as long as accounting and tax law requires.",
              "Workspace content: for as long as your workspace exists, unless you delete it sooner. If the workspace closes with your account, its content stays until we remove it; see [Delete your account](/delete-account#kept).",
              "Technical logs: for a short period, for security and troubleshooting.",
            ],
          },
          "You can ask us to delete your enquiry or chat at any time by writing to " + mail + ".",
        ],
      },
      {
        id: "your-rights",
        title: "Your rights",
        short: "You can see, correct, delete, restrict, move or object to the use of your data, and complain to a regulator. Email us to start.",
        body: [
          "Depending on where you live, you have the right to access your personal data, correct it, have it deleted, restrict or object to how we use it, receive it in a portable format, and withdraw consent you have given. You can also complain to your data protection authority.",
          "Email " + mail + " to use any of these rights. Our [GDPR page](/gdpr) explains each right and how we handle requests. To delete your account yourself, see [Delete your Dewee account](/delete-account).",
        ],
      },
      {
        id: "security",
        title: "How we protect it",
        short: "Encryption for secrets, hashed API keys, strict separation between customers and access by role. No system is perfect, so we also plan for the worst.",
        body: [
          {
            list: [
              "AI provider keys, MCP keys, tool environment variables, CLI credentials and OAuth tokens are encrypted at rest with AES-256-GCM.",
              "API keys are stored only as SHA-256 hashes.",
              "Workspaces are isolated from each other, and role-based access control limits who can see and change what.",
              "Agent actions are traced, and sensitive actions can require human approval.",
              "Traffic to this website is encrypted in transit.",
            ],
          },
          "No online service is perfectly secure. If a breach affects your personal data, we will tell you and the authorities as the law requires.",
        ],
      },
      {
        id: "children",
        title: "Children",
        short: "dewee is a tool for businesses, not for children.",
        body: [
          "dewee and this website are not directed at children under 16, and we do not knowingly collect their personal data. If you believe a child has sent us personal data, write to " + mail + " and we will delete it.",
        ],
      },
      {
        id: "changes",
        title: "Changes to this policy",
        short: "When this policy changes, the date at the top changes too.",
        body: [
          "We will update this policy when the way we handle data changes. The date at the top of this page shows the current version. If a change is significant, we will also tell customers directly. Questions: " + mail + ".",
        ],
      },
    ],
  },
  vi: {
    meta: {
      title: "Chính sách quyền riêng tư",
      description: "dewee thu thập dữ liệu cá nhân nào trên website, khung chat, tiện ích Chrome và bản On-Premises, vì sao, lưu ở đâu, ai cùng xử lý, giữ bao lâu và quyền của bạn.",
      crumb: "Quyền riêng tư",
    },
    hero: {
      eyebrow: "Pháp lý · Quyền riêng tư",
      title: "Dữ liệu của bạn, *nói rõ*.",
      lede: "Chúng tôi thu thập gì, vì sao cần, lưu ở đâu và bạn kiểm soát nó như thế nào. Không quảng cáo, chỉ gửi sự kiện phân tích khi bạn đồng ý, và thà thu thập ít còn hơn thu thập thừa.",
    },
    sections: [
      {
        id: "who-we-are",
        title: "Ai chịu trách nhiệm",
        short: "NextLevelBuilder, đội ngũ làm ra dewee, chịu trách nhiệm về dữ liệu trên website này. Dữ liệu trong hệ thống On-Premises nằm trên máy và thuộc quyền quản lý của công ty bạn.",
        body: [
          "NextLevelBuilder (“chúng tôi”) là bên kiểm soát dữ liệu cá nhân thu thập qua website dewee.sh, khung chat trên website, quá trình tư vấn và quan hệ khách hàng với bạn. Mọi câu hỏi về quyền riêng tư, xin gửi về " + mail + ".",
          "Với dewee On-Premises, công ty bạn quyết định dữ liệu nào được đưa vào hệ thống và là bên kiểm soát dữ liệu đó. Dữ liệu nằm trên máy của bạn và chúng tôi không nhận được. Chúng tôi chỉ tiếp cận khi bạn cấp quyền để cài đặt hoặc bảo trì, và chỉ cho đúng mục đích đó.",
        ],
      },
      {
        id: "what-we-collect",
        title: "Chúng tôi thu thập gì",
        short: "Những gì bạn nhập vào biểu mẫu và khung chat, thông tin khách hàng và license khi bạn dùng dewee, cùng dữ liệu kỹ thuật mà website nào cũng cần để chạy an toàn.",
        body: [
          {
            table: {
              head: ["Loại dữ liệu", "Ví dụ", "Nguồn"],
              rows: [
                ["Yêu cầu tư vấn", "Họ tên, email, công ty, nội dung tin nhắn, ngôn ngữ và trang bạn truy cập trước đó", "Biểu mẫu liên hệ và báo giá bạn điền"],
                ["Chat trên website", "Tin nhắn bạn gõ, một mã chat ngẫu nhiên, ngôn ngữ, và thông tin liên hệ (email, số điện thoại hoặc Zalo) nếu bạn chọn để lại", "Khung chat trên website"],
                ["Thông tin khách hàng", "Email liên hệ, thành viên và vai trò, đơn hàng và chứng từ thanh toán", "Bạn cung cấp khi mua và sử dụng dewee"],
                ["Kiểm tra license", "Mã kích hoạt, runtime token và thời điểm mỗi lần kiểm tra; không bao giờ có license key gốc hay nội dung của bạn", "Runtime On-Premises"],
                ["Dữ liệu kỹ thuật", "Địa chỉ IP, loại trình duyệt và nhật ký truy cập", "Trình duyệt của bạn, qua nhà cung cấp hạ tầng Cloudflare"],
                ["Phân tích trong ứng dụng", "Những mốc thiết lập mà tài khoản mới đã đạt, cách đăng nhập, loại thao tác nhóm đầu tiên và một mã ẩn danh ngẫu nhiên", "Ứng dụng dewee tại app.dewee.sh; sự kiện chỉ được gửi tới PostHog sau khi bạn chọn “Cho phép phân tích”"],
              ],
            },
          },
          "Chúng tôi chỉ dùng Google Analytics, qua Google Tag Manager, khi bạn bấm “Đồng ý” trên thông báo cookie; trước đó công cụ này không đặt cookie nào. Chúng tôi không bán dữ liệu cá nhân và không dùng dữ liệu đó để quảng cáo. Phông chữ trên website được tải từ chính tên miền của chúng tôi, nên việc mở trang không gửi địa chỉ IP của bạn tới dịch vụ phông chữ nào.",
        ],
      },
      {
        id: "how-we-use",
        title: "Chúng tôi dùng dữ liệu vào việc gì",
        short: "Để trả lời bạn, triển khai và hỗ trợ dewee, giữ an toàn hệ thống và thực hiện nghĩa vụ pháp lý. Ngoài ra không dùng vào việc gì khác.",
        body: [
          {
            table: {
              head: ["Mục đích", "Dữ liệu sử dụng", "Vì sao cần"],
              rows: [
                ["Trả lời yêu cầu và chuẩn bị báo giá", "Yêu cầu tư vấn, chat trên website", "Bạn yêu cầu chúng tôi liên hệ"],
                ["Triển khai, hỗ trợ và thu phí dewee", "Thông tin khách hàng", "Để thực hiện hợp đồng với bạn"],
                ["Kiểm tra license còn hiệu lực", "Dữ liệu kiểm tra license", "Để thực hiện hợp đồng"],
                ["Báo cho đội ngũ khi có yêu cầu liên hệ mới", "Thông tin liên hệ và nhu cầu bạn đã xác nhận trong khung chat", "Để trả lời kịp thời khi bạn chủ động nhắn tin"],
                ["Bảo vệ website và ngăn lạm dụng", "Dữ liệu kỹ thuật, mã chat, bộ đếm yêu cầu theo IP", "Để bảo vệ hệ thống và người dùng"],
                ["Tìm hiểu cách tài khoản mới bắt đầu, để cải thiện bước thiết lập", "Phân tích trong ứng dụng", "Bạn đồng ý, và có thể rút lại bất cứ lúc nào"],
                ["Lưu chứng từ kế toán và pháp lý", "Đơn hàng và chứng từ thanh toán", "Pháp luật yêu cầu"],
              ],
            },
          },
          "Khi pháp luật yêu cầu sự đồng ý của bạn, chúng tôi sẽ xin trước, và bạn có thể rút lại sự đồng ý bất cứ lúc nào. Xem thêm mục [quyền của bạn](/vi/gdpr#rights).",
        ],
      },
      {
        id: "where-stored",
        title: "Dữ liệu được lưu ở đâu, ai hỗ trợ chúng tôi",
        short: "Website, biểu mẫu và khung chat chạy trên Cloudflare. Đội ngũ nhận thông báo chat qua Discord. Hệ thống On-Premises nằm trên máy của bạn.",
        body: [
          {
            defs: [
              ["Cloudflare", "Vận hành website này. Yêu cầu tư vấn, thông tin liên hệ bạn để lại trong khung chat và phiên đăng nhập quản trị được lưu trong cơ sở dữ liệu của Cloudflare (D1 và KV)."],
              ["Google", "Nếu bạn đồng ý cookie phân tích, Google Analytics (tải qua Google Tag Manager) nhận lượt xem trang ẩn danh và thông tin thiết bị cơ bản. Xem [Chính sách cookie](/vi/cookies)."],
              ["PostHog", "Dịch vụ phân tích sản phẩm của chúng tôi, dùng chung một dự án cho website này và ứng dụng dewee. Trên website này, PostHog chỉ lưu mã ngẫu nhiên vào cookie sau khi bạn bấm “Đồng ý”; từ ứng dụng, PostHog chỉ nhận các sự kiện mô tả ở mục [Phân tích trong ứng dụng dewee](/vi/privacy#app-analytics), và chỉ sau khi bạn chọn “Cho phép phân tích”."],
              ["Discord", "Khi bạn đồng ý được liên hệ trong khung chat, đội ngũ nhận thông tin liên hệ và nhu cầu bạn đã xác nhận qua một kênh Discord nội bộ và qua email."],
              ["Trợ lý hỗ trợ dewee", "Khung chat trên website do trợ lý tư vấn của chính dewee trả lời; trợ lý chạy trên dewee và hội thoại được lưu ở đó. Thành viên trong đội có thể đọc lại để liên hệ hoặc cải thiện câu trả lời."],
              ["Nhà cung cấp AI của bạn", "Khi agent gọi mô hình, nội dung được gửi tới nhà cung cấp bạn đã cấu hình, bằng API key của chính bạn."],
              ["Máy của bạn", "Runtime và control plane On-Premises chạy trên VPS hoặc Mac mini của bạn. Dữ liệu vận hành nằm ở đó."],
            ],
          },
          "Danh sách đầy đủ các đơn vị xử lý dữ liệu cá nhân cho chúng tôi có trên [trang GDPR](/vi/gdpr#sub-processors).",
        ],
      },
      {
        id: "app-analytics",
        title: "Phân tích trong ứng dụng dewee",
        short: "Chỉ khi bạn đồng ý, ứng dụng mới gửi các mốc thiết lập và kết quả nhận quyền ẩn danh. Không email, tên hay nội dung.",
        body: [
          "Ứng dụng dewee tại app.dewee.sh hỏi bạn một lần, với hai lựa chọn “Chỉ thiết yếu” hoặc “Cho phép phân tích”, xem có được đo lường cách tài khoản mới đi từ lúc đăng ký tới thao tác nhóm đầu tiên hay không. Ứng dụng không gửi sự kiện phân tích tới PostHog trước khi bạn cho phép. Sau khi đồng ý, ứng dụng có thể gửi bốn mốc thiết lập: `activation_signed_up`, `activation_workspace_onboarded`, `activation_first_agent_response` và `activation_first_team_action`. Việc nhận quyền sử dụng được tặng cũng có thể gửi `claim_succeeded` hoặc `claim_failed` theo cùng lựa chọn đồng ý.",
          "Trước khi bạn trả lời, ứng dụng có thể giữ cách đăng nhập và thời điểm tạo tài khoản trong một cookie ngắn hạn và ghi nhận các mốc workspace trên máy chủ. Nếu sau đó bạn cho phép phân tích, ứng dụng có thể gửi lượt đăng ký đang chờ trong vòng một ngày và các mốc chưa xử lý trong 14 ngày trước đó của workspace bạn sở hữu, kèm thời điểm ban đầu. Mốc được ghi nhận bởi yêu cầu đã mang lựa chọn từ chối sẽ không được gửi về sau. Xem [Chính sách cookie](/vi/cookies#app) để biết các cookie liên quan.",
          { sub: "Sự kiện mang theo những gì" },
          {
            list: [
              "Một mã ẩn danh ngẫu nhiên, lưu trong cookie `dewee_analytics` của ứng dụng.",
              "Thời điểm sự kiện, có thể là thời điểm ban đầu của mốc được gửi sau khi bạn đồng ý.",
              "Cách đăng nhập: `github`, `google` hoặc `magic_link`.",
              "Loại thao tác nhóm đầu tiên: `task`, `invite` hoặc `approval`.",
              "Với kết quả nhận quyền được tặng, chế độ truy cập hoặc mã lý do lỗi thuộc danh sách giới hạn, không bao giờ là mã nhận quà.",
              "`site`, cho biết sự kiện đến từ ứng dụng.",
            ],
          },
          { sub: "Những gì các sự kiện này không thu thập" },
          "Email, họ tên, tên workspace, nội dung tin nhắn hay công việc, vị trí suy ra từ địa chỉ IP, hay bất kỳ token nào. Hồ sơ người dùng (person profile) và tính năng bổ sung vị trí theo IP (GeoIP) của PostHog đều tắt cho các sự kiện này. Bản dewee tự cài đặt không bao giờ gửi chúng.",
          { sub: "Một mã chung cho website và ứng dụng" },
          "Nếu bạn đã đồng ý cookie trên website này, khi bạn chọn “Cho phép phân tích” trong ứng dụng, ứng dụng dùng lại mã PostHog nếu cookie của website chứa một mã ẩn danh hợp lệ. Nếu không, ứng dụng tạo mã ngẫu nhiên mới. Khi được dùng lại, mã đó liên kết hai bên, không bao giờ thông qua họ tên hay email của bạn.",
          { sub: "Cách rút lại sự đồng ý" },
          "Trong ứng dụng, mở “Tài khoản → Phân tích sản phẩm” và tắt “Chia sẻ phân tích thiết lập”. Lựa chọn áp dụng cho trình duyệt này. Bạn cũng có thể xoá cookie `dewee_analytics` của app.dewee.sh; ứng dụng sẽ hỏi lại và bạn có thể chọn “Chỉ thiết yếu”. [Chính sách cookie](/vi/cookies#app) liệt kê các cookie liên quan.",
        ],
      },
      {
        id: "chrome-extension",
        title: "Tiện ích dewee cho Chrome",
        short: "Tiện ích chỉ trao đổi dữ liệu với máy chủ dewee mà bạn kết nối. Tiện ích không có công cụ phân tích hay theo dõi, và không bao giờ đọc các tab khác của bạn.",
        body: [
          "Tiện ích dewee cho Chrome là một khung bên (side panel) kết nối tới tài khoản dewee Cloud hoặc dewee Gateway của chính bạn. Tiện ích chỉ gửi dữ liệu tới máy chủ đó, và không có công cụ phân tích, đo lường, quảng cáo hay theo dõi của bên thứ ba.",
          {
            table: {
              head: ["Loại dữ liệu", "Khi nào", "Gửi tới đâu, lưu ở đâu"],
              rows: [
                ["Hồ sơ kết nối (địa chỉ máy chủ, tên, giao diện, ngôn ngữ)", "Khi bạn thêm hoặc sửa hồ sơ", "Lưu trong trình duyệt (chrome.storage.local); không gửi đi đâu"],
                ["Thông tin đăng nhập: token dewee Cloud hoặc API key cá nhân, giới hạn quyền, của Gateway", "Khi bạn kết nối", "Chỉ gửi tới máy chủ đó để xác thực. Lưu trong bộ nhớ phiên của trình duyệt và bị xoá khi đóng trình duyệt, trừ khi bạn bật “Ghi nhớ trên thiết bị này”. Không bao giờ đồng bộ"],
                ["Tin nhắn chat và câu trả lời của agent", "Khi bạn chat", "Máy chủ dewee của bạn; tiện ích không lưu lại"],
                ["Giá trị bạn nhập vào thẻ yêu cầu thông tin bí mật do agent gửi", "Khi bạn gửi thẻ", "Chỉ tới địa chỉ nhận câu trả lời của thẻ đó trên máy chủ dewee của bạn; tiện ích không lưu lại"],
                ["Đoạn văn bản bạn bôi đen trên trang, kèm tiêu đề và địa chỉ trang (“Hỏi dewee”, tắt mặc định)", "Chỉ khi bạn bấm Hỏi dewee rồi gửi", "Máy chủ dewee của bạn, dưới dạng tin nhắn chat"],
                ["Nội dung các tab do agent điều khiển (“trình duyệt kết nối”, tắt mặc định)", "Chỉ trong tab do agent mở, trên các trang bạn cho phép, khi quyền còn hiệu lực", "Máy chủ dewee của bạn, để agent đọc và thao tác trên trang"],
              ],
            },
          },
          "Trình duyệt kết nối không bao giờ đọc các tab khác của bạn. Agent không đọc và không gõ giá trị mật khẩu, thông tin thanh toán hay mã dùng một lần, và các thao tác giống như gửi, đăng, xoá hoặc thanh toán đều hỏi bạn trước. Bạn có thể tạm dừng, dừng hoặc thu hồi quyền trong khung bên bất cứ lúc nào.",
          "Quyền truy cập trang web là tuỳ chọn và được hỏi riêng cho từng trang. Đăng xuất hoặc xoá hồ sơ sẽ xoá thông tin đăng nhập khỏi trình duyệt, và gỡ tiện ích sẽ xoá mọi thứ tiện ích đã lưu. Việc dùng thông tin nhận từ API của Chrome tuân theo [Chính sách dữ liệu người dùng của Chrome Web Store](https://developer.chrome.com/docs/webstore/program-policies/policies), bao gồm các yêu cầu Limited Use.",
        ],
      },
      {
        id: "transfers",
        title: "Chuyển dữ liệu ra nước ngoài",
        short: "Một số nhà cung cấp của chúng tôi hoạt động ở nước ngoài. Khi pháp luật yêu cầu, chúng tôi áp dụng các biện pháp bảo vệ phù hợp.",
        body: [
          "Cloudflare vận hành mạng lưới toàn cầu và Discord có trụ sở tại Hoa Kỳ, nên dữ liệu từ website và khung chat có thể được xử lý ngoài Việt Nam. Chúng tôi thực hiện các thủ tục và biện pháp bảo vệ mà pháp luật về bảo vệ dữ liệu cá nhân yêu cầu đối với việc chuyển dữ liệu ra nước ngoài. Dữ liệu trong hệ thống On-Premises vẫn nằm trên máy của bạn.",
        ],
      },
      {
        id: "retention",
        title: "Chúng tôi lưu giữ trong bao lâu",
        short: "Chỉ trong thời gian cần cho mục đích đã thu thập, hoặc theo thời hạn pháp luật yêu cầu. Bạn có thể yêu cầu xoá sớm hơn.",
        body: [
          {
            list: [
              "Yêu cầu tư vấn và nội dung chat: trong thời gian chúng tôi trao đổi với bạn, và thêm một khoảng thời gian hợp lý phòng khi bạn quay lại.",
              "Thông tin khách hàng: trong suốt thời gian bạn là khách hàng, và sau đó theo thời hạn mà pháp luật kế toán, thuế yêu cầu.",
              "Nội dung trong workspace: trong suốt thời gian workspace của bạn tồn tại, trừ khi bạn xoá sớm hơn. Nếu workspace đóng cùng tài khoản của bạn, nội dung được giữ cho tới khi chúng tôi xoá; xem [Xoá tài khoản](/vi/delete-account#kept).",
              "Nhật ký kỹ thuật: trong thời gian ngắn, phục vụ bảo mật và xử lý sự cố.",
            ],
          },
          "Bạn có thể yêu cầu xoá yêu cầu tư vấn hoặc nội dung chat bất cứ lúc nào qua " + mail + ".",
        ],
      },
      {
        id: "your-rights",
        title: "Quyền của bạn",
        short: "Bạn có quyền được biết, xem, sửa, xoá, hạn chế xử lý hoặc phản đối việc dùng dữ liệu của mình, và khiếu nại tới cơ quan có thẩm quyền.",
        body: [
          "Theo pháp luật Việt Nam về bảo vệ dữ liệu cá nhân, bạn có quyền được biết về việc xử lý dữ liệu, đồng ý hoặc rút lại sự đồng ý, truy cập, chỉnh sửa, yêu cầu xoá, hạn chế xử lý, nhận dữ liệu của mình, phản đối việc xử lý, và khiếu nại, tố cáo hoặc khởi kiện theo quy định. Nếu bạn ở Liên minh châu Âu, bạn còn có các quyền theo GDPR.",
          "Hãy gửi email tới " + mail + " để thực hiện bất kỳ quyền nào ở trên. [Trang GDPR](/vi/gdpr) giải thích từng quyền và cách chúng tôi xử lý yêu cầu. Nếu muốn tự xoá tài khoản, xem trang [Xoá tài khoản Dewee](/vi/delete-account).",
        ],
      },
      {
        id: "security",
        title: "Chúng tôi bảo vệ dữ liệu thế nào",
        short: "Mã hoá thông tin bí mật, băm API key, phân quyền theo vai trò. Không hệ thống nào hoàn hảo, nên chúng tôi luôn chuẩn bị cho tình huống xấu nhất.",
        body: [
          {
            list: [
              "API key của nhà cung cấp AI, key MCP, biến môi trường của công cụ, thông tin đăng nhập CLI và OAuth token được mã hoá khi lưu trữ bằng AES-256-GCM.",
              "API key chỉ được lưu dưới dạng mã băm SHA-256.",
              "Các workspace được tách biệt với nhau, và phân quyền theo vai trò giới hạn ai được xem, được sửa những gì.",
              "Hành động của agent được truy vết, và các thao tác nhạy cảm có thể yêu cầu người phê duyệt.",
              "Kết nối tới website này được mã hoá khi truyền.",
            ],
          },
          "Không dịch vụ trực tuyến nào an toàn tuyệt đối. Nếu xảy ra sự cố ảnh hưởng tới dữ liệu cá nhân của bạn, chúng tôi sẽ thông báo cho bạn và cơ quan có thẩm quyền theo quy định của pháp luật.",
        ],
      },
      {
        id: "children",
        title: "Trẻ em",
        short: "dewee là công cụ cho doanh nghiệp, không dành cho trẻ em.",
        body: [
          "dewee và website này không hướng tới trẻ em dưới 16 tuổi, và chúng tôi không chủ ý thu thập dữ liệu của trẻ em. Nếu bạn cho rằng một em nhỏ đã gửi dữ liệu cá nhân cho chúng tôi, hãy báo qua " + mail + " để chúng tôi xoá.",
        ],
      },
      {
        id: "changes",
        title: "Thay đổi chính sách",
        short: "Khi chính sách thay đổi, ngày cập nhật ở đầu trang cũng đổi theo.",
        body: [
          "Chúng tôi sẽ cập nhật chính sách này khi cách xử lý dữ liệu thay đổi. Ngày ở đầu trang cho biết phiên bản hiện hành. Nếu thay đổi quan trọng, chúng tôi sẽ báo trực tiếp cho khách hàng. Mọi câu hỏi, xin gửi về " + mail + ".",
        ],
      },
    ],
  },
};
