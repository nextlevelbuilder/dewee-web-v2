/**
 * Live demos (LiveDemo.astro): offers "try it live" only where the chat backend lists the demo's
 * sandbox agent, and loads the widget only after the visitor asks for it.
 *
 *  - The sample chat stays in place until then, so a page costs nothing extra to load and a
 *    visitor is never challenged or given a session for a demo they did not open.
 *  - The sandbox keeps nothing between visits (`persist: false`) and has no page actions.
 *  - Tool activity is shown when the backend sends it; what it sends is the operator's setting.
 */
import type { LiveDemoStrings } from "~/content/live-demos";
import { WEBCHAT_ENDPOINT, offersAgent, webchatConfig } from "~/lib/webchat-config";
import { ACCENT, AVATAR, followSiteTheme, siteTheme, track } from "~/components/webchat/webchat-shared";

type Parts = { sample: HTMLElement; bar: HTMLElement; live: HTMLElement; stage: HTMLElement; start: HTMLButtonElement; label: HTMLElement; status: HTMLElement; back: HTMLButtonElement };

function parts(root: HTMLElement): Parts | null {
  const q = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel);
  const found = {
    sample: q("[data-ld-sample]"), bar: q("[data-ld-bar]"), live: q("[data-ld-live]"), stage: q("[data-ld-stage]"),
    start: q<HTMLButtonElement>("[data-ld-start]"), label: q("[data-ld-start-label]"), status: q("[data-ld-status]"), back: q<HTMLButtonElement>("[data-ld-back]"),
  };
  return Object.values(found).every(Boolean) ? (found as Parts) : null;
}

function wire(root: HTMLElement, strings: LiveDemoStrings) {
  const p = parts(root);
  if (!p) return;
  const locale = root.dataset.locale === "vi" ? "vi" : "en";
  const show = (live: boolean) => { p.sample.hidden = live; p.bar.hidden = live; p.live.hidden = !live; };
  let mounted = false;

  p.start.addEventListener("click", async () => {
    if (!mounted) {
      p.start.disabled = true;
      p.label.textContent = strings.starting;
      p.status.textContent = "";
      try {
        const { mount } = await import("dewee-webchat");
        const chat = mount({
          endpoint: WEBCHAT_ENDPOINT,
          agent: strings.agent,
          mode: "inline",
          width: "100%",
          height: "100%",
          locale,
          theme: siteTheme(),
          accentColor: ACCENT,
          avatar: AVATAR,
          title: strings.title,
          subtitle: strings.subtitle,
          greeting: strings.greeting,
          intro: strings.intro,
          placeholder: strings.placeholder,
          suggestions: strings.suggestions,
          showToolCalls: true,
          showReasoning: false,
          allowAgentSwitch: false,
          persist: false,
        }, p.stage);
        followSiteTheme(chat);
        mounted = true;
        track("live_demo_started", { demo: root.dataset.liveDemo, page: location.pathname });
      } catch {
        p.status.textContent = strings.failed;
        return;
      } finally {
        p.start.disabled = false;
        p.label.textContent = strings.start;
      }
    }
    show(true);
    p.stage.querySelector("dewee-chat")?.shadowRoot?.querySelector<HTMLTextAreaElement>("textarea")?.focus();
  });

  p.back.addEventListener("click", () => { show(false); p.start.focus(); });
  p.bar.hidden = false;
}

async function init() {
  const roots = [...document.querySelectorAll<HTMLElement>("[data-live-demo]")];
  if (!roots.length) return;
  const config = await webchatConfig();
  for (const root of roots) {
    let strings: LiveDemoStrings;
    try { strings = JSON.parse(root.dataset.strings ?? "") as LiveDemoStrings; } catch { continue; }
    if (offersAgent(config, strings.agent)) wire(root, strings);
  }
}

void init();
