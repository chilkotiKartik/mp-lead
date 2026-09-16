"use client";

import { MotionConfig } from "motion/react";

/** Global motion defaults: every Motion animation respects the OS "reduce motion" setting. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
