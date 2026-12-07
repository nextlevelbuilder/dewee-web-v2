/**
 * Playback state for InteractiveAgentSim, with no DOM in it so it can be unit-tested.
 * `step` counts the steps already shown on the active surface; `typing` means the next step is
 * announced by a typing indicator before it appears. The island (agent-sim-client.ts) turns a
 * state into DOM and schedules the next `tick` with `delayFor`.
 */
export type SimSpeed = 1 | 2;

export type SimState = { surface: number; step: number; typing: boolean; playing: boolean; speed: SimSpeed };

/** What the player needs to know about one surface: per step, is it typed out and does it stop for a person. */
export type SurfaceShape = { typed: boolean[]; gates: boolean[] };

export type SimAction =
  | { type: "play" }
  | { type: "pause" }
  | { type: "toggle" }
  | { type: "next" }
  | { type: "prev" }
  | { type: "restart" }
  | { type: "speed" }
  | { type: "surface"; index: number }
  | { type: "tick" };

/** Milliseconds at 1x. A typed step shows the indicator for TYPING_MS, then appears. */
export const STEP_MS = 1500;
export const TYPING_MS = 900;

/** `shown: true` starts with the whole transcript visible (no observer, or nothing to animate). */
export function initialState(shapes: SurfaceShape[], shown = false): SimState {
  return { surface: 0, step: shown ? count(shapes, 0) : 0, typing: false, playing: false, speed: 1 };
}

const count = (shapes: SurfaceShape[], surface: number) => shapes[surface]?.typed.length ?? 0;

export function reduce(state: SimState, action: SimAction, shapes: SurfaceShape[]): SimState {
  const total = count(shapes, state.surface);
  switch (action.type) {
    case "play":
      // Play at the end of a surface starts it again, like a video player.
      return state.step >= total ? { ...state, step: 0, typing: false, playing: total > 0 } : { ...state, playing: true };
    case "pause":
      return { ...state, playing: false, typing: false };
    case "toggle":
      return reduce(state, { type: state.playing ? "pause" : "play" }, shapes);
    case "next":
      return { ...state, step: Math.min(total, state.step + 1), typing: false, playing: false };
    case "prev":
      return { ...state, step: Math.max(0, state.step - 1), typing: false, playing: false };
    case "restart":
      return { ...state, step: 0, typing: false, playing: total > 0 };
    case "speed":
      return { ...state, speed: state.speed === 1 ? 2 : 1 };
    case "surface": {
      if (action.index === state.surface || action.index < 0 || action.index >= shapes.length) return state;
      return { ...state, surface: action.index, step: 0, typing: false, playing: count(shapes, action.index) > 0 };
    }
    case "tick": {
      if (!state.playing) return state;
      if (state.step >= total) return { ...state, playing: false, typing: false };
      const shape = shapes[state.surface]!;
      if (!state.typing && shape.typed[state.step]) return { ...state, typing: true };
      const step = state.step + 1;
      // A gate (an approval card) hands the next move to the visitor.
      return { ...state, step, typing: false, playing: step < total && !shape.gates[state.step] };
    }
  }
}

/** Time until the next tick, or null when nothing is scheduled. */
export function delayFor(state: SimState): number | null {
  if (!state.playing) return null;
  return Math.round((state.typing ? TYPING_MS : STEP_MS) / state.speed);
}
