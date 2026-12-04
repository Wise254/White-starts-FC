import React, { useEffect, useRef } from "react";
import { gsap } from "../../lib/animation/gsap";
import { useMotionPreference } from "../../app/providers/SmoothScrollProvider";

type MaskRevealProps = {
  children: React.ReactNode;
  delay?: number;
  className?: string;
};

export const MaskReveal: React.FC<MaskRevealProps> = ({ 
  children, 
  delay = 0, 
  className = "" 
}) => {
  const el = useRef<HTMLDivElement>(null);
  const { reducedMotion } = useMotionPreference();

  useEffect(() => {
    if (!el.current) return;

    // Ensure we start hidden
    gsap.set(el.current, { opacity: 0 });

    if (reducedMotion) {
      gsap.to(el.current, { opacity: 1, duration: 0.3, delay });
      return;
    }

    const anim = gsap.to(el.current, {
      clipPath: "inset(0 0 0% 0)", // Fully revealed
      y: 0,
      opacity: 1,
      duration: 1, // Slightly slower so you can see the wipe
      delay,
      ease: "power3.out",
      scrollTrigger: {
        trigger: el.current,
        start: "top 90%", // Trigger as soon as it enters the screen
        toggleActions: "play none none none", 
      }
    });

    // Set initial state for the animation to start from
    gsap.set(el.current, {
      clipPath: "inset(0 0 100% 0)", // Hidden from bottom
      y: 30, // Slide up effect
    });

    return () => {
      anim.kill();
    };
  }, [reducedMotion, delay]);

  return (
    <div ref={el} className={className}>
      {children}
    </div>
  );
};