import React from "react";
import { Player, Position } from "../../lib/data/types";

const POSITION_ACCENT: Record<Position, string> = {
  GK: "#4C7FD4",
  DEF: "#D4AF37",
  MID: "#E8C86A",
  FWD: "#FF8B5A",
};

interface SquadListViewProps {
  players: Player[];
}

export const SquadListView: React.FC<SquadListViewProps> = ({ players }) => {
  const columns = ["#", "Player", "Pos", "Nat", "Age", "Apps", "G", "A"];
  const gridCols = "56px 2fr 64px 1fr 56px 60px 48px 48px";

  return (
    <div
      style={{
        overflowX: "auto",
        background: "rgba(10, 31, 68, 0.4)",
        border: "1px solid rgba(212, 175, 55, 0.15)",
        borderRadius: "0.75rem",
      }}
    >
      <div style={{ minWidth: "640px" }}>
        {/* Header row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: gridCols,
            padding: "1rem 1.25rem",
            borderBottom: "1px solid rgba(212, 175, 55, 0.2)",
            fontSize: "0.7rem",
            textTransform: "uppercase",
            letterSpacing: "0.15em",
            color: "var(--text-muted)",
            fontWeight: 600,
          }}
        >
          {columns.map((c) => (
            <span key={c}>{c}</span>
          ))}
        </div>

        {/* Data rows */}
        {players.map((player, i) => (
          <div
            key={player.id}
            style={{
              display: "grid",
              gridTemplateColumns: gridCols,
              padding: "0.75rem 1.25rem",
              alignItems: "center",
              borderBottom:
                i < players.length - 1
                  ? "1px solid rgba(255,255,255,0.05)"
                  : "none",
              transition: "background 0.2s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(212, 175, 55, 0.08)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-heading)",
                fontSize: "1.1rem",
                color: "var(--gold)",
                fontWeight: 700,
              }}
            >
              {player.number}
            </span>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
                minWidth: 0,
              }}
            >
              <img
  src={player.image}
  alt={player.name}
  loading="lazy"
  decoding="async"
  width={32}
  height={32}
  style={{
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    objectFit: "cover",
    border: "1px solid rgba(212,175,55,0.3)",
    flexShrink: 0,
    background: "rgba(10,31,68,0.4)",
  }}
  onError={(e) => {
    const img = e.currentTarget;
    if (!img.src.endsWith("/_placeholder.jpg")) {
      img.src = "/images/players/_placeholder.jpg";
    }
  }}
/>
              <span
                style={{
                  fontWeight: 600,
                  fontSize: "0.95rem",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {player.name}
              </span>
            </div>

            <span style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
              <span
                style={{
                  width: "6px",
                  height: "6px",
                  borderRadius: "50%",
                  background: POSITION_ACCENT[player.position],
                }}
              />
              <span
                style={{
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                  color: POSITION_ACCENT[player.position],
                }}
              >
                {player.position}
              </span>
            </span>

            <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
              {player.nationality}
            </span>
            <span style={{ fontSize: "0.85rem" }}>{player.age}</span>
            <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>
              {player.stats.appearances}
            </span>
            <span
              style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--gold)" }}
            >
              {player.stats.goals}
            </span>
            <span style={{ fontSize: "0.85rem" }}>{player.stats.assists}</span>
          </div>
        ))}
      </div>
    </div>
  );
};