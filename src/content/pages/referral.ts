/**
 * /referral: Dewee Advocates, the customer referral program. Terms come from `~/content/programs`
 * (copied from the dewee repo's published Advocates policy); the hosted account at app.dewee.sh owns
 * enrolment, links, balances and payouts. The program is not open for sign-up yet, so the page explains it
 * and points to the docs; it never links to an enrolment or checkout.
 */
import type { Bi } from "~/i18n/config";
import { ADVOCATES_TIERS, PROGRAM_RULES } from "~/content/programs";

type Item = { title: string; body: string };
type IconItem = Item & { icon: string };

export interface ReferralPage {
  meta: { title: string; description: string; crumb: string };
  hero: { eyebrow: string; title: string; lede: string; note: string; openNote: string; primary: string; enroll: string; secondary: string };
  statusDetail: string;
  /** Shown instead of `statusDetail` while the hosted sign-up route is actually open. */
  statusOpenDetail: string;
  /** Replaces the "can I join now?" answer while sign-up is open. */
  faqJoinOpen: { q: string; a: string };
  invalidLink: string;
  unavailableLink: string;
  how: { eyebrow: string; title: string; label: string; items: Item[] };
  calculator: { eyebrow: string; title: string; lede: string };
  tiers: { eyebrow: string; title: string; lede: string; head: string[]; rows: string[][]; note: string };
  rewards: { eyebrow: string; title: string; items: IconItem[] };
  payouts: { eyebrow: string; title: string; items: string[] };
  sharing: { eyebrow: string; title: string; lede: string; items: IconItem[]; links: { caption: string; head: string[]; rows: string[][] } };
  faq: { eyebrow: string; title: string; items: { q: string; a: string }[] };
  cta: { title: string; body: string; primary: string; secondary: string; note: string; openTitle: string; openBody: string; openPrimary: string };
}

const r = PROGRAM_RULES;
const tierRows = (from: (n: number) => string, start: string, open: string) =>
  ADVOCATES_TIERS.filter((t) => t.enabled).map((t) => [t.name, `${t.capPct}%`, t.reach ? from(t.reach) : start, t.keep ? from(t.keep) : "—", open]);

export const REFERRAL: Bi<ReferralPage> = {
  en: {
    meta: {
      crumb: "Advocates",
      title: "Dewee Advocates: recommend dewee, share the reward",
      description:
        "Dewee Advocates lets customers share a referral link, give the buyer a discount and earn commission on first purchases, paid in cash or Dewee Credits.",
    },
    hero: {
      eyebrow: "Dewee Advocates",
      title: "Recommend dewee, *share* the reward.",
      lede: "Give the people you refer a discount and earn a commission on their first purchase. You choose how the reward splits, up to your tier's cap. No workspace needed, only your own account.",
      note: "not open for sign-up yet",
      openNote: "sign-up open",
      primary: "Read the guide",
      enroll: "Join from your account",
      secondary: "Try the calculator",
    },
    statusDetail: "Sign-up will open from your dewee account. Until then, nothing on this page is an offer.",
    statusOpenDetail: "Sign-up is open. Joining starts in your dewee account; this website keeps no enrolment of its own.",
    faqJoinOpen: {
      q: "Can I join now?",
      a: "Yes. Joining starts in your dewee account, where you get your own link and choose how the reward splits. Commission still needs a qualified customer.",
    },
    invalidLink: "That referral link is not a valid code, so no discount applies. Check the link with the person who shared it, or [see pricing](/pricing) without one.",
    unavailableLink: "Referral links are only forwarded from dewee.sh. Open the link there, or [see pricing](/pricing).",
    how: {
      eyebrow: "How it works",
      title: "Four steps, *one link*.",
      label: "Exercise",
      items: [
        { title: "Get your link", body: "Join from your own dewee account. You get a short link of twelve characters, and you can make more for different campaigns." },
        { title: "Choose the split", body: `A link starts at half and half. Move it a point at a time, from everything for the buyer to everything for you.` },
        { title: "Someone buys", body: `A first purchase within ${r.attributionDays} days of the click counts, at the price the hosted checkout shows. Renewals and plan changes do not earn.` },
        { title: "It qualifies", body: `After ${r.qualificationDays} days without a refund the buyer is a qualified customer and your commission becomes available.` },
      ],
    },
    calculator: {
      eyebrow: "Split calculator",
      title: "See where the *reward* goes.",
      lede: "The buyer's discount and your commission come out of the same cap, both on the list price before tax.",
    },
    tiers: {
      eyebrow: "Tiers",
      title: "More customers, a *higher cap*.",
      lede: `Your tier follows the qualified customers you brought in the last ${r.tierWindowDays} days. Fall below what a tier needs and you get ${r.graceDays} days to recover before it steps down one tier.`,
      head: ["Tier", "Share cap", "To reach", "To keep", "Status"],
      rows: tierRows((n) => `${n} customers / ${r.tierWindowDays} days`, "From your first day", "Open"),
      note: `Higher tiers are not offered yet. A product's own cap applies too; both products are capped at ${r.advocatesProductCapPct}% today.`,
    },
    rewards: {
      eyebrow: "Cash or credits",
      title: "Take it as *cash*, or spend it on dewee.",
      items: [
        { icon: "wallet", title: "Cash", body: `Request a payout once $${r.minCashUsd} is available. A month's requests are batched on days ${r.payoutDays.first}–${r.payoutDays.last} of the next month, Vietnam time, and paid by our finance team after approval, by bank transfer or PayPal where your country allows it.` },
        { icon: "ticket", title: "Dewee Credits", body: `Convert from $${r.minCreditsUsd}. Credits pay for a Self-install licence or a workspace's annual plan at checkout. A renewal is charged in full, and a purchase paid with credits earns no reward.` },
      ],
    },
    payouts: {
      eyebrow: "Payouts",
      title: "When the money moves",
      items: [
        `Commission is held for ${r.qualificationDays} days, then becomes available.`,
        `Cash payouts start at $${r.minCashUsd}; you see the fee, any withholding and the exchange rate before you confirm.`,
        `A month's requests are batched on days ${r.payoutDays.first}–${r.payoutDays.last} of the next month, Vietnam time, then approved and paid by people on our finance team.`,
        "A full refund within the hold cancels the commission and a partial one reduces it in proportion; a refund after payout is recovered from future earnings.",
      ],
    },
    sharing: {
      eyebrow: "Sharing guide",
      title: "Share it *honestly*.",
      lede: "A recommendation works because people trust you. Keep it that way.",
      items: [
        { icon: "megaphone", title: "Say it is a referral link", body: "Tell people you may earn a commission when they buy through your link, in the post itself, not behind a click." },
        { icon: "shield-check", title: "Only claims you can show", body: "Describe what dewee did for you. Do not promise results, prices or features the dewee site does not state." },
        { icon: "circle-x", title: "No spam, no self-purchase", body: "Share where people want to hear it, never in unsolicited messages. A purchase through your own link, or for an account you share, earns nothing." },
      ],
      links: {
        caption: "Where a link can land",
        head: ["Add to your link", "Lands on"],
        rows: [
          ["Nothing", "Pricing"],
          ["?to=license", "Self-install licence checkout"],
          ["?to=app", "Sign up or sign in"],
        ],
      },
    },
    faq: {
      eyebrow: "Questions",
      title: "Before you *share*.",
      items: [
        { q: "Can I join now?", a: "Not yet. Sign-up opens in stages from your dewee account. This page and the guide explain the rules now so nothing surprises you later." },
        { q: "Do I need a workspace or a paid plan?", a: "No. The program runs on your personal account. A workspace is only needed for a workspace's own purchases." },
        { q: "What counts as a qualified customer?", a: `Someone new to dewee who makes a first purchase through your link within ${r.attributionDays} days of the click and keeps it for ${r.qualificationDays} days.` },
        { q: "What if a link is wrong or switched off?", a: "The visitor still reaches the link's destination, pricing unless the link says otherwise, without a discount. The hosted checkout always shows the real price before anyone pays." },
        { q: "Can I use my own link?", a: "No. A purchase through your own link, or by someone in a workspace you share, earns nothing." },
        { q: "I am also a Builder. Do I earn twice?", a: "No. A sale earns once, under whichever of your programs pays more for that product, and it is paid into your Advocates balance." },
        { q: "How is this different from the partner program?", a: "Advocates is for individuals recommending dewee. Partners are companies that deploy or sell dewee for clients, under a partner agreement." },
      ],
    },
    cta: {
      title: "Read the full rules first.",
      body: "The guide covers links, tiers, payouts, credits and the CLI and assistant connections.",
      primary: "Open the Advocates guide",
      secondary: "Ask a question",
      note: "no spam, ever",
      openTitle: "Join Dewee Advocates.",
      openBody: "Start in your dewee account: get your own link and choose how the reward splits.",
      openPrimary: "Join from your account",
    },
  },
  vi: {
    meta: {
      crumb: "Advocates",
      title: "Dewee Advocates: giới thiệu dewee, cùng chia thưởng",
      description:
        "Dewee Advocates cho khách hàng chia sẻ liên kết giới thiệu, tặng người mua khoản giảm giá và nhận hoa hồng lần mua đầu, trả bằng tiền mặt hoặc Dewee Credits.",
    },
    hero: {
      eyebrow: "Dewee Advocates",
      title: "Giới thiệu dewee, *cùng chia* phần thưởng.",
      lede: "Tặng người bạn giới thiệu một khoản giảm giá và nhận hoa hồng từ lần mua đầu của họ. Bạn tự chọn cách chia, tối đa bằng mức trần của hạng. Không cần workspace, chỉ cần tài khoản của bạn.",
      note: "chưa mở đăng ký",
      openNote: "đã mở đăng ký",
      primary: "Đọc hướng dẫn",
      enroll: "Tham gia từ tài khoản",
      secondary: "Tính thử phần thưởng",
    },
    statusDetail: "Đăng ký sẽ mở từ tài khoản dewee của bạn. Trước đó, nội dung trang này chưa phải là một đề nghị.",
    statusOpenDetail: "Đăng ký đã mở. Việc tham gia bắt đầu từ tài khoản dewee của bạn; trang này không lưu giữ đăng ký nào.",
    faqJoinOpen: {
      q: "Tôi tham gia ngay được không?",
      a: "Được. Việc tham gia bắt đầu từ tài khoản dewee, nơi bạn nhận liên kết riêng và chọn cách chia phần thưởng. Hoa hồng vẫn cần khách hàng đủ điều kiện.",
    },
    invalidLink: "Liên kết giới thiệu đó không có mã hợp lệ nên không có giảm giá. Hãy hỏi lại người đã gửi, hoặc [xem bảng giá](/vi/pricing) mà không cần liên kết.",
    unavailableLink: "Liên kết giới thiệu chỉ được chuyển tiếp từ dewee.sh. Hãy mở liên kết ở đó, hoặc [xem bảng giá](/vi/pricing).",
    how: {
      eyebrow: "Cách hoạt động",
      title: "Bốn bước, *một liên kết*.",
      label: "Bài",
      items: [
        { title: "Nhận liên kết", body: "Tham gia từ tài khoản dewee của bạn. Bạn có một liên kết ngắn 12 ký tự, và có thể tạo thêm cho từng chiến dịch." },
        { title: "Chọn cách chia", body: "Liên kết mới chia đôi. Bạn chỉnh từng điểm phần trăm, từ tất cả cho người mua đến tất cả cho bạn." },
        { title: "Có người mua", body: `Lần mua đầu trong vòng ${r.attributionDays} ngày kể từ lúc bấm liên kết được tính, theo giá trang thanh toán hiển thị. Gia hạn và đổi gói không được tính.` },
        { title: "Đủ điều kiện", body: `Sau ${r.qualificationDays} ngày không hoàn tiền, người mua thành khách hàng đủ điều kiện và hoa hồng của bạn khả dụng.` },
      ],
    },
    calculator: {
      eyebrow: "Máy tính chia thưởng",
      title: "Xem *phần thưởng* đi về đâu.",
      lede: "Khoản giảm cho người mua và hoa hồng của bạn cùng lấy từ một mức trần, đều tính trên giá niêm yết trước thuế.",
    },
    tiers: {
      eyebrow: "Hạng",
      title: "Nhiều khách hàng hơn, *trần cao hơn*.",
      lede: `Hạng của bạn dựa trên số khách hàng đủ điều kiện trong ${r.tierWindowDays} ngày gần nhất. Nếu thấp hơn mức cần giữ, bạn có ${r.graceDays} ngày để lấy lại trước khi xuống một hạng.`,
      head: ["Hạng", "Mức trần", "Để lên hạng", "Để giữ hạng", "Trạng thái"],
      rows: tierRows((n) => `${n} khách hàng / ${r.tierWindowDays} ngày`, "Ngay từ ngày đầu", "Đang mở"),
      note: `Các hạng cao hơn chưa được áp dụng. Trần của từng sản phẩm cũng được tính; hiện cả hai sản phẩm đều có trần ${r.advocatesProductCapPct}%.`,
    },
    rewards: {
      eyebrow: "Tiền mặt hay credits",
      title: "Nhận *tiền mặt*, hoặc dùng cho dewee.",
      items: [
        { icon: "wallet", title: "Tiền mặt", body: `Yêu cầu chi trả khi có từ $${r.minCashUsd} khả dụng. Yêu cầu trong tháng được gom lại vào ngày ${r.payoutDays.first}–${r.payoutDays.last} tháng sau, giờ Việt Nam, và bộ phận tài chính chi trả sau khi duyệt, qua chuyển khoản ngân hàng hoặc PayPal nếu quốc gia của bạn cho phép.` },
        { icon: "ticket", title: "Dewee Credits", body: `Quy đổi từ $${r.minCreditsUsd}. Credits dùng để thanh toán license Tự cài đặt. Kỳ gia hạn tính đủ giá, và giao dịch trả bằng credits không được thưởng.` },
      ],
    },
    payouts: {
      eyebrow: "Chi trả",
      title: "Khi nào tiền về",
      items: [
        `Hoa hồng được giữ ${r.qualificationDays} ngày rồi mới khả dụng.`,
        `Chi trả tiền mặt từ $${r.minCashUsd}; bạn thấy phí, khoản khấu trừ (nếu có) và tỷ giá trước khi xác nhận.`,
        `Yêu cầu trong tháng được gom lại vào ngày ${r.payoutDays.first}–${r.payoutDays.last} tháng sau, giờ Việt Nam, rồi bộ phận tài chính duyệt và chi trả.`,
        "Hoàn tiền toàn bộ trong thời gian giữ sẽ huỷ hoa hồng, hoàn một phần thì giảm theo tỷ lệ; hoàn tiền sau khi đã chi trả được trừ vào khoản thưởng sau.",
      ],
    },
    sharing: {
      eyebrow: "Hướng dẫn chia sẻ",
      title: "Chia sẻ *trung thực*.",
      lede: "Lời giới thiệu có giá trị vì người khác tin bạn. Hãy giữ niềm tin đó.",
      items: [
        { icon: "megaphone", title: "Nói rõ đây là liên kết giới thiệu", body: "Ghi rõ bạn có thể nhận hoa hồng khi họ mua qua liên kết, ngay trong bài viết, không giấu sau một cú bấm." },
        { icon: "shield-check", title: "Chỉ nói điều bạn chứng minh được", body: "Kể dewee đã giúp bạn thế nào. Đừng hứa kết quả, giá hay tính năng mà trang dewee không công bố." },
        { icon: "circle-x", title: "Không spam, không tự mua", body: "Chia sẻ ở nơi người khác muốn nghe, không nhắn tin cho người chưa hỏi hay chưa đồng ý nhận. Giao dịch qua liên kết của chính bạn, hoặc cho tài khoản bạn dùng chung, không được thưởng." },
      ],
      links: {
        caption: "Liên kết có thể dẫn tới đâu",
        head: ["Thêm vào liên kết", "Dẫn tới"],
        rows: [
          ["Không thêm gì", "Bảng giá"],
          ["?to=license", "Thanh toán license Tự cài đặt"],
          ["?to=app", "Đăng ký hoặc đăng nhập"],
        ],
      },
    },
    faq: {
      eyebrow: "Câu hỏi",
      title: "Trước khi *chia sẻ*.",
      items: [
        { q: "Tôi tham gia ngay được không?", a: "Chưa. Đăng ký sẽ mở dần từ tài khoản dewee của bạn. Trang này và hướng dẫn giải thích luật chơi từ bây giờ để sau này không có gì bất ngờ." },
        { q: "Tôi có cần workspace hay gói trả phí không?", a: "Không. Chương trình chạy trên tài khoản cá nhân. Chỉ giao dịch của workspace mới cần workspace." },
        { q: "Thế nào là khách hàng đủ điều kiện?", a: `Người mới dùng dewee, mua lần đầu qua liên kết của bạn trong vòng ${r.attributionDays} ngày kể từ lúc bấm và không hoàn tiền trong ${r.qualificationDays} ngày.` },
        { q: "Nếu liên kết sai hoặc đã tắt thì sao?", a: "Người xem vẫn tới đích đến của liên kết, mặc định là bảng giá, nhưng không có giảm giá. Trang thanh toán luôn hiển thị giá thật trước khi ai đó trả tiền." },
        { q: "Tôi tự mua qua liên kết của mình được không?", a: "Không. Giao dịch qua liên kết của chính bạn, hoặc của người dùng chung workspace với bạn, không được thưởng." },
        { q: "Tôi cũng là Builder. Tôi có được thưởng hai lần không?", a: "Không. Mỗi giao dịch chỉ thưởng một lần, theo chương trình trả cao hơn cho sản phẩm đó, và được cộng vào số dư Advocates." },
        { q: "Khác gì chương trình đối tác?", a: "Advocates dành cho cá nhân giới thiệu dewee. Đối tác là doanh nghiệp triển khai hoặc phân phối dewee cho khách hàng, theo hợp đồng đối tác." },
      ],
    },
    cta: {
      title: "Đọc đầy đủ luật chơi trước.",
      body: "Hướng dẫn nói về liên kết, hạng, chi trả, credits và cách kết nối CLI hay trợ lý AI.",
      primary: "Mở hướng dẫn Advocates",
      secondary: "Đặt câu hỏi",
      note: "không bao giờ spam",
      openTitle: "Tham gia Dewee Advocates.",
      openBody: "Bắt đầu từ tài khoản dewee: nhận liên kết riêng và chọn cách chia phần thưởng.",
      openPrimary: "Tham gia từ tài khoản",
    },
  },
};
