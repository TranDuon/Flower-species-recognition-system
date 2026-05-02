/**
 * Shared spring configs — tuned for smooth settle with minimal bounce.
 * stiffness ↑ snappier; damping ↑ less overshoot.
 */
export const spring = {
  /** Large surfaces: page shell, glass card enter */
  smooth: { type: "spring", stiffness: 300, damping: 33, mass: 1 },
  /** Sections, banners, cross-fades */
  soft: { type: "spring", stiffness: 245, damping: 30, mass: 1 },
  /** Buttons, tabs, hover/tap feedback */
  snappy: { type: "spring", stiffness: 520, damping: 42, mass: 0.72 },
  /** Upload / preview hover scale — subtle */
  gentle: { type: "spring", stiffness: 410, damping: 36, mass: 0.85 },
  /** layout prop — siblings shifting */
  layout: { type: "spring", stiffness: 380, damping: 36, mass: 0.88 },
  /** Upload / Webcam panel swap */
  swap: { type: "spring", stiffness: 330, damping: 34, mass: 0.92 },
  /** Probability bar width fill */
  bar: { type: "spring", stiffness: 210, damping: 33, mass: 1 },
};

/** Merge delay onto a spring preset */
export function springDelayed(preset, delay) {
  return { ...preset, delay };
}
