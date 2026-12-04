import React from "react";
import type { HistoryEvent } from "../../../lib/data/types";

const TYPE_META: Record<
  HistoryEvent["type"],
  { accent: string; label: string }
> = {
  trophy: { accent: "var(--gold)", label: "Trophy" },
  stadium: { accent: "#4C7FD4", label: "Stadium" },
  record: { accent: "var(--cream)", label: "Record" },
  milestone: { accent: "#E8C86A", label: "Milestone" },
};

interface TimelineCardProps {
  event: HistoryEvent;
}

export const TimelineCard: React.FC<TimelineCardProps> = ({ event }) => {
  const meta = TYPE_META[event.type];

  return (
    <div
      style={{
        flexShrink: 0,
        width: "clamp(280px, 32vw, 380px)",
        padding: "2rem 1.75rem",
        background: "rgba(10, 31, 68, 0.55)",
        border: "1px solid rgba(212, 175, 55, 0.2)",
        borderTop: `3px solid ${meta.accent}`,
        borderRadius: "0.75rem",
        backdropFilter: "blur(6px)",
        display: "flex",
        flexDirection: "column",
        gap: "0.9rem",
        height: "fit-content",
        alignSelf: "center",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span
          style={{
            fontFamily: "var(--font-heading)",
            fontSize: "clamp(2rem, 4vw, 2.75rem)",
            fontWeight: 700,
            color: meta.accent,
            lineHeight: 1,
            letterSpacing: "-0.02em",
          }}
        >
          {event.year}
        </span>
        <span
          style={{
            fontFamily: "var(--font-heading)",
            fontSize: "0.65rem",
            textTransform: "uppercase",
            letterSpacing: "0.18em",
            color: meta.accent,
            padding: "0.25rem 0.6rem",
            border: `1px solid ${meta.accent}`,
            borderRadius: "0.25rem",
          }}
        >
          {meta.label}
        </span>
      </div>

      <h3
        style={{
          fontFamily: "var(--font-heading)",
          textTransform: "uppercase",
          fontSize: "1.15rem",
          lineHeight: 1.2,
          letterSpacing: "0.01em",
          color: "var(--text-light)",
        }}
      >
        {event.title}
      </h3>

      <p
        style={{
          fontSize: "0.9rem",
          lineHeight: 1.65,
          color: "rgba(255,255,255,0.75)",
        }}
      >
        {event.description}
      </p>
    </div>
  );
};