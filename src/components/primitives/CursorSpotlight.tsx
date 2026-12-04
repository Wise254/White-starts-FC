import React, { useEffect } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useMotionPreference } from "../../app/providers/SmoothScrollProvider";

export const CursorSpotlight: React.FC = () => {
  const { reducedMotion } = useMotionPreference();

  const mouseX = useMotionValue(-1000);
  const mouseY = useMotionValue(-1000);

  const springX = useSpring(mouseX, { stiffness: 100, damping: 25 });
  const springY = useSpring(mouseY, { stiffness: 100, damping: 25 });

  useEffect(() => {
    if (reducedMotion) return;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX - 300);
      mouseY.set(e.clientY - 300);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY, reducedMotion]);

  if (reducedMotion) return null;

  return (
    <motion.div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "600px",
        height: "600px",
        background:
          "radial-gradient(circle, var(--spotlight-gold) 0%, transparent 70%)",
        borderRadius: "50%",
        pointerEvents: "none",
        x: springX,
        y: springY,
      }}
    />
  );
};