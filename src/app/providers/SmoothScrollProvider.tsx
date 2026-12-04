// src/app/providers/SmoothScrollProvider.tsx
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { initLenis, destroyLenis } from "../../lib/animation/lenis";
import { ScrollTrigger } from "../../lib/animation/gsap";

type MotionContextValue = {
  reducedMotion: boolean;
};

const MotionContext = createContext<MotionContextValue>({ reducedMotion: false });

export const useMotionPreference = (): MotionContextValue => useContext(MotionContext);

export const SmoothScrollProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mql.matches);

    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    // Skip Lenis entirely if the user prefers reduced motion.
    // Native scrolling is better for them — no fake smoothness.
    if (reducedMotion) return;

    initLenis();
    // Give ScrollTrigger a beat to recalculate after mount.
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 100);

    return () => {
      window.clearTimeout(id);
      destroyLenis();
    };
  }, [reducedMotion]);

  const value = useMemo(() => ({ reducedMotion }), [reducedMotion]);

  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
};