import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { getPlayers } from "../../lib/data";
import type { Player, Position } from "../../lib/data/types";
import { PlayerCard } from "../../components/primitives/PlayerCard";
import { SquadListView } from "./SquadListView";
import { TransferActivity } from "./components/TransferActivity";

type SortBy = "number" | "age" | "appearances" | "goals";
type ViewMode = "grid" | "list";

const POSITION_ORDER: Position[] = ["GK", "DEF", "MID", "FWD"];

const POSITION_LABEL: Record<Position, string> = {
  GK: "Goalkeepers",
  DEF: "Defenders",
  MID: "Midfielders",
  FWD: "Forwards",
};

const POSITION_ACCENT: Record<Position, string> = {
  GK: "#4C7FD4",
  DEF: "#D4AF37",
  MID: "#E8C86A",
  FWD: "#FF8B5A",
};

const SORT_OPTIONS: { value: SortBy; label: string }[] = [
  { value: "number", label: "By Number" },
  { value: "age", label: "By Age" },
  { value: "appearances", label: "By Appearances" },
  { value: "goals", label: "By Goals" },
];

export const SquadPage: React.FC = () => {
  const [allPlayers, setAllPlayers] = useState<Player[]>([]);
  const [filter, setFilter] = useState<Position | "ALL">("ALL");
  const [sortBy, setSortBy] = useState<SortBy>("number");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const reduced = useReducedMotion() ?? false;

  useEffect(() => {
    let cancelled = false;
    getPlayers()
      .then((data) => { if (!cancelled) setAllPlayers(data); })
      .catch((err) => console.error("SquadPage:", err));
    return () => { cancelled = true; };
  }, []);

  const counts = useMemo(() => {
    const c: Record<Position, number> = { GK: 0, DEF: 0, MID: 0, FWD: 0 };
    allPlayers.forEach((p) => { c[p.position]++; });
    return c;
  }, [allPlayers]);

  const summary = useMemo(() => {
    const total = allPlayers.length;
    const avgAge = total
      ? (allPlayers.reduce((s, p) => s + p.age, 0) / total).toFixed(1)
      : "0.0";
    const totalApps = allPlayers.reduce((s, p) => s + p.stats.appearances, 0);
    const totalGoals = allPlayers.reduce((s, p) => s + p.stats.goals, 0);
    return { total, avgAge, totalApps, totalGoals };
  }, [allPlayers]);

  const sortedPlayers = useMemo(() => {
    const filtered = filter === "ALL" ? allPlayers : allPlayers.filter((p) => p.position === filter);
    const arr = [...filtered];
    arr.sort((a, b) => {
      switch (sortBy) {
        case "age": return a.age - b.age;
        case "appearances": return b.stats.appearances - a.stats.appearances;
        case "goals": return b.stats.goals - a.stats.goals;
        case "number":
        default: return a.number - b.number;
      }
    });
    return arr;
  }, [allPlayers, filter, sortBy]);

  const grouped = useMemo(
    () =>
      POSITION_ORDER
        .map((pos) => ({ position: pos, players: sortedPlayers.filter((p) => p.position === pos) }))
        .filter((g) => g.players.length > 0),
    [sortedPlayers]
  );

  const positions: (Position | "ALL")[] = ["ALL", "GK", "DEF", "MID", "FWD"];
  const totalForChip = (pos: Position | "ALL") => pos === "ALL" ? allPlayers.length : counts[pos];

  const showGroups = filter === "ALL" && viewMode === "grid";

  return (
    <div style={{ padding: "6rem 2rem", maxWidth: "1200px", margin: "0 auto", minHeight: "100vh" }}>
      {/* ============ PAGE HEADER ============ */}
      <div style={{ textAlign: "center", marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "clamp(2.5rem, 6vw, 4rem)", color: "white", marginBottom: "0.75rem" }}>
          First Team Squad
        </h1>
        <p style={{ color: "var(--text-muted)", fontSize: "1.1rem" }}>
          Meet the players wearing the Royal Blue
        </p>
      </div>

      {/* ============ SUMMARY STRIP ============ */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: "1rem", padding: "1.25rem", marginBottom: "2.5rem", background: "rgba(10, 31, 68, 0.4)", border: "1px solid rgba(212, 175, 55, 0.15)", borderRadius: "0.75rem" }}>
        {[
          { label: "Players", value: summary.total },
          { label: "Avg Age", value: summary.avgAge },
          { label: "Appearances", value: summary.totalApps },
          { label: "Goals", value: summary.totalGoals },
        ].map((s) => (
          <div key={s.label} style={{ textAlign: "center" }}>
            <div style={{ fontFamily: "var(--font-heading)", fontSize: "1.6rem", fontWeight: 700, color: "var(--gold)", lineHeight: 1 }}>{s.value}</div>
            <div style={{ fontSize: "0.68rem", textTransform: "uppercase", letterSpacing: "0.15em", color: "var(--text-muted)", marginTop: "0.35rem" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* ============ STICKY FILTER BAR ============ */}
      <div style={{ position: "sticky", top: "80px", zIndex: 50, marginBottom: "2.5rem", padding: "0.85rem 1rem", background: "rgba(5, 11, 20, 0.85)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)", borderRadius: "0.75rem", border: "1px solid rgba(212, 175, 55, 0.2)", display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          {positions.map((pos) => {
            const active = filter === pos;
            return (
              <button key={pos} onClick={() => setFilter(pos)} style={{ background: active ? "var(--gold)" : "rgba(255,255,255,0.05)", color: active ? "var(--royal-blue)" : "white", border: "1px solid " + (active ? "var(--gold)" : "rgba(255,255,255,0.1)"), padding: "0.5rem 1rem", borderRadius: "2rem", fontWeight: 800, fontSize: "0.8rem", letterSpacing: "0.05em", cursor: "pointer", transition: reduced ? "none" : "all 0.2s ease", display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                {pos}
                <span style={{ background: active ? "rgba(10, 31, 68, 0.2)" : "rgba(212, 175, 55, 0.2)", color: active ? "var(--royal-blue)" : "var(--gold)", padding: "0.05rem 0.4rem", borderRadius: "1rem", fontSize: "0.65rem", fontWeight: 700 }}>{totalForChip(pos)}</span>
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortBy)} aria-label="Sort players" style={{ background: "rgba(255,255,255,0.05)", color: "white", border: "1px solid rgba(212,175,55,0.3)", padding: "0.5rem 1rem", borderRadius: "0.5rem", fontFamily: "var(--font-heading)", textTransform: "uppercase", fontSize: "0.72rem", letterSpacing: "0.1em", cursor: "pointer", outline: "none" }}>
            {SORT_OPTIONS.map((o) => (<option key={o.value} value={o.value} style={{ background: "var(--royal-blue)", color: "white" }}>{o.label}</option>))}
          </select>

          <div style={{ display: "flex", background: "rgba(255,255,255,0.05)", borderRadius: "2rem", padding: "0.2rem" }}>
            {(["grid", "list"] as const).map((mode) => {
              const active = viewMode === mode;
              return (
                <button key={mode} onClick={() => setViewMode(mode)} style={{ background: active ? "var(--gold)" : "transparent", color: active ? "var(--royal-blue)" : "white", border: "none", padding: "0.4rem 0.85rem", borderRadius: "2rem", fontFamily: "var(--font-heading)", textTransform: "uppercase", fontSize: "0.7rem", letterSpacing: "0.1em", cursor: "pointer", fontWeight: 700, transition: reduced ? "none" : "all 0.2s ease" }}>
                  {mode === "grid" ? "Grid" : "List"}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ============ EMPTY STATE ============ */}
      {sortedPlayers.length === 0 && (
        <div style={{ textAlign: "center", padding: "4rem 2rem" }}>
          <p style={{ fontFamily: "var(--font-heading)", textTransform: "uppercase", fontSize: "1.4rem", color: "var(--gold)" }}>
            {allPlayers.length === 0 ? "Loading squad…" : "No players in this category"}
          </p>
          {allPlayers.length > 0 && (
            <p style={{ color: "var(--text-muted)", marginTop: "0.5rem" }}>Try a different position filter.</p>
          )}
        </div>
      )}

      {/* ============ GRID VIEW ============ */}
      {viewMode === "grid" && sortedPlayers.length > 0 && (
        <>
          {showGroups ? (
            grouped.map((g) => (
              <section key={g.position} style={{ marginBottom: "3rem" }}>
                <header style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem" }}>
                  <span style={{ width: "6px", height: "28px", background: POSITION_ACCENT[g.position], borderRadius: "3px" }} />
                  <h2 style={{ fontFamily: "var(--font-heading)", textTransform: "uppercase", fontSize: "1.4rem", letterSpacing: "0.05em", color: "white" }}>{POSITION_LABEL[g.position]}</h2>
                  <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>{g.players.length}</span>
                  <div style={{ flex: 1, height: "1px", background: "rgba(212,175,55,0.15)" }} />
                </header>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 280px), 1fr))", gap: "2rem" }}>
                  {g.players.map((player) => (
                    <motion.div key={player.id} layout><PlayerCard player={player} /></motion.div>
                  ))}
                </div>
              </section>
            ))
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 280px), 1fr))", gap: "2rem" }}>
              <AnimatePresence mode="popLayout">
                {sortedPlayers.map((player, i) => (
                  <motion.div key={player.id} layout initial={{ opacity: 0, y: reduced ? 0 : 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduced ? 0 : -10 }} transition={{ duration: 0.3, delay: reduced ? 0 : i * 0.03 }}>
                    <PlayerCard player={player} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </>
      )}

            {/* ============ LIST VIEW ============ */}
            {viewMode === "list" && sortedPlayers.length > 0 && (
        <SquadListView players={sortedPlayers} />
      )}

      {/* ============ TRANSFER ACTIVITY ============ */}
      <TransferActivity />
    </div>
  );
};