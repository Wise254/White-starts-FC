import React, { useEffect } from "react";
import { Navbar } from "../../components/nav/Navbar";
import { Footer } from "../../components/nav/Footer";
import { PulseBar } from "../../components/primitives/PulseBar";
import { CursorSpotlight } from "../../components/primitives/CursorSpotlight";
import { getLenis } from "../../lib/animation/lenis";
import { ScrollTrigger } from "../../lib/animation/gsap";
import { motion } from "motion/react";

export const RootLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useEffect(() => {
    const lenis = getLenis();
    const timer = setTimeout(() => {
      lenis?.resize();
      ScrollTrigger.refresh();
    }, 100);
    return () => clearTimeout(timer);
  }, [children]);

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh", position: "relative" }}>

      {/* 1. AMBIENT BACKGROUND GLOW */}
      <motion.div
        animate={{ backgroundPosition: ["0% 0%", "100% 100%", "0% 0%"] }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        style={{
          position: "fixed", inset: 0, zIndex: 0,
          background:
            "radial-gradient(circle at 20% 30%, var(--glow-blue) 0%, transparent 50%), radial-gradient(circle at 80% 80%, var(--glow-gold) 0%, transparent 50%)",
          backgroundSize: "200% 200%",
          pointerEvents: "none",
        }}
      />

      {/* 2. CURSOR SPOTLIGHT */}
      <div style={{ position: "fixed", inset: 0, zIndex: 1, pointerEvents: "none" }}>
        <CursorSpotlight />
      </div>

      {/* 3. CONTENT (Highest Layer) */}
      <div style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", minHeight: "100vh" }}>
        <PulseBar color="var(--gold)" />
        <Navbar />
        <main style={{ flex: 1, paddingTop: "80px" }}>
          {children}
        </main>
        <Footer />
      </div>

    </div>
  );
};