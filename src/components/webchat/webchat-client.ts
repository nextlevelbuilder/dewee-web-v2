/**
 * Mounts the dewee-webchat widget and wires it into the site:
 *  - mounts only when /api/dewee/config answers, so a deployment without the integration shows nothing;
 *  - follows the site's theme toggle (html[data-theme]) rather than the OS setting;
 *  - any [data-open-chat] element opens it (CTAs, 404, contact page, the WebMCP open_chat tool);
 *  - registers the `capture_lead` page action: the widget asks the visitor to confirm what is sent,
 *    then the page posts it to /api/chat/lead, which stores it in the site's `leads` table.
 */
import { mount, type PageAction } from "dewee-webchat";
import type { WebchatStrings } from "~/content/webchat";
import { WEBCHAT_ENDPOINT, webchatConfig } from "~/lib/webchat-config";
import { ACCENT, AVATAR, followSiteTheme, siteTheme, track } from "./webchat-shared";

type Chat = ReturnType<typeof mount>;
type LeadArgs = { email?: string; name?: string; phone?: string; zalo?: string; company?: string; useCase?: string; teamSize?: string; plan?: string; consent: boolean };

let conversationId: string | undefined;

function leadAction(locale: string, description: string): PageAction<LeadArgs> {
  const str = (max: number) => ({ type: "string", maxLength: max });
  return {
    name: "capture_lead",
    description,
    sensitivity: "mutate", // the widget shows the details and the visitor approves before anything is sent
    parameters: {
      type: "object",
      properties: {
        email: { type: "string", maxLength: 254, pattern: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$" },
        name: str(120), phone: { type: "string", maxLength: 40, pattern: "^[+()0-9 .-]{6,40}$" },
        zalo: { type: "string", maxLength: 40, pattern: "^[+()0-9 .-]{6,40}$" }, company: str(160),
        useCase: str(1000), teamSize: str(40), plan: str(40),
        consent: { type: "boolean", const: true },
      },
      // At least one of email, phone or zalo; the server enforces it and answers contact_required.
      required: ["consent"],
      additionalProperties: false,
    },
    handler: async (args) => {
      const res = await fetch("/api/chat/lead", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...args, locale, page: location.pathname, conversationId }),
      });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !body.ok) throw new Error(body.error ?? `HTTP ${res.status}`);
      track("chat_lead_captured", { page: location.pathname });
      return { saved: true };
    },
  };
}

function openWith(chat: Chat, message?: string) {
  chat.open();
  if (!message) return;
  // Put the text in the box for the visitor to review; never send on their behalf.
  const input = chat.shadowRoot?.querySelector<HTMLTextAreaElement>("textarea");
  if (input) { input.value = message; input.dispatchEvent(new Event("input", { bubbles: true })); input.focus(); }
}

async function init() {
  const host = document.querySelector<HTMLElement>("[data-webchat]");
  if (!host) return;
  const locale = host.dataset.locale === "vi" ? "vi" : "en";
  const strings = JSON.parse(host.dataset.strings ?? "{}") as WebchatStrings;

  if (!(await webchatConfig())) return;

  const chat = mount({
    endpoint: WEBCHAT_ENDPOINT,
    locale,
    theme: siteTheme(),
    accentColor: ACCENT,
    title: strings.title,
    subtitle: strings.subtitle,
    greeting: strings.greeting,
    intro: strings.intro,
    placeholder: strings.placeholder,
    suggestions: strings.suggestions,
    avatar: AVATAR,
    launcherAvatar: true,
    showReasoning: false,
    // The advisor stays the advisor: sandbox agents on the same backend are reached from their own demos.
    allowAgentSwitch: false,
    actions: [leadAction(locale, strings.leadAction)],
  });
  chat.dataset.chat = "";
  chat.addEventListener("dewee:reply", (e) => {
    const id = (e as CustomEvent<{ conversationId?: string }>).detail?.conversationId;
    if (id) conversationId = id;
  });

  chat.addEventListener("dewee:open", () => track("chat_opened"));

  followSiteTheme(chat);

  document.addEventListener("click", (e) => {
    const trigger = (e.target as HTMLElement).closest<HTMLElement>("[data-open-chat]");
    if (!trigger) return;
    e.preventDefault();
    openWith(chat, trigger.dataset.chatMessage);
  });
}

void init();
