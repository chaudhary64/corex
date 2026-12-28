export const EASE = { out: "power2.out", soft: "power1.out" };
export const DUR = {
  micro: 0.18,
  quick: 0.32,
  state: 0.5,
  reveal: 0.85,
  wipe: 1.2,
};
export const START = { item: "top 88%" };
export const RISE = 32;

export const prefersReduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
