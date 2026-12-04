import React from "react";
import type { Match } from "../../../lib/data/types";
import { LiveBadge } from "./LiveBadge";

const formatLong = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });

interface MatchHeaderProps {
  match: Match;
}

export const MatchHeader: React.FC<MatchHeaderProps> = ({ match }) => {
  const isLive = match.status === "live";
  const isFT = match.status === "ft";
  const showScore = isLive || isFT;

  return (
    <div
      style={{
        padding: "1.25rem 1.5rem",
        borderBottom: "1px solid rgba(212, 175, 55, 0.2)",
        display: "flex",
        flexDirection: "column",
        gap: "0.75rem",
      }}
    >
      {/* Meta line */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "0.5rem",
          fontSize: "0.7rem",
          textTransform: "uppercase",
          letterSpacing: "0.12em",
          color: "var(--text-muted)",
        }}
      >
        <span style={{ fontWeight: 600 }}>{match.competition}</span>
        <span>{formatLong(match.date)} · {formatTime(match.date)}</span>
        <span>{match.venue}</span>
      </div>

      {/* Teams row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr auto 1fr",
          alignItems: "center",
          gap: "1rem",
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-heading)",
            textTransform: "uppercase",
            fontSize: "clamp(1.15rem, 2.2vw, 1.65rem)",
            fontWeight: 800,
            textAlign: "right",
            color: "var(--text-light)",
          }}
        >
          {match.homeTeam}
        </span>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "0.25rem",
          }}
        >
          {showScore ? (
            <span
              key={`${match.homeScore}-${match.awayScore}`}
              style={{
                fontFamily: "var(--font-heading)",
                fontWeight: 900,
                fontSize: "clamp(1.75rem, 3.5vw, 2.5rem)",
                color: "var(--gold)",
                lineHeight: 1,
                letterSpacing: "0.02em",
                animation: isLive ? "scoreFlash 0.6s ease-out" : "none",
              }}
            >
              {match.homeScore ?? 0} – {match.awayScore ?? 0}
            </span>
          ) : (
            <span
              style={{
                fontFamily: "var(--font-heading)",
                fontWeight: 700,
                fontSize: "0.95rem",
                color: "var(--gold)",
                letterSpacing: "0.08em",
              }}
            >
              {formatTime(match.date)}
            </span>
          )}

          {isLive && <LiveBadge />}
          {isFT && (
            <span
              style={{
                fontSize: "0.68rem",
                textTransform: "uppercase",
                letterSpacing: "0.15em",
                color: "var(--text-muted)",
                fontWeight: 600,
              }}
            >
              Full Time
            </span>
          )}
        </div>

        <span
          style={{
            fontFamily: "var(--font-heading)",
            textTransform: "uppercase",
            fontSize: "clamp(1.15rem, 2.2vw, 1.65rem)",
            fontWeight: 800,
            textAlign: "left",
            color: "var(--text-light)",
          }}
        >
          {match.awayTeam}
        </span>
      </div>

      {/* Scorers (if FT/Live) */}
      {match.scorers && match.scorers.length > 0 && (
        <div
          style={{
            fontSize: "0.78rem",
            color: "var(--text-muted)",
            textAlign: "center",
            fontStyle: "italic",
          }}
        >
          ⚽ {match.scorers.join(" · ")}
        </div>
      )}

      <style>{`
        @keyframes scoreFlash {
          0%   { transform: scale(1); text-shadow: 0 0 0 rgba(212,175,55,0); }
          30%  { transform: scale(1.15); text-shadow: 0 0 18px rgba(212,175,55,0.9); }
          100% { transform: scale(1); text-shadow: 0 0 0 rgba(212,175,55,0); }
        }
      `}</style>
    </div>
  );
};