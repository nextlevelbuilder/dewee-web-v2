/** Page-side helpers shared by the floating advisor (webchat-client) and the live demos. */

export const ACCENT = "#5446e8"; // --brand-iris; the widget's shadow DOM cannot read our tokens.
export const AVATAR = "/brand/dewee-icon-144.png";

/** PostHog is loaded only after cookie consent rules allow it; absent means no tracking. */
export const track = (event: string, props?: Record<string, unknown>) =>
  (window as unknown as { posthog?: { capture(e: string, p?: Record<string, unknown>): void } }).posthog?.capture(event, props);

export const siteTheme = () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

/** Keeps a widget on the site's theme toggle (html[data-theme]) rather than the OS setting. */
export function followSiteTheme(chat: { configure(partial: { theme: "light" | "dark" }): void }): void {
  new MutationObserver(() => chat.configure({ theme: siteTheme() }))
    .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
}
