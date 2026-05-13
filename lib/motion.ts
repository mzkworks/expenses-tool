import type { Transition } from "framer-motion";

export const spring: Transition = {
  type: "spring",
  stiffness: 380,
  damping: 32,
  mass: 0.9,
};

export const springSoft: Transition = {
  type: "spring",
  stiffness: 260,
  damping: 28,
};

export const ease = [0.22, 1, 0.36, 1] as const;
export const fast = 0.18;
export const medium = 0.32;
