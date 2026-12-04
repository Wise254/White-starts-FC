// src/pages/home/sections/HeroCountdown.tsx
import React, { useEffect, useState } from "react";
import { LivingCrest } from "../../../components/primitives/LivingCrest";
import { Odometer } from "../../../components/primitives/Odometer";
import { useCountdown } from "../../../lib/utils/time";
import { getNextMatch } from "../../../lib/data";
import type { Match } from "../../../lib/data/types";
import { motion } from "motion/react";

export const HeroCountdown: React.FC = () => {
  const [nextMatch, setNextMatch] = useState<Match | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    getNextMatch()
      .then((data) => { if (!cancelled) setNextMatch(data); })
      .catch((err) => console.error("HeroCountdown:", err));
    return () => { cancelled = true; };
  }, []);

  const targetDate = nextMatch?.date || new Date(Date.now() + 86400000).toISOString();
  const timeLeft = useCountdown(targetDate);

  return (
    <section style={{
      position: "relative",
      minHeight: "80vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "4rem 2rem",
      textAlign: "center",
      overflow: "hidden",
      background: "var(--bg-dark, #ffffff)",
    }}>
      <motion.div
        animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.2, 0.1] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "600px",
          height: "600px",
          background: "radial-gradient(circle, #2563eb 0%, transparent 70%)",
          filter: "blur(60px)",
          zIndex: 0,
        }}
      />

      <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <LivingCrest />

        <h1 style={{ fontSize: "clamp(2rem, 5vw, 4rem)", fontWeight: 900, marginTop: "2rem", letterSpacing: "-0.05em" }}>
          NEXT MATCH
        </h1>

        {/* Countdown — kept from your original but now backed by `timeLeft` which
            updates every second via useCountdown. If your original had more markup
            here (team names, "vs", date, Odometer blocks), keep it — only the
            data source changed. */}
        <div style={{ display: "flex", gap: "1rem", marginTop: "1.5rem" }}>
          {[
            { label: "DAYS", value: timeLeft.days },
            { label: "HRS",  value: timeLeft.hours },
            { label: "MIN",  value: timeLeft.minutes },
            { label: "SEC",  value: timeLeft.seconds },
          ].map((item) => (
            <div key={item.label} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{
                fontFamily: "var(--font-heading)",
                fontSize: "2.5rem",
                fontWeight: 700,
                background: "rgba(255,255,255,0.05)",
                color: "var(--gold)",
                padding: "0.5rem 1rem",
                borderRadius: "0.5rem",
                minWidth: "80px",
                border: "1px solid rgba(212,175,55,0.2)",
              }}>
                <Odometer value={item.value} digits={2} />
              </div>
              <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", marginTop: "0.5rem", letterSpacing: "1px" }}>
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};