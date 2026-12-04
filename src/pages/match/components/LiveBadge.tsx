import React from "react";
import { useReducedMotion } from "motion/react";

export const LiveBadge: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const reduced = useReducedMotion() ?? false;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "0.4rem",
        background: "rgba(212, 175, 55, 0.15)",
        border: "1px solid var(--gold)",
        color: "var(--gold)",
        padding: compact ? "0.15rem 0.45rem" : "0.25rem 0.6rem",
        borderRadius: "2rem",
        fontSize: compact ? "0.6rem" : "0.68rem",
        fontWeight: 800,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        fontFamily: "var(--font-heading)",
      }}
    >
      <span
        style={{
          width: "6px",
          height: "6px",
          borderRadius: "50%",
          background: "var(--gold)",
          boxShadow: "0 0 6px var(--gold)",
          animation: reduced ? "none" : "pulse 1.4s ease-in-out infinite",
        }}
      />
      Live
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%      { opacity: 0.4; transform: scale(0.85); }
        }
      `}</style>
    </span>
  );
};