/**
 * Sideways overflow of a tab strip. On a narrow screen the later tabs sit off-screen, so the
 * strip says which edges still hide tabs (showcase.css fades those edges) and scrolls itself
 * to keep the selected tab in view. The maths is pure and tested; the two DOM helpers apply it.
 */
export type Strip = { scrollLeft: number; clientWidth: number; scrollWidth: number };
export type Span = { start: number; end: number };

/** Fractional layouts leave less than a pixel of travel at either end. */
const SLACK = 1;

/** Which edges of the strip still hide content. */
export function overflowEdges({ scrollLeft, clientWidth, scrollWidth }: Strip): { start: boolean; end: boolean } {
  return { start: scrollLeft > SLACK, end: scrollLeft + clientWidth < scrollWidth - SLACK };
}

/**
 * The scroll position that shows `tab` (in the strip's content coordinates) with `inset` clear
 * of each edge, so it does not sit under the fade. Unchanged when the tab is already in view;
 * a tab wider than the strip keeps its start visible.
 */
export function scrollLeftToReveal(strip: Strip, tab: Span, inset = 0): number {
  const max = Math.max(0, strip.scrollWidth - strip.clientWidth);
  let left = strip.scrollLeft;
  if (tab.end + inset > left + strip.clientWidth) left = tab.end + inset - strip.clientWidth;
  if (tab.start - inset < left) left = tab.start - inset;
  return Math.min(max, Math.max(0, left));
}

/** Keep `data-more-start` / `data-more-end` on the strip in step with its scroll position and size. */
export function watchTabOverflow(tablist: HTMLElement) {
  const update = () => {
    const edges = overflowEdges(tablist);
    tablist.toggleAttribute("data-more-start", edges.start);
    tablist.toggleAttribute("data-more-end", edges.end);
  };
  tablist.addEventListener("scroll", update, { passive: true });
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(update);
    observer.observe(tablist);
    // A tab changes width when the web font arrives, without the strip itself resizing.
    Array.from(tablist.children).forEach((tab) => observer.observe(tab));
  } else {
    addEventListener("resize", update);
  }
  update();
}

/**
 * Scroll the strip, and only the strip, until `tab` is in view. The page never moves. The jump is
 * not animated: the repaint that follows a tab change cuts a smooth scroll short in Chromium.
 */
export function revealTab(tablist: HTMLElement, tab: HTMLElement) {
  const box = tablist.getBoundingClientRect();
  const rect = tab.getBoundingClientRect();
  const start = rect.left - box.left + tablist.scrollLeft;
  const inset = Number.parseFloat(getComputedStyle(tablist).scrollPaddingInlineStart) || 0;
  const left = scrollLeftToReveal(tablist, { start, end: start + rect.width }, inset);
  if (Math.abs(left - tablist.scrollLeft) >= SLACK) tablist.scrollLeft = left;
}
