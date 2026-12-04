import React, { useEffect, useState } from "react";
import { getMatches } from "../../../lib/data";
import type { Match } from "../../../lib/data/types";
import { MaskReveal } from "../../../components/primitives/MaskReveal";

export const FixtureStrip: React.FC = () => {
  const [upcomingMatches, setUpcomingMatches] = useState<Match[]>([]);

  useEffect(() => {
    let cancelled = false;
    getMatches()
      .then((all) => {
        if (cancelled) return;
        setUpcomingMatches(all.filter((m) => m.status === "upcoming").slice(1, 4));
      })
      .catch((err) => console.error("FixtureStrip:", err));
    return () => { cancelled = true; };
  }, []);

  if (upcomingMatches.length === 0) return null;

  return (
    <section style={{ background: "transparent", padding: "4rem 2rem" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "2rem" }}>
          <h2 style={{ fontSize: "2.5rem", color: "white" }}>Upcoming Fixtures</h2>
          <a href="/matches" style={{ color: "var(--royal-blue)", fontWeight: 800, textDecoration: "underline" }}>Full Fixture List</a>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1.5rem" }}>
          {upcomingMatches.map((match, i) => (
            <MaskReveal key={match.id} delay={i * 0.1}>
              <div style={{ border: "1px solid rgba(255, 255, 255, 0.1)", borderRadius: "1rem", backdropFilter: "blur(10px)", padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem", background: "rgba(255,255,255,0.02)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", fontWeight: 700, color: "var(--text-muted)" }}>
                  <span>{match.competition}</span>
                  <span>{new Date(match.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontWeight: 800, fontSize: "1.1rem" }}>
                  <span style={{ color: "var(--royal-blue)" }}>{match.homeTeam}</span>
                  <span style={{ color: "var(--gold)", fontSize: "0.9rem", background: "var(--royal-blue)", padding: "0.2rem 0.6rem", borderRadius: "1rem" }}>VS</span>
                  <span style={{ color: "var(--royal-blue)" }}>{match.awayTeam}</span>
                </div>
              </div>
            </MaskReveal>
          ))}
        </div>
      </div>
    </section>
  );
};