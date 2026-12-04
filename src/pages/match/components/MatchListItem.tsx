import React from "react";
import type { Match } from "../../../lib/data/types";
import { LiveBadge } from "./LiveBadge";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });

const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });

interface MatchListItemProps {
  match: Match;
  active: boolean;
  onSelect: (id: string) => void;
}

export const MatchListItem: React.FC<MatchListItemProps> = ({
  match,
  active,
  onSelect,
}) => {
  const isLive = match.status === "live";
  const isFT = match.status === "ft";

  // Score block
  const scoreLine = (() => {
    if (isLive) return `${match.homeScore ?? 0} – ${match.awayScore ?? 0}`;
    if (isFT) return `${match.homeScore ?? 0} – ${match.awayScore ?? 0}`;
    return formatTime(match.date);
  })();

  return (
    <button
      type="button"
      onClick={() => onSelect(match.id)}
      aria-pressed={active}
      style={{
        width: "100%",
        textAlign: "left",
        display: "flex",
        flexDirection: "column",
        gap: "0.55rem",
        padding: "0.9rem 1rem",
        background: active
          ? "rgba(212, 175, 55, 0.12)"
          : isLive
            ? "rgba(212, 175, 55, 0.05)"
            : "rgba(10, 31, 68, 0.35)",
        border: "1px solid",
        borderColor: active
          ? "var(--gold)"
          : isLive
            ? "rgba(212, 175, 55, 0.4)"
            : "rgba(255,255,255,0.08)",
        borderRadius: "0.6rem",
        cursor: "pointer",
        color: "var(--text-light)",
        transition: "background 0.2s ease, border-color 0.2s ease, transform 0.2s ease",
        fontFamily: "inherit",
      }}
      onMouseEnter={(e) => {
        if (!active) {
          e.currentTarget.style.background = "rgba(212, 175, 55, 0.08)";
          e.currentTarget.style.transform = "translateX(2px)";
        }
      }}
      onMouseLeave={(e) => {
        if (!active) {
          e.currentTarget.style.background = isLive
            ? "rgba(212, 175, 55, 0.05)"
            : "rgba(10, 31, 68, 0.35)";
          e.currentTarget.style.transform = "translateX(0)";
        }
      }}
    >
      {/* Top row: competition + state */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: "0.68rem",
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          color: "var(--text-muted)",
        }}
      >
        <span style={{ fontWeight: 600 }}>{match.competition}</span>
        {isLive ? (
          <LiveBadge compact />
        ) : isFT ? (
          <span style={{ color: "var(--gold)", fontWeight: 700 }}>FT</span>
        ) : (
          <span>{formatDate(match.date)}</span>
        )}
      </div>

      {/* Teams + score */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr auto 1fr",
          alignItems: "center",
          gap: "0.75rem",
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-heading)",
            textTransform: "uppercase",
            fontSize: "0.95rem",
            fontWeight: 700,
            color: active || isLive ? "var(--text-light)" : "rgba(255,255,255,0.85)",
            textAlign: "left",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {match.homeTeam}
        </span>

        <span
          style={{
            fontFamily: "var(--font-heading)",
            fontWeight: 900,
            fontSize: isLive || isFT ? "1.15rem" : "0.85rem",
            color: isLive || isFT ? "var(--gold)" : "var(--text-muted)",
            padding: "0.1rem 0.5rem",
            borderRadius: "0.3rem",
            background:
              isLive || isFT ? "rgba(212, 175, 55, 0.1)" : "transparent",
            whiteSpace: "nowrap",
            letterSpacing: "0.05em",
          }}
        >
          {scoreLine}
        </span>

        <span
          style={{
            fontFamily: "var(--font-heading)",
            textTransform: "uppercase",
            fontSize: "0.95rem",
            fontWeight: 700,
            color: active || isLive ? "var(--text-light)" : "rgba(255,255,255,0.85)",
            textAlign: "right",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {match.awayTeam}
        </span>
      </div>
    </button>
  );
};