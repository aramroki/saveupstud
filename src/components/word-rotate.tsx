"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";

type WordRotateProps = {
  words: string[];
  duration?: number;
  className?: string;
};

export function WordRotate({ words, duration = 2500, className }: WordRotateProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      if (document.hidden) return;
      setIndex((previous) => (previous + 1) % words.length);
    }, duration);
    return () => clearInterval(interval);
  }, [words, duration]);

  const current = words[index % words.length] ?? "";

  return (
    <span className="inline-block overflow-hidden py-2 align-bottom">
      <MotionConfig reducedMotion="user">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={current}
            className={className}
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            {current}
          </motion.span>
        </AnimatePresence>
      </MotionConfig>
    </span>
  );
}
