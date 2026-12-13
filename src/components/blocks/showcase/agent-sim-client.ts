/**
 * Island for InteractiveAgentSim. The server renders every surface as a complete transcript;
 * this module turns it into a player: one surface at a time, steps arriving one by one, with
 * Play / Pause, Previous / Next, Restart and a 1x / 2x speed toggle.
 *
 * With `prefers-reduced-motion` only the surface tabs are wired, so the full transcript of the
 * chosen room stays readable and nothing moves. Without JavaScript nothing here runs at all.
 */
import { fillTemplate } from "~/lib/fill-template";
import { delayFor, initialState, reduce, type SimAction, type SimState, type SurfaceShape } from "./agent-sim-player";
import { bindTabs, paintTabs, readTabs } from "./tabs-client";

type Surface = { panel: HTMLElement; list: HTMLElement; steps: HTMLElement[]; typing: HTMLElement | null; who: HTMLElement | null };

function mount(root: HTMLElement) {
  const tablist = root.querySelector<HTMLElement>("[data-sim-tabs]");
  const controls = root.querySelector<HTMLElement>("[data-sim-controls]");
  const status = root.querySelector<HTMLElement>("[data-sim-status]");
  const surfaces: Surface[] = Array.from(root.querySelectorAll<HTMLElement>("[data-sim-surface]")).map((panel) => ({
    panel,
    list: panel.querySelector<HTMLElement>("[data-sim-list]") ?? panel,
    steps: Array.from(panel.querySelectorAll<HTMLElement>("[data-sim-step]")),
    typing: panel.querySelector<HTMLElement>("[data-sim-typing]"),
    who: panel.querySelector<HTMLElement>("[data-sim-typing-who]"),
  }));
  if (!tablist || !controls || surfaces.length === 0) return;

  const tabs = readTabs(tablist, surfaces.map((s) => s.panel));
  surfaces.forEach((s) => s.panel.setAttribute("role", "tabpanel"));
  tablist.hidden = false;

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still) {
    paintTabs(tabs, 0);
    bindTabs(tablist, tabs, (index) => paintTabs(tabs, index));
    return;
  }

  const shapes: SurfaceShape[] = surfaces.map((s) => ({
    typed: s.steps.map((el) => el.dataset.typed === "true"),
    gates: s.steps.map((el) => el.dataset.gate === "true"),
  }));
  const canObserve = "IntersectionObserver" in window;
  let state: SimState = initialState(shapes, !canObserve);
  let timer: ReturnType<typeof setTimeout> | undefined;

  const playButton = controls.querySelector<HTMLElement>('[data-act="toggle"]');
  const playLabel = controls.querySelector<HTMLElement>("[data-sim-play-label]");
  const speedButton = controls.querySelector<HTMLElement>('[data-act="speed"]');

  const resetDecisions = (surface: Surface) => {
    surface.panel.querySelectorAll<HTMLElement>("[data-sim-approval]").forEach((card) => {
      delete card.dataset.decision;
      card.querySelectorAll<HTMLElement>("[data-outcome]").forEach((el) => { el.hidden = true; });
      card.querySelectorAll<HTMLElement>("[data-sim-decide]").forEach((b) => b.setAttribute("aria-pressed", "false"));
    });
  };

  const paint = (previous: SimState | null) => {
    paintTabs(tabs, state.surface);
    const active = surfaces[state.surface]!;
    active.steps.forEach((el, i) => {
      const shown = i < state.step;
      // Mark a step only as it appears, so its entrance runs once and is not cut short.
      if (!shown) el.classList.remove("is-new");
      else if (el.hidden !== false) el.classList.add("is-new");
      el.hidden = !shown;
    });
    if (state.step === 0) resetDecisions(active);
    if (active.typing) {
      active.typing.hidden = !state.typing;
      if (active.who) active.who.textContent = active.steps[state.step]?.dataset.who ?? "";
    }
    if (previous && (previous.step !== state.step || previous.typing !== state.typing || previous.surface !== state.surface)) {
      active.list.scrollTop = active.list.scrollHeight;
    }
    if (playButton) playButton.dataset.playing = String(state.playing);
    if (playLabel) playLabel.textContent = (state.playing ? controls.dataset.pause : controls.dataset.play) ?? "";
    if (speedButton) speedButton.textContent = fillTemplate(controls.dataset.speed ?? "{speed}x", { speed: state.speed });
    if (status) status.textContent = fillTemplate(root.dataset.progress ?? "", { step: state.step, total: active.steps.length });
  };

  const dispatch = (action: SimAction) => {
    const previous = state;
    state = reduce(state, action, shapes);
    paint(previous);
    clearTimeout(timer);
    const delay = delayFor(state);
    if (delay !== null) timer = setTimeout(() => dispatch({ type: "tick" }), delay);
  };

  controls.addEventListener("click", (event) => {
    const button = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-act]") : null;
    const act = button?.dataset.act;
    if (act === "toggle" || act === "prev" || act === "next" || act === "restart" || act === "speed") dispatch({ type: act });
  });
  bindTabs(tablist, tabs, (index) => dispatch({ type: "surface", index }));

  // Approve / Deny reveal the matching outcome; the choice changes nothing outside the card.
  root.addEventListener("click", (event) => {
    const button = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-sim-decide]") : null;
    const card = button?.closest<HTMLElement>("[data-sim-approval]");
    if (!button || !card) return;
    card.dataset.decision = button.dataset.simDecide;
    card.querySelectorAll<HTMLElement>("[data-outcome]").forEach((el) => { el.hidden = el.dataset.outcome !== button.dataset.simDecide; });
    card.querySelectorAll<HTMLElement>("[data-sim-decide]").forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
  });

  root.querySelectorAll<HTMLElement>("[data-sim-decisions]").forEach((el) => { el.hidden = false; });
  surfaces.forEach(resetDecisions);
  // The list scrolls while playing, so it has to be reachable from the keyboard.
  surfaces.forEach((s) => { s.list.tabIndex = 0; });
  root.dataset.mode = "play";
  controls.hidden = false;
  paint(null);

  if (canObserve) {
    // Start once, when the room is actually on screen; the visitor drives it from then on.
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      observer.disconnect();
      dispatch({ type: "play" });
    }, { threshold: 0.35 });
    observer.observe(root);
  }
}

export function initAgentSims() {
  document.querySelectorAll<HTMLElement>("[data-sim]").forEach((root) => {
    if (root.dataset.simReady) return;
    root.dataset.simReady = "1";
    mount(root);
  });
}
