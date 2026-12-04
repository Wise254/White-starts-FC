import React from "react";
import { motion } from "motion/react";
import { Player } from "../../lib/data/types";

interface PlayerCardProps {
  player: Player;
}

export const PlayerCard: React.FC<PlayerCardProps> = ({ player }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      whileHover="hover"
      style={{
        position: "relative",
        borderRadius: "1.5rem",
        overflow: "hidden",
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.1)",
        cursor: "pointer",
        aspectRatio: "3/4",
        boxShadow: "0 10px 30px rgba(0,0,0,0.3)"
      }}
    >
      {/* Player Image */}
<motion.img
  src={player.image}
  alt={`${player.name}, ${player.position} — number ${player.number}`}
  loading="lazy"
  decoding="async"
  width={400}
  height={533}
  variants={{ hover: { scale: 1.08 } }}
  transition={{ duration: 0.6 }}
  style={{
    width: "100%",
    height: "100%",
    objectFit: "cover",
    position: "absolute",
    filter: "grayscale(20%) brightness(0.8)",
  }}
  onError={(e) => {
    const img = e.currentTarget;
    if (!img.src.endsWith("/_placeholder.jpg")) {
      img.src = "/images/players/_placeholder.jpg";
    }
  }}
/>

      {/* Gradient Overlay */}
      <div style={{
        position: "absolute",
        inset: 0,
        background: "linear-gradient(to top, rgba(5, 11, 20, 1) 0%, rgba(5, 11, 20, 0.4) 40%, transparent 80%)"
      }} />

      {/* Top Right Number */}
      <div style={{
        position: "absolute",
        top: "1.5rem",
        right: "1.5rem",
        fontSize: "3rem",
        fontFamily: "var(--font-heading)",
        fontWeight: 900,
        color: "rgba(255,255,255,0.2)",
        lineHeight: 1
      }}>
        {player.number}
      </div>

      {/* Bottom Content */}
      <div style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        padding: "2rem",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end"
      }}>
        {/* Position Badge */}
        <span style={{
          background: "var(--gold)",
          color: "var(--royal-blue)",
          padding: "0.2rem 0.6rem",
          borderRadius: "0.25rem",
          fontSize: "0.75rem",
          fontWeight: 800,
          width: "fit-content",
          marginBottom: "0.5rem"
        }}>
          {player.position}
        </span>

        {/* Name */}
        <h3 style={{
          fontSize: "1.8rem",
          color: "white",
          lineHeight: 1.1,
          margin: 0
        }}>
          {player.name}
        </h3>

        {/* Animated Stats Box (Slides up on hover) */}
        <motion.div
          variants={{
            initial: { height: 0, opacity: 0, marginTop: 0 },
            hover: { height: "auto", opacity: 1, marginTop: "1rem" }
          }}
          initial="initial"
          transition={{ duration: 0.3 }}
          style={{ overflow: "hidden" }}
        >
          <div style={{
            display: "flex",
            gap: "1.5rem",
            borderTop: "1px solid rgba(255,255,255,0.2)",
            paddingTop: "1rem"
          }}>
            <div>
              <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: 700 }}>APPS</div>
              <div style={{ fontSize: "1.2rem", color: "var(--gold)", fontWeight: 800 }}>{player.stats.appearances}</div>
            </div>
            <div>
              <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: 700 }}>GOALS</div>
              <div style={{ fontSize: "1.2rem", color: "var(--gold)", fontWeight: 800 }}>{player.stats.goals}</div>
            </div>
            <div>
              <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: 700 }}>ASSISTS</div>
              <div style={{ fontSize: "1.2rem", color: "var(--gold)", fontWeight: 800 }}>{player.stats.assists}</div>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};