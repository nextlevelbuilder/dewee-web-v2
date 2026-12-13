/**
 * The tab strip on a narrow screen: which edges show the scroll hint, and where the strip
 * scrolls so the selected tab is in view.
 */
import { describe, expect, it } from "vitest";
import { overflowEdges, scrollLeftToReveal } from "./tabs-scroll";

/** A 300px strip holding 700px of tabs, as on a 375px screen with three surface tabs. */
const strip = (scrollLeft: number) => ({ scrollLeft, clientWidth: 300, scrollWidth: 700 });

describe("tab strip overflow", () => {
  it("hints at no edge when every tab fits", () => {
    expect(overflowEdges({ scrollLeft: 0, clientWidth: 700, scrollWidth: 700 })).toEqual({ start: false, end: false });
  });

  it("hints at the edge that still hides tabs, and at both in the middle", () => {
    expect(overflowEdges(strip(0))).toEqual({ start: false, end: true });
    expect(overflowEdges(strip(200))).toEqual({ start: true, end: true });
    expect(overflowEdges(strip(400))).toEqual({ start: true, end: false });
  });

  it("ignores the sub-pixel remainder a fractional layout leaves at either end", () => {
    expect(overflowEdges(strip(0.6))).toEqual({ start: false, end: true });
    expect(overflowEdges(strip(399.5))).toEqual({ start: true, end: false });
  });
});

describe("revealing the selected tab", () => {
  it("leaves the strip alone when the tab is already in view", () => {
    expect(scrollLeftToReveal(strip(0), { start: 16, end: 150 }, 32)).toBe(0);
    expect(scrollLeftToReveal(strip(120), { start: 160, end: 300 }, 32)).toBe(120);
  });

  it("scrolls forward to a tab past the end, clear of the fade", () => {
    expect(scrollLeftToReveal(strip(0), { start: 320, end: 480 }, 32)).toBe(212);
    expect(scrollLeftToReveal(strip(0), { start: 320, end: 480 })).toBe(180);
  });

  it("scrolls back to a tab before the start, clear of the fade", () => {
    expect(scrollLeftToReveal(strip(400), { start: 160, end: 300 }, 32)).toBe(128);
  });

  it("never scrolls past either end, so the first and last tabs rest against the edge", () => {
    expect(scrollLeftToReveal(strip(400), { start: 16, end: 150 }, 32)).toBe(0);
    expect(scrollLeftToReveal(strip(0), { start: 540, end: 684 }, 32)).toBe(400);
  });

  it("keeps the start of a tab that is wider than the strip", () => {
    expect(scrollLeftToReveal(strip(0), { start: 200, end: 640 }, 32)).toBe(168);
  });
});
