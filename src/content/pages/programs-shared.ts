/**
 * Copy shared by /referral (Dewee Advocates) and /contributors (Dewee Builders): the split calculator,
 * its example table, the three-program comparison and the "not open yet" status. Program-specific
 * terms stay on each page. Numbers come from `~/content/programs`, never typed here.
 */
import type { Bi } from "~/i18n/config";
import type { SplitCalculatorCopy } from "~/components/blocks/programs/split-calculator-types";
import { illustrateSplit, PROGRAM_RULES, SPLIT_EXAMPLES_PCT } from "~/content/programs";

/** The example list price: the yearly Self-install license (src/content/plans.ts), shown in both locales. */
export const EXAMPLE_LIST_USD = 500;
const EXAMPLE_CAP_PCT = 20;

const usd = (n: number, locale: "en" | "vi") =>
  new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US", { style: "currency", currency: "USD" }).format(n);

function exampleRows(locale: "en" | "vi", names: Record<number, string>) {
  return SPLIT_EXAMPLES_PCT.map((buyerPct) => {
    const s = illustrateSplit(EXAMPLE_LIST_USD, EXAMPLE_CAP_PCT, buyerPct);
    return [`${names[buyerPct]} · ${s.buyerPct}/${s.memberPct}`, usd(s.buyerUsd, locale), usd(s.memberUsd, locale), usd(s.buyerPaysUsd, locale)];
  });
}

export interface ProgramsShared {
  calculator: SplitCalculatorCopy;
  examples: { caption: string; head: string[]; rows: string[][]; note: string };
  status: { closed: string; open: string; locked: string };
  compare: { eyebrow: string; title: string; lede: string; head: string[]; rows: string[][] };
}

const { minCashUsd, minCreditsUsd, payoutDays } = PROGRAM_RULES;

export const PROGRAMS_SHARED: Bi<ProgramsShared> = {
  en: {
    calculator: {
      label: "Reward split calculator",
      price: "List price before tax (USD)",
      tier: "Tier and its share cap",
      buyerShare: "Discount for the buyer:",
      buyerGets: "Buyer's discount",
      memberGets: "Your commission",
      buyerPays: "Buyer pays (before tax)",
      summary: "{buyer}% to the buyer and {member}% to you, out of a {cap}% cap.",
      note: "An illustration, not a quote. The hosted checkout prices the real purchase, before tax and payment fees; a product's own cap can be lower than the tier's.",
    },
    examples: {
      caption: `Splitting a 20% cap on a ${usd(EXAMPLE_LIST_USD, "en")} license`,
      head: ["Split (buyer/you)", "Buyer's discount", "Your commission", "Buyer pays"],
      rows: exampleRows("en", { 10: "Default", 15: "More for the buyer", 20: "All to the buyer", 0: "All to you" }),
      note: "Same pre-tax list price in every row. You choose the split for each link, in whole points, up to your cap.",
    },
    status: {
      closed: "Not open for sign-up yet",
      open: "Open",
      locked: "Locked during the pilot",
    },
    compare: {
      eyebrow: "Three programs",
      title: "Pick the one that *fits how you help*.",
      lede: "They are separate on purpose. A sale earns once, under whichever of your programs pays more for that product.",
      head: ["", "Advocates", "Builders", "Partners"],
      rows: [
        ["Who it's for", "Customers and fans who recommend dewee", "Engineers who contribute to dewee", "Companies that deploy or sell dewee for clients"],
        ["Cost to join", "Free", "Free, no deposit; verified GitHub and accepted agreements, approved by a person", "Deposit, by tier"],
        ["How you move up", "Qualified customers", "Accepted contribution points or qualified customers", "Partner tier and deal volume"],
        ["What you earn", "Share of a first purchase", "Share of a first purchase, a paid license discount and, planned on approval, a free Developer License for development", "License margin"],
        ["Paid", `Cash from $${minCashUsd}, batched on days ${payoutDays.first}–${payoutDays.last} of the next month, or credits from $${minCreditsUsd}`, "Same as Advocates", "Partner agreement"],
      ],
    },
  },
  vi: {
    calculator: {
      label: "Máy tính chia phần thưởng",
      price: "Giá niêm yết trước thuế (USD)",
      tier: "Hạng và mức trần",
      buyerShare: "Giảm giá cho người mua:",
      buyerGets: "Người mua được giảm",
      memberGets: "Hoa hồng của bạn",
      buyerPays: "Người mua trả (trước thuế)",
      summary: "{buyer}% cho người mua, {member}% cho bạn, trên mức trần {cap}%.",
      note: "Chỉ để minh hoạ, không phải báo giá. Trang thanh toán của tài khoản hosted mới tính giá thật, trước thuế và phí thanh toán; trần của từng sản phẩm có thể thấp hơn trần của hạng.",
    },
    examples: {
      caption: `Chia mức trần 20% trên license ${usd(EXAMPLE_LIST_USD, "vi")}`,
      head: ["Cách chia (người mua/bạn)", "Người mua được giảm", "Hoa hồng của bạn", "Người mua trả"],
      rows: exampleRows("vi", { 10: "Mặc định", 15: "Ưu tiên người mua", 20: "Tất cả cho người mua", 0: "Tất cả cho bạn" }),
      note: "Mọi dòng tính trên cùng giá niêm yết trước thuế. Bạn chọn cách chia cho từng liên kết, theo từng điểm phần trăm, tối đa bằng mức trần.",
    },
    status: {
      closed: "Chưa mở đăng ký",
      open: "Đang mở",
      locked: "Khoá trong giai đoạn thí điểm",
    },
    compare: {
      eyebrow: "Ba chương trình",
      title: "Chọn chương trình *hợp với cách bạn góp sức*.",
      lede: "Ba chương trình tách riêng có chủ đích. Mỗi giao dịch chỉ được thưởng một lần, theo chương trình trả cao hơn cho sản phẩm đó.",
      head: ["", "Advocates", "Builders", "Đối tác"],
      rows: [
        ["Dành cho", "Khách hàng và người yêu thích dewee muốn giới thiệu", "Kỹ sư đóng góp cho dewee", "Doanh nghiệp triển khai hoặc phân phối dewee"],
        ["Phí tham gia", "Miễn phí", "Miễn phí, không đặt cọc; xác minh GitHub, chấp nhận các thoả thuận, do một người duyệt", "Đặt cọc theo hạng"],
        ["Cách lên hạng", "Khách hàng đủ điều kiện", "Điểm đóng góp được duyệt hoặc khách hàng đủ điều kiện", "Hạng đối tác và doanh số"],
        ["Bạn nhận gì", "Một phần giá trị lần mua đầu", "Một phần giá trị lần mua đầu, ưu đãi khi mua license và Developer License miễn phí để phát triển (dự kiến cấp khi được duyệt)", "Biên lợi nhuận license"],
        ["Chi trả", `Tiền mặt từ $${minCashUsd}, gom đợt ngày ${payoutDays.first}–${payoutDays.last} tháng sau, hoặc credits từ $${minCreditsUsd}`, "Như Advocates", "Theo hợp đồng đối tác"],
      ],
    },
  },
};
