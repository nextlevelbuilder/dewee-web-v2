/**
 * /delete-account: how a person deletes their Dewee account, for anyone signed out and for app
 * store reviewers (Google Play asks for a public page that names the app and developer, shows the
 * steps, and says what is deleted, what is kept and for how long). Steps, quoted labels, the
 * 30-day wait and the list of removed data come from the account page at app.dewee.sh; periods for
 * kept data repeat the Privacy Policy. The content of a closed workspace is not removed
 * automatically, so never write that deletion erases it.
 */
import type { Bi } from "~/i18n/config";
import type { LegalDoc } from "./types";
import { LEGAL_EMAIL } from "./legal-ui";

const mail = `[${LEGAL_EMAIL}](mailto:${LEGAL_EMAIL})`;
const account = "[app.dewee.sh/account](https://app.dewee.sh/account)";

export const DELETE_ACCOUNT: Bi<LegalDoc> = {
  en: {
    meta: {
      title: "Delete your Dewee account",
      description: "Delete your Dewee account on the web or by email. See the steps, the 30 days you have to cancel, what NextLevelBuilder deletes, what is kept and for how long.",
      crumb: "Delete account",
    },
    hero: {
      eyebrow: "Legal · Your account",
      title: "Delete your *Dewee* account.",
      lede: "For everyone with an account for Dewee, the app by NextLevelBuilder, on the web, phone or computer. You can delete it yourself in a few minutes, or ask us by email if you cannot sign in.",
    },
    sections: [
      {
        id: "steps",
        title: "How to delete your account",
        short: "Open your account page, go to “Danger zone” and confirm it is you. You then have 30 days to change your mind.",
        body: [
          {
            steps: [
              "Open " + account + " and sign in to the account you want to delete.",
              "Scroll down to “Danger zone”. It shows how many workspaces you would leave and how many would close.",
              "Choose “Delete my account…”, then tick the boxes to confirm: one for each workspace that closes, and one to say you understand what happens.",
              "Choose “Email me a code” and type in the 6-digit code we send you. If your account has a password, you can use that instead.",
              "Choose “Delete my account”. You are signed out everywhere at once, and your account is scheduled for deletion in 30 days.",
            ],
          },
          { sub: "If the button is not available" },
          "Two things have to be settled first, and the page tells you which workspace is affected:",
          {
            list: [
              "You are the only owner of a workspace that has other members. Make one of them an owner.",
              "A workspace that only you own has an active subscription. Cancel it in Billing. It counts as active until the period you paid for ends, so the button becomes available after that date.",
            ],
          },
          "If you are stuck on either one, or do not want to wait for the subscription to end, email " + mail + ".",
          { sub: "In the mobile app" },
          "The Dewee mobile app will offer the same request in its settings, with the same result. Removing the app from your phone does not delete your account.",
        ],
      },
      {
        id: "cannot-sign-in",
        title: "If you cannot sign in",
        short: "Email us from the address on your account and a person on our team will help.",
        body: [
          {
            steps: [
              "Write to " + mail + " with “Delete my Dewee account” in the subject.",
              "Send it from the email address of the account, or tell us which address that is.",
              "We may ask you to confirm that the account is yours, so that nobody else can delete it.",
            ],
          },
          "This is free. Our [GDPR page](/gdpr#exercise) says how we handle requests and how soon we answer.",
        ],
      },
      {
        id: "cancel",
        title: "If you change your mind",
        short: "Sign in again within 30 days and choose “Cancel deletion”.",
        body: [
          "During the 30 days, sign in at " + account + ". “Danger zone” shows the date your account will be deleted and a “Cancel deletion” button. Once you cancel, your account carries on as before; you only need to sign in again on your devices and reconnect any apps you had linked to it.",
          "If a workspace that only you own gains another member or an active subscription in the meantime, the deletion waits until you settle that or cancel. Once the deletion has gone through, it cannot be undone.",
        ],
      },
      {
        id: "deleted",
        title: "What is deleted",
        short: "Your sign-ins end at once. After 30 days your name, email and ways to sign in are removed, and you leave your workspaces.",
        body: [
          {
            table: {
              head: ["What", "What happens", "When"],
              rows: [
                ["Active sign-ins", "You are signed out of every browser, the Dewee apps, the browser extension and connected sign-ins", "At once"],
                ["Your profile", "Your name, email address, language and time zone are removed from your account", "After 30 days"],
                ["Ways to sign in", "Linked sign-ins, such as Google or GitHub, and your password are deleted", "After 30 days"],
                ["Workspaces with another owner", "You are removed as a member; the workspace stays with its team", "After 30 days"],
                ["Workspaces only you belong to", "They close with your account and nobody can sign in to them. Their content is not erased automatically. [See what is kept](/delete-account#kept)", "After 30 days"],
              ],
            },
          },
        ],
      },
      {
        id: "kept",
        title: "What is kept, and for how long",
        short: "The content of workspaces is not erased automatically with your account. You can ask us to remove it by email.",
        body: [
          {
            table: {
              head: ["What", "Why", "How long"],
              rows: [
                ["Content of a workspace that closed with your account, such as chats, files and agent settings", "Closing a workspace does not erase its content automatically", "Until we remove it. There is no fixed date, so email us if you want it removed"],
                ["Your messages and work in a workspace that has another owner", "They belong to that team’s workspace", "For as long as the workspace exists, unless the team deletes them sooner"],
                ["Order and billing records, including the email address on them", "Accounting and tax law", "For as long as that law requires"],
                ["Workspace invitations that were sent to your email address", "They are part of that workspace’s records", "No fixed end date"],
                ["Referral payout details, if you added them: your name and how you are paid, such as a bank account number or an email address", "To check past referral sales and payouts", "No fixed end date"],
                ["Gifts sent to you, including the email address used for reminders", "To check past sales and gifts", "No fixed end date"],
                ["Activity log, which can include the email address you were invited with", "So that past actions and bills can still be traced", "No fixed end date"],
                ["An account record without your name, email or ways to sign in", "So that the records above still point to one account", "No fixed end date"],
              ],
            },
          },
          { sub: "Ask us to remove workspace data" },
          "Email " + mail + " with the name of the workspace. It is best to write during the 30 days and from the email address of your account: once the account is deleted we no longer have that address on it, which makes it harder to confirm the workspace was yours. If the workspace has another owner, ask that owner first.",
          { sub: "Messages you sent us through dewee.sh" },
          "Enquiries and chats on this website are separate from your account. Email the same address to have them deleted. The [Privacy Policy](/privacy#retention) says how long we keep them otherwise.",
        ],
      },
      {
        id: "own-server",
        title: "If your company runs its own Dewee server",
        short: "That account lives on your company’s server, so ask the person who runs it.",
        body: [
          "The steps on this page are for accounts at app.dewee.sh. If you sign in to Dewee at an address that belongs to your company, we do not hold that account. Ask your company’s Dewee administrator to delete it.",
        ],
      },
    ],
  },
  vi: {
    meta: {
      title: "Xoá tài khoản Dewee",
      description: "Cách xoá tài khoản Dewee trên web hoặc qua email: các bước thực hiện, 30 ngày để đổi ý, NextLevelBuilder xoá những gì, giữ lại những gì và giữ trong bao lâu.",
      crumb: "Xoá tài khoản",
    },
    hero: {
      eyebrow: "Pháp lý · Tài khoản của bạn",
      title: "Xoá tài\u00a0khoản *Dewee*.",
      lede: "Dành cho mọi người có tài khoản Dewee, ứng dụng do NextLevelBuilder phát triển, dù bạn dùng trên web, điện thoại hay máy tính. Bạn có thể tự xoá trong vài phút, hoặc gửi email cho chúng tôi nếu không đăng nhập được.",
    },
    sections: [
      {
        id: "steps",
        title: "Cách xoá tài khoản",
        short: "Mở trang tài khoản, tới mục “Vùng nguy hiểm” và xác nhận đó là bạn. Sau đó bạn có 30 ngày để đổi ý.",
        body: [
          {
            steps: [
              "Mở " + account + " và đăng nhập vào tài khoản bạn muốn xoá.",
              "Kéo xuống mục “Vùng nguy hiểm”. Tại đây bạn thấy mình sẽ rời bao nhiêu workspace và bao nhiêu workspace sẽ đóng.",
              "Chọn “Xoá tài khoản của tôi…”, rồi đánh dấu các ô để xác nhận: một ô cho mỗi workspace sẽ đóng, và một ô cho biết bạn hiểu điều gì sẽ xảy ra.",
              "Chọn “Gửi mã qua email” rồi nhập mã 6 chữ số chúng tôi gửi cho bạn. Nếu tài khoản có mật khẩu, bạn có thể dùng mật khẩu thay cho mã.",
              "Chọn “Xoá tài khoản của tôi”. Bạn được đăng xuất ngay ở mọi nơi, và tài khoản được lên lịch xoá sau 30 ngày.",
            ],
          },
          { sub: "Nếu chưa bấm được nút xoá" },
          "Có hai việc cần giải quyết trước, và trang tài khoản sẽ cho biết workspace nào đang vướng:",
          {
            list: [
              "Bạn là chủ sở hữu duy nhất của một workspace còn thành viên khác. Hãy chỉ định thêm một người làm chủ sở hữu.",
              "Workspace do một mình bạn sở hữu đang có gói đăng ký hoạt động. Hãy huỷ gói trong mục Thanh toán. Gói vẫn được tính là đang hoạt động cho tới hết kỳ đã trả tiền, nên sau ngày đó bạn mới bấm được nút xoá.",
            ],
          },
          "Nếu bạn vướng ở một trong hai việc này, hoặc không muốn chờ gói hết hạn, hãy gửi email tới " + mail + ".",
          { sub: "Trên ứng dụng di động" },
          "Ứng dụng Dewee trên điện thoại sẽ có yêu cầu xoá tương tự trong phần cài đặt, với kết quả như nhau. Gỡ ứng dụng khỏi điện thoại không xoá tài khoản của bạn.",
        ],
      },
      {
        id: "cannot-sign-in",
        title: "Nếu bạn không đăng nhập được",
        short: "Gửi email cho chúng tôi từ địa chỉ của tài khoản, một người trong đội sẽ hỗ trợ bạn.",
        body: [
          {
            steps: [
              "Viết tới " + mail + " với tiêu đề “Xoá tài khoản Dewee”.",
              "Gửi từ chính địa chỉ email của tài khoản, hoặc cho chúng tôi biết đó là địa chỉ nào.",
              "Chúng tôi có thể đề nghị bạn xác nhận tài khoản là của mình, để không ai khác xoá được tài khoản đó.",
            ],
          },
          "Việc này miễn phí. [Trang GDPR](/vi/gdpr#exercise) cho biết chúng tôi xử lý yêu cầu thế nào và trả lời trong bao lâu.",
        ],
      },
      {
        id: "cancel",
        title: "Nếu bạn đổi ý",
        short: "Đăng nhập lại trong vòng 30 ngày và chọn “Huỷ xoá tài khoản”.",
        body: [
          "Trong 30 ngày đó, hãy đăng nhập tại " + account + ". Mục “Vùng nguy hiểm” hiển thị ngày tài khoản sẽ bị xoá và nút “Huỷ xoá tài khoản”. Sau khi huỷ, tài khoản hoạt động như cũ; bạn chỉ cần đăng nhập lại trên các thiết bị của mình và kết nối lại những ứng dụng đã liên kết với tài khoản.",
          "Nếu trong thời gian này một workspace do một mình bạn sở hữu có thêm thành viên hoặc có gói đăng ký hoạt động, việc xoá sẽ tạm dừng cho tới khi bạn giải quyết xong hoặc huỷ yêu cầu. Khi tài khoản đã bị xoá thì không thể khôi phục.",
        ],
      },
      {
        id: "deleted",
        title: "Những gì bị xoá",
        short: "Mọi phiên đăng nhập kết thúc ngay. Sau 30 ngày, tên, email và các cách đăng nhập của bạn bị xoá, và bạn rời khỏi các workspace.",
        body: [
          {
            table: {
              head: ["Dữ liệu", "Điều gì xảy ra", "Khi nào"],
              rows: [
                ["Các phiên đăng nhập", "Bạn được đăng xuất khỏi mọi trình duyệt, ứng dụng Dewee, tiện ích trình duyệt và các đăng nhập đã kết nối", "Ngay lập tức"],
                ["Hồ sơ của bạn", "Tên, địa chỉ email, ngôn ngữ và múi giờ được xoá khỏi tài khoản", "Sau 30 ngày"],
                ["Các cách đăng nhập", "Liên kết đăng nhập, chẳng hạn Google hoặc GitHub, và mật khẩu bị xoá", "Sau 30 ngày"],
                ["Workspace có chủ sở hữu khác", "Bạn không còn là thành viên; workspace vẫn thuộc về nhóm", "Sau 30 ngày"],
                ["Workspace chỉ có mình bạn", "Đóng cùng tài khoản và không ai đăng nhập vào được nữa. Nội dung bên trong không tự động bị xoá. [Xem những gì được giữ lại](/vi/delete-account#kept)", "Sau 30 ngày"],
              ],
            },
          },
        ],
      },
      {
        id: "kept",
        title: "Những gì được giữ lại, và trong bao lâu",
        short: "Nội dung trong workspace không tự động bị xoá cùng tài khoản. Bạn có thể gửi email yêu cầu chúng tôi xoá.",
        body: [
          {
            table: {
              head: ["Dữ liệu", "Vì sao", "Trong bao lâu"],
              rows: [
                ["Nội dung của workspace đã đóng cùng tài khoản, như cuộc trò chuyện, tệp và cài đặt agent", "Việc đóng workspace không tự động xoá nội dung bên trong", "Cho tới khi chúng tôi xoá. Không có thời hạn cố định, nên hãy gửi email nếu bạn muốn xoá"],
                ["Tin nhắn và công việc của bạn trong workspace có chủ sở hữu khác", "Thuộc về workspace của nhóm đó", "Trong suốt thời gian workspace tồn tại, trừ khi nhóm xoá sớm hơn"],
                ["Đơn hàng và chứng từ thanh toán, gồm cả địa chỉ email ghi trên đó", "Pháp luật về kế toán và thuế", "Theo thời hạn pháp luật yêu cầu"],
                ["Lời mời vào workspace đã gửi tới địa chỉ email của bạn", "Thuộc hồ sơ của workspace đó", "Không có thời hạn cố định"],
                ["Thông tin nhận tiền giới thiệu, nếu bạn đã thêm: tên của bạn và cách nhận tiền, chẳng hạn số tài khoản ngân hàng hoặc địa chỉ email", "Để đối chiếu doanh số giới thiệu và các khoản đã trả", "Không có thời hạn cố định"],
                ["Quà tặng đã gửi cho bạn, gồm địa chỉ email dùng để nhắc nhận quà", "Để đối chiếu doanh số và quà tặng", "Không có thời hạn cố định"],
                ["Nhật ký hoạt động, có thể gồm địa chỉ email mà bạn được mời", "Để vẫn tra cứu được các thao tác và khoản thanh toán trước đây", "Không có thời hạn cố định"],
                ["Một bản ghi tài khoản không còn tên, email hay cách đăng nhập của bạn", "Để các hồ sơ ở trên vẫn gắn với cùng một tài khoản", "Không có thời hạn cố định"],
              ],
            },
          },
          { sub: "Yêu cầu xoá dữ liệu workspace" },
          "Gửi email tới " + mail + " kèm tên workspace. Tốt nhất là viết trong vòng 30 ngày nói trên và từ địa chỉ email của tài khoản: khi tài khoản đã bị xoá, chúng tôi không còn địa chỉ đó trong tài khoản nên khó xác nhận workspace là của bạn hơn. Nếu workspace có chủ sở hữu khác, hãy hỏi người đó trước.",
          { sub: "Tin nhắn bạn gửi qua dewee.sh" },
          "Yêu cầu tư vấn và nội dung chat trên website này tách biệt với tài khoản. Hãy gửi email tới cùng địa chỉ trên nếu bạn muốn xoá. [Chính sách quyền riêng tư](/vi/privacy#retention) cho biết chúng tôi giữ trong bao lâu nếu bạn không yêu cầu xoá.",
        ],
      },
      {
        id: "own-server",
        title: "Nếu công ty bạn tự vận hành máy chủ Dewee",
        short: "Tài khoản đó nằm trên máy chủ của công ty, nên hãy liên hệ người quản trị máy chủ.",
        body: [
          "Các bước trên trang này dành cho tài khoản tại app.dewee.sh. Nếu bạn đăng nhập Dewee ở một địa chỉ riêng của công ty, chúng tôi không giữ tài khoản đó. Hãy nhờ quản trị viên Dewee của công ty xoá giúp.",
        ],
      },
    ],
  },
};
