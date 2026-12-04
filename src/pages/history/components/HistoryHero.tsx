import React from "react";
import { MaskReveal } from "../../../components/primitives/MaskReveal";

export const HistoryHero: React.FC = () => {
  return (
    <section
      style={{
        position: "relative",
        height: "100vh",
        minHeight: "600px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        borderBottom: "1px solid rgba(212, 175, 55, 0.2)",
      }}
    >
      {/* Radial gold glow behind heading */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 45%, rgba(212,175,55,0.12) 0%, transparent 55%)",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "relative",
          textAlign: "center",
          padding: "0 2rem",
          zIndex: 1,
        }}
      >
        <MaskReveal>
          <p
            style={{
              fontFamily: "var(--font-heading)",
              textTransform: "uppercase",
              letterSpacing: "0.4em",
              color: "var(--gold)",
              fontSize: "0.85rem",
              marginBottom: "1.5rem",
            }}
          >
            Founded 1902 · Est. Kingdom of Football
          </p>
        </MaskReveal>

        <MaskReveal delay={0.15}>
          <h1
            style={{
              fontFamily: "var(--font-heading)",
              textTransform: "uppercase",
              fontWeight: 700,
              fontSize: "clamp(4rem, 16vw, 12rem)",
              lineHeight: 0.85,
              letterSpacing: "-0.03em",
              color: "var(--text-light)",
            }}
          >
            Our
            <br />
            <span style={{ color: "var(--gold)" }}>Legacy</span>
          </h1>
        </MaskReveal>

        <MaskReveal delay={0.3}>
          <div
            style={{
              marginTop: "2.5rem",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "0.75rem",
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-heading)",
                textTransform: "uppercase",
                letterSpacing: "0.2em",
                fontSize: "0.75rem",
                color: "var(--text-muted)",
              }}
            >
              Scroll to travel through time
            </span>
            <div
              style={{
                width: "1px",
                height: "40px",
                background:
                  "linear-gradient(180deg, var(--gold), transparent)",
              }}
            />
          </div>
        </MaskReveal>
      </div>
    </section>
  );
};