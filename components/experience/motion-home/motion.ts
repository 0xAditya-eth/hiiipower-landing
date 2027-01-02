/**
 * One motion language for the whole homepage.
 *
 * Everything is scrubbed by native scroll (no timers), eased with the same
 * curve, and enters the same way: it travels in from the camera (larger,
 * blurred, transparent) and settles at rest. Exits continue away from the
 * camera. Keeping every element on that one z-axis path is what makes the
 * sections read as one film.
 */

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** The single easing curve (smootherstep). */
export const ease = (t: number) => {
  const x = clamp(t, 0, 1);
  return x * x * x * (x * (x * 6 - 15) + 10);
};

/** 0→1 as p moves from a to b. */
export const win = (p: number, a: number, b: number) => clamp((p - a) / (b - a || 1), 0, 1);

/** 1 at c, falling to 0 at c ± w. */
export const bell = (p: number, c: number, w: number) => clamp(1 - Math.abs(p - c) / w, 0, 1);

/** Progress of a tall scene whose child sticks for (height - viewport). */
export function sceneProgress(el: Element) {
  const r = el.getBoundingClientRect();
  const travel = r.height - window.innerHeight;
  return clamp(-r.top / (travel || 1), 0, 1);
}

/** Shared arrive/leave motion. `inT` and `outT` are raw 0..1 values. */
export const ARRIVE_SCALE = 1.35;
export const LEAVE_SCALE = 0.86;
export const MAX_BLUR = 12;

export function settle(el: HTMLElement, inT: number, outT = 0) {
  const a = ease(inT);
  const o = ease(outT);
  const scale = lerp(ARRIVE_SCALE, 1, a) * lerp(1, LEAVE_SCALE, o);
  const blur = (1 - a) * MAX_BLUR + o * (MAX_BLUR * 0.8);
  el.style.opacity = (a * (1 - o)).toFixed(3);
  el.style.transform = `scale(${scale.toFixed(4)})`;
  el.style.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : "none";
}

/** Words of one heading arrive one after another with the same motion. */
export function settleWords(words: HTMLElement[], t: number, outT = 0) {
  const n = words.length || 1;
  const spread = 0.55;
  words.forEach((w, i) => {
    const start = (i / n) * spread;
    settle(w, win(t, start, start + (1 - spread)), outT);
  });
}

/** Deterministic pseudo-random so server and client markup agree. */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
