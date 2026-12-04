import React, { useEffect, useState } from "react";
import { getPlayers } from "../../../lib/data";
import type { Player } from "../../../lib/data/types";
import { MaskReveal } from "../../../components/primitives/MaskReveal";
import { motion } from "motion/react";

export const PlayerSpotlight: React.FC = () => {
  const [players, setPlayers] = useState<Player[]>([]);

  useEffect(() => {
    let cancelled = false;
    getPlayers()
      .then((data) => { if (!cancelled) setPlayers(data.slice(0, 3)); })
      .catch((err) => console.error("PlayerSpotlight:", err));
    return () => { cancelled = true; };
  }, []);

  if (players.length === 0) return null;

  return (
    <section style={{ padding: "6rem 2rem", maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{ textAlign: "center", marginBottom: "3rem" }}>
        <h2 style={{ fontSize: "2.5rem", fontWeight: 900, color: "var(--royal-blue)" }}>Player Spotlight</h2>
        <p style={{ color: "var(--text-muted)", fontSize: "1.1rem" }}>Meet the stars of the squad</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "2rem" }}>
        {players.map((player, i) => (
          <MaskReveal key={player.id} delay={i * 0.15}>
            <motion.div
              whileHover="hover"
              style={{ position: "relative", borderRadius: "1.5rem", overflow: "hidden", height: "400px", cursor: "pointer", boxShadow: "0 10px 30px rgba(10, 31, 68, 0.15)" }}
            >
              <motion.img
                src={player.image}
                alt={`${player.name}, ${player.position} — number ${player.number}`}
                loading="eager"
                decoding="async"
                width={400}
                height={533}
                variants={{ hover: { scale: 1.05 } }}
                transition={{ duration: 0.6 }}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                onError={(e) => {
                  const img = e.currentTarget;
                  if (!img.src.endsWith("/_placeholder.jpg")) {
                    img.src = "/images/players/_placeholder.jpg";
                  }
                }}
              />

              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(10, 31, 68, 0.95) 0%, transparent 60%)" }} />

              <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "1.5rem", color: "white", display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                <div>
                  <span style={{ color: "var(--gold)", fontWeight: 900, fontSize: "1.5rem" }}>#{player.number}</span>
                  <h3 style={{ fontSize: "1.4rem", color: "white", lineHeight: 1.1 }}>{player.name}</h3>
                  <p style={{ fontSize: "0.85rem", color: "rgba(255,255,255,0.7)", fontWeight: 600 }}>{player.position}</p>
                </div>
                <div style={{ background: "var(--gold)", padding: "0.5rem 0.8rem", borderRadius: "0.5rem", textAlign: "center" }}>
                  <div style={{ color: "var(--royal-blue)", fontSize: "1.2rem", fontWeight: 900, lineHeight: 1 }}>{player.stats.goals}</div>
                  <div style={{ color: "var(--royal-blue)", fontSize: "0.65rem", fontWeight: 800 }}>GOALS</div>
                </div>
              </div>
            </motion.div>
          </MaskReveal>
        ))}
      </div>
    </section>
  );
};