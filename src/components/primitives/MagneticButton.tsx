import React, { useRef } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useMotionPreference } from "../../app/providers/SmoothScrollProvider";

// 1. Define the props interface properly
interface MagneticButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

// 2. Export the component directly so TypeScript recognizes it
export function MagneticButton({ children, onClick, className = "" }: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const { reducedMotion } = useMotionPreference();

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, { stiffness: 150, damping: 15, mass: 0.1 });
  const springY = useSpring(y, { stiffness: 150, damping: 15, mass: 0.1 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (reducedMotion || !ref.current) return;
    const { left, top, width, height } = ref.current.getBoundingClientRect();
    const centerX = left + width / 2;
    const centerY = top + height / 2;
    
    x.set((e.clientX - centerX) * 0.3);
    y.set((e.clientY - centerY) * 0.3);
  };

  const handleMouseLeave = () => {
    if (reducedMotion) return;
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: springX, y: springY, background: "transparent", border: "none" }}
      whileTap={{ scale: reducedMotion ? 1 : 0.95 }}
      className={className}
    >
      {children}
    </motion.button>
  );
}