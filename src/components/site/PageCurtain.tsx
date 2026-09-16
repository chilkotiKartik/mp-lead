"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Chakra } from "./brand";

/**
 * Page-enter transition: after a client-side navigation a chamber-green
 * curtain lifts off the new page. Skipped on the first load (the hero has its
 * own entrance) and entirely when the visitor prefers reduced motion.
 */
export function PageCurtain() {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [firstPath] = useState(pathname);
  const show = !reduce && pathname !== firstPath;

  return (
    <AnimatePresence initial={false}>
      {show ? (
        <motion.div
          key={pathname}
          aria-hidden
          className="pointer-events-none fixed inset-0 z-[65] flex items-center justify-center bg-chamber"
          initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
          animate={{ clipPath: "inset(0% 0% 100% 0%)" }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1], delay: 0.08 }}
        >
          <motion.span
            initial={{ opacity: 1, rotate: 0 }}
            animate={{ opacity: 0, rotate: 90 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <Chakra className="size-16 text-gold-bright" />
          </motion.span>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
