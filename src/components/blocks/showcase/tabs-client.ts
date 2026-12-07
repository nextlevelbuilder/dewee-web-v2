/**
 * Minimal WAI-ARIA tabs for the showcase blocks: roving tabindex, arrow keys, Home and End,
 * activation on focus. The caller owns the selected index, so the agent simulator can treat a
 * tab change as one more playback action. Panels are matched to tabs by position.
 */
import { revealTab, watchTabOverflow } from "./tabs-scroll";

export type TabSet = { tabs: HTMLElement[]; panels: HTMLElement[] };

export function readTabs(tablist: HTMLElement, panels: HTMLElement[]): TabSet {
  return { tabs: Array.from(tablist.querySelectorAll<HTMLElement>('[role="tab"]')), panels };
}

/**
 * Reflect the selected index: one tab in the tab order, one panel visible. A newly selected tab
 * is scrolled into view inside its strip; repainting the same selection leaves the strip where
 * the visitor scrolled it.
 */
export function paintTabs(set: TabSet, selected: number) {
  set.tabs.forEach((tab, i) => {
    const changed = i === selected && tab.getAttribute("aria-selected") !== "true";
    tab.setAttribute("aria-selected", String(i === selected));
    tab.tabIndex = i === selected ? 0 : -1;
    if (changed && tab.parentElement) revealTab(tab.parentElement, tab);
  });
  set.panels.forEach((panel, i) => {
    panel.hidden = i !== selected;
  });
}

/** Call `onSelect` when a tab is clicked or reached with the keyboard, and show the scroll hint. */
export function bindTabs(tablist: HTMLElement, set: TabSet, onSelect: (index: number) => void) {
  watchTabOverflow(tablist);
  tablist.addEventListener("click", (event) => {
    const tab = event.target instanceof Element ? event.target.closest<HTMLElement>('[role="tab"]') : null;
    const index = tab ? set.tabs.indexOf(tab) : -1;
    if (index >= 0) onSelect(index);
  });
  tablist.addEventListener("keydown", (event) => {
    const current = set.tabs.findIndex((tab) => tab.getAttribute("aria-selected") === "true");
    const last = set.tabs.length - 1;
    const next =
      event.key === "ArrowRight" ? (current >= last ? 0 : current + 1)
      : event.key === "ArrowLeft" ? (current <= 0 ? last : current - 1)
      : event.key === "Home" ? 0
      : event.key === "End" ? last
      : -1;
    if (next < 0) return;
    event.preventDefault();
    onSelect(next);
    set.tabs[next]?.focus();
  });
}
