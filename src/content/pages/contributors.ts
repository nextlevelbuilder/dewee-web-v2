/**
 * /contributors: Dewee Builders, the program for engineers who contribute to dewee. Terms come from
 * `~/content/programs` (the dewee repo's Builders progression policy and enrollment terms). Applying (verified
 * GitHub, consent to the contributor documents, one submit), approval by a person, repository access, points and
 * both licenses live in the hosted account and dewee's own tools; the website explains and hands off. Whether
 * applications are open comes from the hosted offer, never from this file. The weekly activity rule is described
 * as the announced v2 rule in preview, next to the points floor that is in force today, because the dewee repo runs
 * it in shadow only. The Read invitation and the Developer License on approval are worded as planned for v2.
 */
import type { Bi } from "~/i18n/config";
import { BUILDERS_ENROLLMENT, BUILDERS_TIERS, PROGRAM_RULES } from "~/content/programs";

type Item = { title: string; body: string };
type IconItem = Item & { icon: string };

export interface ContributorsPage {
  meta: { title: string; description: string; crumb: string };
  hero: { eyebrow: string; title: string; lede: string; note: string; openNote: string; primary: string; apply: string; secondary: string };
  statusDetail: string;
  /** Shown instead of `statusDetail` while the hosted application route is actually open. */
  statusOpenDetail: string;
  /** Replaces the "can I apply now?" answer while applications are open. */
  faqApplyOpen: { q: string; a: string };
  /** Calculator option for a tier whose cap is above the products' own cap: {name}, {cap}, {rate}. */
  calculatorCappedOption: string;
  fit: { eyebrow: string; title: string; lede: string; items: IconItem[] };
  join: { eyebrow: string; title: string; label: string; items: Item[] };
  tiers: { eyebrow: string; title: string; lede: string; head: string[]; rows: string[][]; note: string };
  active: { eyebrow: string; title: string; items: string[] };
  benefits: { eyebrow: string; title: string; items: IconItem[] };
  calculator: { eyebrow: string; title: string; lede: string };
  faq: { eyebrow: string; title: string; items: { q: string; a: string }[] };
  cta: { title: string; body: string; primary: string; secondary: string; note: string; openTitle: string; openBody: string; openPrimary: string };
}

const r = PROGRAM_RULES;
const b = r.builders;
const w = BUILDERS_ENROLLMENT;

function tierRows(path: (customers: number, points: number) => string, start: string, open: string, locked: string) {
  return BUILDERS_TIERS.map((t) => [
    t.name,
    `${t.capPct}%`,
    t.reachCustomers || t.reachPoints ? path(t.reachCustomers, t.reachPoints) : start,
    t.keepCustomers || t.keepPoints ? path(t.keepCustomers, t.keepPoints) : "—",
    t.enabled ? open : locked,
  ]);
}

/**
 * The FAQ for the page's current state. The visible FAQ and the FAQPage JSON-LD both use this, so the "can I
 * apply now?" answer always agrees with the status the hosted offer reported.
 */
export function contributorsFaq(page: ContributorsPage, open: boolean): { q: string; a: string }[] {
  return open ? page.faq.items.map((item, index) => (index === 0 ? page.faqApplyOpen : item)) : page.faq.items;
}

export const CONTRIBUTORS: Bi<ContributorsPage> = {
  en: {
    meta: {
      crumb: "Builders",
      title: "Dewee Builders: contribute to dewee, grow with it",
      description:
        "Dewee Builders is a free program for engineers who contribute to dewee: no deposit, proof of contribution, dual-path tiers and a personal license discount.",
    },
    hero: {
      eyebrow: "Dewee Builders",
      title: "Contribute to dewee, *grow* with it.",
      lede: "A free program for engineers who ship real work on dewee. No deposit, no fee, no CV. You verify your GitHub account, accept the contributor documents once, and move up by accepted contributions or by the customers you bring.",
      note: "pilot, not open for applications yet",
      openNote: "pilot, applications open",
      primary: "Read the guide",
      apply: "Apply from your account",
      secondary: "Compare the programs",
    },
    calculatorCappedOption: "{name} · {cap}% ({rate}% on current products)",
    statusDetail: "Applications will open from your dewee account when the pilot starts. Until then, nothing on this page is an offer.",
    statusOpenDetail: "Applications are open. Applying starts in your dewee account; this website keeps no application of its own. The task board, Advocates links and the license discount open separately and may not be available yet.",
    faqApplyOpen: {
      q: "Can I apply now?",
      a: "Yes. Applying starts in your dewee account: verify your GitHub account, accept the contributor agreement, CLA and NDA, and submit once. A named person at dewee decides; nothing is accepted automatically, and access and earnings are never guaranteed.",
    },
    fit: {
      eyebrow: "Is it for you",
      title: "Proof of *contribution*, not a pitch.",
      lede: "Builders is small on purpose: a pilot of 10 to 20 contributors for 90 days.",
      items: [
        { icon: "git-pull-request", title: "You ship code", body: "Fixes, features, docs and tests on dewee, reviewed by a maintainer before they count." },
        { icon: "badge-check", title: "Free to join", body: "No deposit, no purchase, no CV and no test. You apply with the GitHub account you already use." },
        { icon: "scale", title: "No promises we can't keep", body: "No guaranteed access, tasks or earnings. What you earn follows the work that is accepted and the customers who buy." },
      ],
    },
    join: {
      eyebrow: "How joining works",
      title: "From consent to *first task*.",
      label: "Step",
      items: [
        { title: "Verify your GitHub account", body: "Sign in to your dewee account and prove the GitHub account you contribute with. The website keeps no application or profile of its own." },
        { title: "Accept and submit once", body: "One page in your account shows the contributor agreement, the CLA and the NDA. Accept each one and submit. There is no CV, questionnaire, screening or trial task." },
        { title: "A person decides", body: "A named person at dewee approves or declines, with a reason you can read. Nothing is approved automatically." },
        { title: "Accept the invitation", body: "Approval is planned to send a GitHub Read invitation to the repositories you need. Accept it to get access; a pending invitation is not access." },
      ],
    },
    tiers: {
      eyebrow: "Tiers",
      title: "Two ways *up*: code or customers.",
      lede: `Reach a tier with accepted points OR qualified customers in the last ${r.tierWindowDays} days, and keep it the same way. Fall short and you get ${r.graceDays} days to recover before it steps down one tier.`,
      head: ["Tier", "Share ceiling", "To reach", "To keep", "Status"],
      rows: tierRows((c, p) => `${p} points or ${c} customers`, "On approval", "Open", "Locked during the pilot"),
      note: `The share ceiling is the most a tier can pay. Each product has its own cap and the lower of the two applies: both current products are capped at ${r.advocatesProductCapPct}%.`,
    },
    active: {
      eyebrow: "Staying active",
      title: "The rule today, and the weekly rule that will replace it",
      items: [
        `In force today: keep at least ${b.floorPoints} accepted points every ${b.floorWindowDays} days. Your first ${b.firstWindowDays} days after approval are exempt.`,
        `Miss the floor and a ${b.floorGraceDays}-day grace starts. Recover and nothing changes; if the grace runs out, your membership is suspended and repository access is removed.`,
        `Announced for v2, in preview: ${w.weeklyContributions} valid contribution a week, such as a work-board hand-in or a merged pull request, starting ${w.weeklyOnboardingGraceDays} days after your access works. Misses are counted over a rolling ${w.weeklyWindowWeeks} weeks: misses 1 to ${w.weeklyWarnings} bring a warning and the ${w.weeklySuspendOnMiss}th suspends.`,
        "The weekly rule replaces the points floor only when it is switched on; until then the floor above applies. Details on exceptions, appeals and recovery will be published with the rule.",
        `Need a break? Approved leave, up to ${b.maxLeaveDays} days in any 12 months, pauses the floor and your tier.`,
        "Points can be reversed if accepted work is reverted. You can ask to leave at any time; a license you paid for stays yours.",
      ],
    },
    benefits: {
      eyebrow: "What you get",
      title: "A share of sales, and a *license* of your own.",
      items: [
        { icon: "code", title: "Free Developer License", body: `Approval is planned to include a free ${w.developerLicenseDays}-day Developer License for self-install, for development only. It is separate from the paid license discount below and is not for production use.` },
        { icon: "link", title: "Referral share", body: "Once Advocates opens, recommend dewee with an Advocates link. When Builders pays more for a product, the sale is rewarded at your Builders tier, once, and counts toward your customers." },
        { icon: "key-round", title: "Personal license discount", body: `One personal Self-install license every ${b.licenseCycleMonths} months, discounted at your tier's rate, up to the product's ${r.advocatesProductCapPct}% cap. Not transferable, not resellable, no stacking, and it earns no commission or points.` },
        { icon: "wallet", title: "Cash or credits", body: `Commission follows the Advocates rules and needs a qualified customer: a first purchase that is still standing after ${r.qualificationDays} days. It is paid in cash from $${r.minCashUsd} in a batch on days ${r.payoutDays.first}–${r.payoutDays.last} of the next month, Vietnam time, or converted to credits from $${r.minCreditsUsd}.` },
      ],
    },
    calculator: {
      eyebrow: "Split calculator",
      title: "The same split, *your* tier.",
      lede: "Builders use the same link and the same split as Advocates. Only a customer's first purchase earns; renewals do not.",
    },
    faq: {
      eyebrow: "Questions",
      title: "Before you *apply*.",
      items: [
        { q: "Can I apply now?", a: "Not yet. Applications open from your dewee account when the pilot starts. Until then this page and the guide set out the rules." },
        { q: "Do I need to pay or buy anything?", a: "No. Builders is free, with no deposit. A free Developer License for development is planned on approval; the personal license discount for a paid license is optional." },
        { q: "Do I need a CV or a test task?", a: "No. You verify your GitHub account, accept the contributor documents and submit once. A named person reviews the application; there is no screening, trial or automatic acceptance." },
        { q: "Will I get access to the private source?", a: "Approval is planned to invite you with Read access to the repositories you need, and you accept the invitation on GitHub. More than Read needs a second person. Access is removed when it is no longer needed and is never guaranteed." },
        { q: "What earns points?", a: "Work that a maintainer accepts on the task board. Points are reversed if accepted work is reverted. Points are not money: they move you up the tiers and keep your membership active, and are never paid out or converted to cash." },
        { q: "Is there a leaderboard or bounty marketplace?", a: "No. There is no public leaderboard, no bounties and no deposit in the pilot." },
        { q: "Can I be both an Advocate and a Builder?", a: "Yes. A sale earns once, under whichever program pays more for that product." },
        { q: "What happens to my license if I leave?", a: "A license you paid for is not revoked. At renewal, eligibility for the discount is checked again." },
      ],
    },
    cta: {
      title: "Read the contribution guide.",
      body: "Applying, tasks, points, the weekly rule, repository access, licenses and support, in one place.",
      primary: "Open the Builders guide",
      secondary: "Ask a question",
      note: "we read every message",
      openTitle: "Apply to Dewee Builders.",
      openBody: "Start in your dewee account: verify your GitHub account, accept the contributor documents and submit once.",
      openPrimary: "Apply from your account",
    },
  },
  vi: {
    meta: {
      crumb: "Builders",
      title: "Dewee Builders: đóng góp cho dewee, cùng phát triển",
      description:
        "Dewee Builders là chương trình miễn phí cho kỹ sư đóng góp vào dewee: không đặt cọc, chứng minh bằng đóng góp thật, hai cách lên hạng và ưu đãi license cá nhân.",
    },
    hero: {
      eyebrow: "Dewee Builders",
      title: "Đóng góp cho dewee, *cùng phát triển*.",
      lede: "Chương trình miễn phí cho kỹ sư làm việc thật trên dewee. Không đặt cọc, không phí, không cần CV. Bạn xác minh tài khoản GitHub, chấp nhận các văn bản đóng góp một lần, rồi lên hạng bằng đóng góp được duyệt hoặc bằng khách hàng bạn giới thiệu.",
      note: "đang thí điểm, chưa nhận đơn",
      openNote: "đang thí điểm, đã mở đơn",
      primary: "Đọc hướng dẫn",
      apply: "Đăng ký từ tài khoản",
      secondary: "So sánh các chương trình",
    },
    calculatorCappedOption: "{name} · {cap}% ({rate}% với sản phẩm hiện tại)",
    statusDetail: "Đơn đăng ký sẽ mở từ tài khoản dewee khi đợt thí điểm bắt đầu. Trước đó, nội dung trang này chưa phải là một đề nghị.",
    statusOpenDetail: "Đơn đăng ký đã mở. Việc đăng ký bắt đầu từ tài khoản dewee của bạn; trang này không lưu giữ đơn đăng ký nào. Bảng task, liên kết Advocates và ưu đãi license mở riêng, có thể chưa dùng được ngay.",
    faqApplyOpen: {
      q: "Tôi đăng ký ngay được không?",
      a: "Được. Việc đăng ký bắt đầu từ tài khoản dewee: xác minh tài khoản GitHub, chấp nhận thoả thuận đóng góp, CLA và NDA, rồi gửi một lần. Một người cụ thể ở dewee quyết định; không có chuyện tự động duyệt, và quyền truy cập hay thu nhập không bao giờ được đảm bảo.",
    },
    fit: {
      eyebrow: "Có hợp với bạn",
      title: "Chứng minh bằng *đóng góp*, không bằng lời.",
      lede: "Builders cố ý giữ quy mô nhỏ: thí điểm 10 đến 20 người trong 90 ngày.",
      items: [
        { icon: "git-pull-request", title: "Bạn viết code", body: "Sửa lỗi, tính năng, tài liệu và test cho dewee, được maintainer xét duyệt trước khi tính điểm." },
        { icon: "badge-check", title: "Tham gia miễn phí", body: "Không đặt cọc, không mua gì, không CV, không bài kiểm tra. Bạn đăng ký bằng tài khoản GitHub đang dùng." },
        { icon: "scale", title: "Không hứa điều không giữ được", body: "Không đảm bảo quyền truy cập, task hay thu nhập. Bạn nhận theo công việc được duyệt và khách hàng thực sự mua." },
      ],
    },
    join: {
      eyebrow: "Cách tham gia",
      title: "Từ đăng ký đến *task đầu tiên*.",
      label: "Bước",
      items: [
        { title: "Xác minh GitHub", body: "Đăng nhập tài khoản dewee và chứng minh tài khoản GitHub bạn dùng để đóng góp. Website không lưu đơn hay hồ sơ nào riêng." },
        { title: "Đồng ý và gửi một lần", body: "Một trang trong tài khoản hiển thị thoả thuận đóng góp, CLA và NDA. Bạn đồng ý từng văn bản rồi gửi. Không CV, không bảng hỏi, không sàng lọc, không task thử." },
        { title: "Một người quyết định", body: "Một người cụ thể ở dewee duyệt hoặc từ chối, kèm lý do bạn đọc được. Không có gì được duyệt tự động." },
        { title: "Chấp nhận lời mời", body: "Việc phê duyệt dự kiến sẽ gửi lời mời GitHub quyền Read vào các repository bạn cần. Bạn chấp nhận lời mời thì mới có quyền; lời mời còn chờ chưa phải là quyền truy cập." },
      ],
    },
    tiers: {
      eyebrow: "Hạng",
      title: "Hai cách *lên hạng*: code hoặc khách hàng.",
      lede: `Lên hạng bằng điểm được duyệt HOẶC khách hàng đủ điều kiện trong ${r.tierWindowDays} ngày gần nhất, và giữ hạng cũng vậy. Nếu thiếu, bạn có ${r.graceDays} ngày để lấy lại trước khi xuống một hạng.`,
      head: ["Hạng", "Mức trần", "Để lên hạng", "Để giữ hạng", "Trạng thái"],
      rows: tierRows((c, p) => `${p} điểm hoặc ${c} khách hàng`, "Khi được duyệt", "Đang mở", "Khoá trong giai đoạn thí điểm"),
      note: `Mức trần là phần cao nhất một hạng có thể trả. Mỗi sản phẩm có trần riêng và mức thấp hơn được áp dụng: cả hai sản phẩm hiện có trần ${r.advocatesProductCapPct}%.`,
    },
    active: {
      eyebrow: "Duy trì hoạt động",
      title: "Quy tắc hiện hành, và quy tắc hằng tuần sẽ thay thế",
      items: [
        `Đang áp dụng: có ít nhất ${b.floorPoints} điểm được duyệt mỗi ${b.floorWindowDays} ngày. ${b.firstWindowDays} ngày đầu sau khi được duyệt không tính.`,
        `Nếu thiếu, bạn có ${b.floorGraceDays} ngày ân hạn. Lấy lại kịp thì không có gì thay đổi; hết ân hạn, tư cách thành viên bị tạm ngưng và quyền truy cập repository bị thu hồi.`,
        `Đã công bố cho v2, đang ở bản xem trước: mỗi tuần ${w.weeklyContributions} đóng góp hợp lệ, ví dụ một bài nộp trên bảng task hoặc một pull request được merge, bắt đầu tính ${w.weeklyOnboardingGraceDays} ngày sau khi quyền truy cập của bạn dùng được. Số tuần không đạt được đếm trong ${w.weeklyWindowWeeks} tuần gần nhất: lần 1 đến ${w.weeklyWarnings} là cảnh báo, lần thứ ${w.weeklySuspendOnMiss} bị tạm ngưng.`,
        "Quy tắc hằng tuần chỉ thay mức sàn điểm khi được bật; trước đó vẫn áp dụng mức sàn ở trên. Chi tiết về ngoại lệ, khiếu nại và phục hồi sẽ được công bố cùng quy tắc.",
        `Cần nghỉ? Kỳ nghỉ được duyệt, tối đa ${b.maxLeaveDays} ngày trong 12 tháng, tạm dừng cả mức sàn lẫn hạng.`,
        "Điểm có thể bị trừ nếu công việc đã duyệt bị hoàn tác. Bạn có thể xin rời chương trình bất cứ lúc nào; license đã mua vẫn là của bạn.",
      ],
    },
    benefits: {
      eyebrow: "Bạn nhận gì",
      title: "Một phần doanh thu, và *license* của riêng bạn.",
      items: [
        { icon: "code", title: "Developer License miễn phí", body: `Việc phê duyệt dự kiến kèm một Developer License Tự cài đặt miễn phí ${w.developerLicenseDays} ngày, chỉ dùng cho phát triển. License này tách riêng với ưu đãi license trả phí bên dưới và không dùng cho production.` },
        { icon: "link", title: "Thưởng giới thiệu", body: "Khi chương trình Advocates mở, bạn giới thiệu dewee bằng liên kết Advocates. Nếu Builders trả cao hơn cho sản phẩm đó, giao dịch được thưởng theo hạng Builders, một lần, và được tính vào số khách hàng của bạn." },
        { icon: "key-round", title: "Ưu đãi license cá nhân", body: `Một license Tự cài đặt cá nhân mỗi ${b.licenseCycleMonths} tháng, giảm theo mức của hạng, tối đa bằng trần ${r.advocatesProductCapPct}% của sản phẩm. Không chuyển nhượng, không bán lại, không cộng dồn, và không tính hoa hồng hay điểm.` },
        { icon: "wallet", title: "Tiền mặt hoặc credits", body: `Hoa hồng theo luật Advocates: khả dụng sau ${r.qualificationDays} ngày, chi trả tiền mặt từ $${r.minCashUsd} theo đợt vào ngày ${r.payoutDays.first}–${r.payoutDays.last} tháng sau, giờ Việt Nam, hoặc quy đổi credits từ $${r.minCreditsUsd}.` },
      ],
    },
    calculator: {
      eyebrow: "Máy tính chia thưởng",
      title: "Cùng cách chia, theo *hạng của bạn*.",
      lede: "Builders dùng cùng liên kết và cùng cách chia như Advocates. Chỉ lần mua đầu của khách hàng được thưởng, gia hạn thì không.",
    },
    faq: {
      eyebrow: "Câu hỏi",
      title: "Trước khi *đăng ký*.",
      items: [
        { q: "Tôi đăng ký ngay được không?", a: "Chưa. Đơn đăng ký sẽ mở từ tài khoản dewee khi đợt thí điểm bắt đầu. Trong lúc chờ, trang này và hướng dẫn trình bày đầy đủ luật chơi." },
        { q: "Tôi có phải trả tiền hay mua gì không?", a: "Không. Builders miễn phí, không đặt cọc. Developer License để phát triển dự kiến được cấp miễn phí khi bạn được duyệt; ưu đãi khi mua license trả phí là tuỳ chọn." },
        { q: "Tôi có cần CV hay làm bài thử không?", a: "Không. Bạn xác minh tài khoản GitHub, chấp nhận các văn bản đóng góp và gửi một lần. Một người cụ thể xét đơn; không có sàng lọc, task thử hay duyệt tự động." },
        { q: "Tôi có được truy cập mã nguồn đóng không?", a: "Việc phê duyệt dự kiến sẽ mời bạn với quyền Read vào các repository cần thiết và bạn tự chấp nhận lời mời trên GitHub. Quyền cao hơn Read cần thêm một người duyệt. Quyền được thu hồi khi không còn cần và không bao giờ được đảm bảo." },
        { q: "Điểm đến từ đâu?", a: "Từ công việc được maintainer chấp nhận trên bảng task. Điểm bị trừ nếu công việc đã duyệt bị hoàn tác. Điểm không phải tiền: điểm giúp bạn lên hạng và duy trì tư cách thành viên, và không bao giờ được trả tiền hay quy đổi thành tiền mặt." },
        { q: "Có bảng xếp hạng hay sàn tiền thưởng không?", a: "Không. Giai đoạn thí điểm không có bảng xếp hạng công khai, không có bounty và không đặt cọc." },
        { q: "Tôi vừa là Advocate vừa là Builder được không?", a: "Được. Mỗi giao dịch chỉ thưởng một lần, theo chương trình trả cao hơn cho sản phẩm đó." },
        { q: "Rời chương trình thì license của tôi ra sao?", a: "License đã mua không bị thu hồi. Đến kỳ gia hạn, điều kiện hưởng ưu đãi sẽ được xét lại." },
      ],
    },
    cta: {
      title: "Đọc hướng dẫn đóng góp.",
      body: "Đăng ký, task, điểm, quy tắc hằng tuần, quyền truy cập repository, license và hỗ trợ, tất cả ở một nơi.",
      primary: "Mở hướng dẫn Builders",
      secondary: "Đặt câu hỏi",
      note: "chúng tôi đọc mọi tin nhắn",
      openTitle: "Đăng ký Dewee Builders.",
      openBody: "Bắt đầu từ tài khoản dewee: xác minh tài khoản GitHub, chấp nhận các văn bản đóng góp và gửi một lần.",
      openPrimary: "Đăng ký từ tài khoản",
    },
  },
};
