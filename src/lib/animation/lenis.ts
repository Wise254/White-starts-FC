import Lenis from "lenis";
import { gsap, ScrollTrigger } from "./gsap";

let lenis: Lenis | null = null;

export const getLenis = (): Lenis | null => lenis;

export const initLenis = (): Lenis => {
  if (lenis) return lenis;

  lenis = new Lenis({
    duration: 1.1,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: 1.5,
  });

  // 1. Tell ScrollTrigger to update whenever Lenis scrolls
  lenis.on("scroll", ScrollTrigger.update);

  // 2. Drive Lenis from GSAP's ticker (single RAF loop)
  gsap.ticker.add((time) => {
    lenis?.raf(time * 1000);
  });

  gsap.ticker.lagSmoothing(0);

  return lenis;
};

export const destroyLenis = (): void => {
  lenis?.destroy();
  lenis = null;
};