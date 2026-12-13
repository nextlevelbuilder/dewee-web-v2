/**
 * Playback rules of the agent simulator: stepping, typing beats, the approval gate, speed and
 * switching surface.
 */
import { describe, expect, it } from "vitest";
import { STEP_MS, TYPING_MS, delayFor, initialState, reduce, type SimAction, type SimState, type SurfaceShape } from "./agent-sim-player";

/** Surface 0: message, card, message, approval. Surface 1: two cards. */
const shapes: SurfaceShape[] = [
  { typed: [true, false, true, false], gates: [false, false, false, true] },
  { typed: [false, false], gates: [false, false] },
];
const run = (state: SimState, ...actions: SimAction["type"][]) =>
  actions.reduce((s, type) => reduce(s, { type } as SimAction, shapes), state);

describe("agent simulation player", () => {
  it("starts empty and idle, or fully shown when nothing will animate it", () => {
    expect(initialState(shapes)).toEqual({ surface: 0, step: 0, typing: false, playing: false, speed: 1 });
    expect(initialState(shapes, true).step).toBe(4);
    expect(initialState([]).step).toBe(0);
  });

  it("announces a typed step with a typing beat before showing it", () => {
    const typing = run(initialState(shapes), "play", "tick");
    expect(typing).toMatchObject({ step: 0, typing: true, playing: true });
    expect(run(typing, "tick")).toMatchObject({ step: 1, typing: false, playing: true });
  });

  it("shows an untyped step in one tick", () => {
    const afterMessage = run(initialState(shapes), "play", "tick", "tick");
    expect(run(afterMessage, "tick")).toMatchObject({ step: 2, typing: false });
  });

  it("stops at an approval and at the end of the surface", () => {
    let state = run(initialState(shapes), "play");
    for (let i = 0; i < 10 && state.playing; i++) state = run(state, "tick");
    expect(state).toMatchObject({ step: 4, playing: false, typing: false });

    const ungated = run(reduce(initialState(shapes), { type: "surface", index: 1 }, shapes), "tick", "tick");
    expect(ungated).toMatchObject({ surface: 1, step: 2, playing: false });
  });

  it("ignores ticks while paused and drops the typing beat on pause", () => {
    const paused = run(initialState(shapes), "play", "tick", "pause");
    expect(paused).toMatchObject({ step: 0, typing: false, playing: false });
    expect(run(paused, "tick")).toEqual(paused);
  });

  it("steps by hand within bounds and pauses playback", () => {
    const start = initialState(shapes);
    expect(run(start, "prev").step).toBe(0);
    expect(run(start, "play", "next")).toMatchObject({ step: 1, playing: false });
    expect(run(start, "next", "next", "next", "next", "next").step).toBe(4);
    expect(run(start, "next", "next", "prev").step).toBe(1);
  });

  it("replays from the start when Play is pressed at the end, and on Restart", () => {
    const end = initialState(shapes, true);
    expect(run(end, "play")).toMatchObject({ step: 0, playing: true });
    expect(run(end, "toggle")).toMatchObject({ step: 0, playing: true });
    expect(run(run(initialState(shapes), "next", "next"), "restart")).toMatchObject({ step: 0, playing: true });
    expect(run(run(initialState(shapes), "play"), "toggle").playing).toBe(false);
  });

  it("switches surface from its first step and ignores unknown or current surfaces", () => {
    const moved = reduce(run(initialState(shapes), "next", "next"), { type: "surface", index: 1 }, shapes);
    expect(moved).toMatchObject({ surface: 1, step: 0, playing: true });
    expect(reduce(moved, { type: "surface", index: 1 }, shapes)).toBe(moved);
    expect(reduce(moved, { type: "surface", index: 7 }, shapes)).toBe(moved);
    expect(reduce(moved, { type: "surface", index: -1 }, shapes)).toBe(moved);
  });

  it("toggles between 1x and 2x and halves the waits at 2x", () => {
    const playing = run(initialState(shapes), "play");
    expect(delayFor(playing)).toBe(STEP_MS);
    expect(delayFor(run(playing, "tick"))).toBe(TYPING_MS);
    const fast = run(playing, "speed");
    expect(fast.speed).toBe(2);
    expect(delayFor(fast)).toBe(STEP_MS / 2);
    expect(run(fast, "speed").speed).toBe(1);
    expect(delayFor(initialState(shapes))).toBeNull();
  });
});
