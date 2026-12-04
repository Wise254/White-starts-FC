// src/lib/animation/gsap.ts
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register plugins once — importing this module anywhere guarantees it.
gsap.registerPlugin(ScrollTrigger);

// Global defaults so every tween feels consistent.
gsap.defaults({
  ease: "power3.out",
  duration: 0.8,
});

// Detect reduced motion at module level for GSAP timelines.
// Note: components should ALSO use the React hook — this is a safety net.
export const prefersReducedMotion = (): boolean => {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

// Helper: every timeline should call this to honor reduced motion.
// If reduced motion is on, jump the timeline to the end instantly.
export const settleIfReduced = (timeline: gsap.core.Timeline): gsap.core.Timeline => {
  if (prefersReducedMotion()) {
    timeline.progress(1).pause();
  }
  return timeline;
};

export { gsap, ScrollTrigger };