// src/pages/home/sections/LatestResultCard.tsx
import React, { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { Odometer } from "../../../components/primitives/Odometer";
import { getLatestMatch } from "../../../lib/data";
import type { Match } from "../../../lib/data/types";
import { useMotionPreference } from "../../../app/providers/SmoothScrollProvider";

export const LatestResultCard: React.FC = () => {
  const [match, setMatch] = useState<Match | undefined>(undefined);
  const { reducedMotion } = useMotionPreference();

  useEffect(() => {
    let cancelled = false;
    getLatestMatch()
      .then((data) => { if (!cancelled) setMatch(data); })
      .catch((err) => console.error("LatestResultCard:", err));
    return () => { cancelled = true; };
  }, []);

  // 3D Tilt Logic
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 150, damping: 20 });
  const mouseYSpring = useSpring(y, { stiffness: 150, damping: 20 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;

    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  if (!match) return null;

  return (
    <div style={{ padding: "4rem 2rem", display: "flex", justifyContent: "center" }}>
      <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX: reducedMotion ? 0 : rotateX,
          rotateY: reducedMotion ? 0 : rotateY,
          transformStyle: "preserve-3d",
          width: "100%",
          maxWidth: "600px",
          background: "rgba(255, 255, 255, 0.7)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(255, 255, 255, 0.5)",
          borderRadius: "1.5rem",
          padding: "2rem",
          boxShadow: "0 20px 40px rgba(0,0,0,0.1)",
          textAlign: "center"
        }}
      >
        <h3 style={{ fontSize: "0.875rem", fontWeight: 700, color: "#6b7280", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "1.5rem" }}>
          Latest Result • {match.competition}
        </h3>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ flex: 1, textAlign: "right", paddingRight: "1rem" }}>
            <h2 style={{ fontSize: "1.5rem", fontWeight: 800 }}>{match.homeTeam}</h2>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "1rem", background: "#111827", padding: "1rem 2rem", borderRadius: "1rem", color: "white" }}>
            <span style={{ fontSize: "3rem", fontWeight: 900 }}>
              <Odometer value={match.homeScore || 0} digits={2} />
            </span>
            <span style={{ fontSize: "1.5rem", color: "#6b7280", fontWeight: 800 }}>-</span>
            <span style={{ fontSize: "3rem", fontWeight: 900 }}>
              <Odometer value={match.awayScore || 0} digits={2} />
            </span>
          </div>

          <div style={{ flex: 1, textAlign: "left", paddingLeft: "1rem" }}>
            <h2 style={{ fontSize: "1.5rem", fontWeight: 800 }}>{match.awayTeam}</h2>
          </div>
        </div>

        {match.scorers && (
          <div style={{ marginTop: "1.5rem", fontSize: "0.875rem", color: "#6b7280" }}>
            ⚽ {match.scorers.join(" • ")}
          </div>
        )}
      </motion.div>
    </div>
  );
};