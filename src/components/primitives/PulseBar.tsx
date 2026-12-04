import React from "react";
import { motion } from "motion/react";
import { useMotionPreference } from "../../app/providers/SmoothScrollProvider";

type PulseBarProps = {
  color?: string;
};

export const PulseBar: React.FC<PulseBarProps> = ({
  color = "#ef4444"
}) => {
  const { reducedMotion } = useMotionPreference();

  return (
    <div style={{ width: "100%", height: "4px", background: "var(--pulse-track)", overflow: "hidden" }}>
      <motion.div
        style={{ height: "100%", background: color, width: "100%" }}
        animate={
          reducedMotion
            ? { opacity: 1 }
            : { opacity: [0.4, 1, 0.4] }
        }
        transition={
          reducedMotion
            ? { duration: 0 }
            : { duration: 2, repeat: Infinity, ease: "easeInOut" }
        }
      />
    </div>
  );
};