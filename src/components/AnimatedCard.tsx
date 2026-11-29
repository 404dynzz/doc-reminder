"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";

interface AnimatedCardProps {
  children: ReactNode;
  className?: string;
  index?: number;
  enableHover?: boolean;
}

export function AnimatedCard({
  children,
  className,
  index = 0,
  enableHover = false,
}: AnimatedCardProps) {
  const cappedDelay = Math.min(index, 6) * 0.04;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.28,
        delay: cappedDelay,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={enableHover ? { y: -2 } : undefined}
      className={className}
    >
      {children}
    </motion.div>
  );
}
