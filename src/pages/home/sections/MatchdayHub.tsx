import React, { useRef, useEffect, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { Odometer } from "../../../components/primitives/Odometer";
import { LivingCrest } from "../../../components/primitives/LivingCrest";
import { useCountdown } from "../../../lib/utils/time";
import { getNextMatch, getLatestMatch } from "../../../lib/data";
import type { Match } from "../../../lib/data/types";
import { useMotionPreference } from "../../../app/providers/SmoothScrollProvider";
import { gsap } from "../../../lib/animation/gsap";

export const MatchdayHub: React.FC = () => {
  const [nextMatch, setNextMatch] = useState<Match | undefined>(undefined);
  const [latestMatch, setLatestMatch] = useState<Match | undefined>(undefined);
  const { reducedMotion } = useMotionPreference();

  useEffect(() => {
    let cancelled = false;
    Promise.all([getNextMatch(), getLatestMatch()])
      .then(([next, latest]) => {
        if (cancelled) return;
        setNextMatch(next);
        setLatestMatch(latest);
      })
      .catch((err) => console.error("MatchdayHub:", err));
    return () => { cancelled = true; };
  }, []);

  const targetDate = nextMatch?.date || new Date(Date.now() + 86400000).toISOString();
  const timeLeft = useCountdown(targetDate);

  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseXSpring = useSpring(x, { stiffness: 100, damping: 30 });
  const mouseYSpring = useSpring(y, { stiffness: 100, damping: 30 });
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["8deg", "-8deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-8deg", "8deg"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const crestWrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || !crestWrapperRef.current) return;
    const anim = gsap.to(crestWrapperRef.current, {
      y: 150, ease: "none",
      scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: true },
    });
    return () => { anim.kill(); };
  }, [reducedMotion]);

  return (
    <div style={{ padding: "4rem 2rem", background: "transparent", display: "flex", justifyContent: "center", perspective: "1000px" }}>
      <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => { x.set(0); y.set(0); }}
        style={{
          rotateX: reducedMotion ? 0 : rotateX,
          rotateY: reducedMotion ? 0 : rotateY,
          transformStyle: "preserve-3d",
          width: "100%", maxWidth: "1200px",
          background: "rgba(255, 255, 255, 0.02)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
          borderTop: "1px solid rgba(255, 255, 255, 0.3)",
          borderLeft: "1px solid rgba(255, 255, 255, 0.3)",
          borderRadius: "2rem", padding: "3rem",
          display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3rem", alignItems: "center",
          boxShadow: "0 30px 60px -15px rgba(0,0,0,0.6)",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", transform: "translateZ(30px)" }}>
          <div ref={crestWrapperRef} style={{ marginBottom: "1rem" }}>
            <LivingCrest />
          </div>

          <div style={{ background: "var(--gold)", color: "var(--royal-blue)", padding: "0.4rem 1rem", borderRadius: "2rem", fontWeight: 800, fontSize: "0.85rem", marginBottom: "1rem" }}>
            NEXT MATCH • {nextMatch?.competition || "LEAGUE"}
          </div>

          <h2 style={{ fontSize: "3rem", color: "white", lineHeight: 1, marginBottom: "1.5rem" }}>
            {nextMatch
              ? <>{nextMatch.homeTeam} <span style={{ color: "var(--gold)", fontSize: "1.5rem" }}>vs</span> {nextMatch.awayTeam}</>
              : "OPPONENT TBD"}
          </h2>

          <div style={{ display: "flex", gap: "1rem" }}>
            {[
              { label: "DAYS", value: timeLeft.days },
              { label: "HRS", value: timeLeft.hours },
              { label: "MIN", value: timeLeft.minutes },
              { label: "SEC", value: timeLeft.seconds },
            ].map((item) => (
              <div key={item.label} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{ fontFamily: "var(--font-heading)", fontSize: "2.5rem", fontWeight: 700, background: "rgba(255, 255, 255, 0.05)", color: "var(--gold)", padding: "0.5rem 1rem", borderRadius: "0.5rem", minWidth: "80px", border: "1px solid rgba(212, 175, 55, 0.2)" }}>
                  <Odometer value={item.value} digits={2} />
                </div>
                <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", marginTop: "0.5rem", letterSpacing: "1px" }}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ transform: "translateZ(50px)", display: "flex", flexDirection: "column", alignItems: "center", background: "rgba(0,0,0,0.2)", padding: "2rem", borderRadius: "1.5rem", border: "1px solid rgba(255,255,255,0.05)" }}>
          <h3 style={{ color: "var(--text-muted)", fontSize: "0.9rem", letterSpacing: "0.2em", marginBottom: "1.5rem" }}>LATEST RESULT</h3>
          {latestMatch && (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                <h4 style={{ fontSize: "1.2rem", color: "white", flex: 1, textAlign: "right" }}>{latestMatch.homeTeam}</h4>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem", background: "var(--gold)", padding: "0.8rem 1.2rem", borderRadius: "1rem", color: "var(--royal-blue)", margin: "0 1rem" }}>
                  <span style={{ fontFamily: "var(--font-heading)", fontSize: "2.5rem", fontWeight: 700 }}><Odometer value={latestMatch.homeScore || 0} digits={2} /></span>
                  <span style={{ fontFamily: "var(--font-heading)", fontSize: "1.5rem", fontWeight: 700 }}>-</span>
                  <span style={{ fontFamily: "var(--font-heading)", fontSize: "2.5rem", fontWeight: 700 }}><Odometer value={latestMatch.awayScore || 0} digits={2} /></span>
                </div>
                <h4 style={{ fontSize: "1.2rem", color: "white", flex: 1, textAlign: "left" }}>{latestMatch.awayTeam}</h4>
              </div>
              <div style={{ marginTop: "1.5rem", fontSize: "0.85rem", color: "var(--text-muted)", fontStyle: "italic", textAlign: "center" }}>
                ⚽ {latestMatch.scorers?.join(" • ")}
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
};