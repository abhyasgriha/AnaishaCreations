import type { Transition } from "motion/react";

export const SPRING_UI: Transition = {
  type: "spring",
  bounce: 0,
  duration: 0.4,
};

export const SPRING_SNAPPY: Transition = {
  type: "spring",
  bounce: 0,
  duration: 0.28,
};

export const SPRING_SHEET: Transition = {
  type: "spring",
  bounce: 0.12,
  duration: 0.36,
};

export function projectMomentum(
  initialVelocityPxPerSec: number,
  decelerationRate = 0.99
): number {
  return ((initialVelocityPxPerSec / 1000) * decelerationRate) / (1 - decelerationRate);
}

export function rubberband(
  overshoot: number,
  dimension: number,
  constant = 0.45
): number {
  if (dimension <= 0) return 0;
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}
