import React, { useEffect, useState } from "react";
import { getHistory } from "../../../lib/data";
import type { HistoryEvent } from "../../../lib/data/types";

export const ClosingStats: React.FC = () => {
  const [events, setEvents] = useState<HistoryEvent[]>([]);

  useEffect(() => {
    let cancelled = false;
    getHistory()
      .then((data) => { if (!cancelled) setEvents(data); })
      .catch((err) => console.error("ClosingStats:", err));
    return () => { cancelled = true; };
  }, []);

  const years = events.map((e) => e.year).filter((y) => Number.isFinite(y));
  const first = years.length ? Math.min(...years) : null;
  const trophies = events.filter((e) => e.type === "trophy").length;
  const stadiums = events.filter((e) => e.type === "stadium").length;

  const stats = [
    { label: "Founded", value: first ? String(first) : "—" },
    { label: "Chapters", value: String(events.length) },
    { label: "Trophies", value: String(trophies) },
    { label: "Stadiums", value: String(stadiums) },
  ];

  return (
    <section style={{ padding: "7rem 2rem 8rem", textAlign: "center" }}>
      <p style={{ fontFamily: "var(--font-heading)", textTransform: "uppercase", letterSpacing: "0.3em", color: "var(--gold)", fontSize: "0.8rem", marginBottom: "1rem" }}>
        The legacy continues
      </p>
      <h2 style={{ fontFamily: "var(--font-heading)", textTransform: "uppercase", fontSize: "clamp(2rem, 6vw, 3.5rem)", lineHeight: 0.95, marginBottom: "3.5rem" }}>
        By the numbers
      </h2>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "2rem", maxWidth: "900px", margin: "0 auto" }}>
        {stats.map((s) => (
          <div key={s.label}>
            <div style={{ fontFamily: "var(--font-heading)", fontSize: "clamp(2.5rem, 6vw, 4rem)", fontWeight: 700, color: "var(--gold)", lineHeight: 1, letterSpacing: "-0.02em" }}>
              {s.value}
            </div>
            <div style={{ marginTop: "0.5rem", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.15em", color: "var(--text-muted)" }}>
              {s.label}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};