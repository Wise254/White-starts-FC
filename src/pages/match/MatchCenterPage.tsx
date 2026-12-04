import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { getMatches, getLineupsForMatch } from "../../lib/data";
import type { Match, MatchStatus } from "../../lib/data/types";
import { FormationPitch } from "../../components/primitives/FormationPitch";
import { MatchListItem } from "./components/MatchListItem";
import { MatchHeader } from "./components/MatchHeader";
import { EmptyState } from "./components/EmptyState";

type Tab = "upcoming" | "live" | "ft";

const TAB_LABEL: Record<Tab, string> = {
  upcoming: "Upcoming",
  live: "Live",
  ft: "Results",
};

const TAB_STATUS: Record<Tab, MatchStatus> = {
  upcoming: "upcoming",
  live: "live",
  ft: "ft",
};

type LineupProp = {
  formation: string;
  players: { id: string; name: string; number: number; x: number; y: number }[];
};

export const MatchCenterPage: React.FC = () => {
  const [allMatches, setAllMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const reduced = useReducedMotion() ?? false;

  useEffect(() => {
    let cancelled = false;
    getMatches()
      .then((data) => { if (!cancelled) setAllMatches(data); })
      .catch((err) => console.error("MatchCenterPage:", err))
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  // Sort each bucket by date; live first if present, otherwise next upcoming
  const buckets = useMemo(() => {
    const sortByDate = (arr: Match[]) =>
      [...arr].sort((a, b) => +new Date(a.date) - +new Date(b.date));
    return {
      upcoming: sortByDate(allMatches.filter((m) => m.status === "upcoming")),
      live: allMatches.filter((m) => m.status === "live"),
      ft: sortByDate(allMatches.filter((m) => m.status === "ft")).reverse(),
    };
  }, [allMatches]);

  // Default tab: live → upcoming → ft
  const defaultTab: Tab =
    buckets.live.length > 0
      ? "live"
      : buckets.upcoming.length > 0
        ? "upcoming"
        : "ft";

  const [tab, setTab] = useState<Tab>(defaultTab);

  // If the default tab changes once data loads (e.g. live match arrives),
  // snap the active tab to it — but only if the user hasn't manually picked one.
  const [userPickedTab, setUserPickedTab] = useState(false);
  useEffect(() => {
    if (!userPickedTab) setTab(defaultTab);
  }, [defaultTab, userPickedTab]);

  // Currently selected match id — defaults to first in the active bucket
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // When tab changes (or on first mount), auto-select first match
  useEffect(() => {
    const list = buckets[tab];
    if (list.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!list.some((m) => m.id === selectedId)) {
      setSelectedId(list[0].id);
    }
  }, [tab, buckets, selectedId]);

  const selectedMatch = useMemo(
    () => allMatches.find((m) => m.id === selectedId) ?? null,
    [allMatches, selectedId]
  );

  // ============================================================
  // LINEUPS — fetch the saved lineup rows for the selected match
  // ============================================================
  const [homeLineup, setHomeLineup] = useState<LineupProp | null>(null);
  const [awayLineup, setAwayLineup] = useState<LineupProp | null>(null);

  useEffect(() => {
    if (!selectedMatch) {
      setHomeLineup(null);
      setAwayLineup(null);
      return;
    }
    let cancelled = false;
    getLineupsForMatch(selectedMatch.id)
      .then((lineups) => {
        if (cancelled) return;
        const home = lineups.find((l) => l.team === "home");
        const away = lineups.find((l) => l.team === "away");
        setHomeLineup(home ? { formation: home.formation, players: home.players } : null);
        setAwayLineup(away ? { formation: away.formation, players: away.players } : null);
      })
      .catch((err) => console.error("MatchCenterPage lineups:", err));
    return () => { cancelled = true; };
  }, [selectedMatch]);

  const currentList = buckets[tab];

  return (
    <div
      style={{
        padding: "6rem 2rem",
        maxWidth: "1400px",
        margin: "0 auto",
        minHeight: "100vh",
      }}
    >
      {/* Page heading */}
      <header style={{ marginBottom: "2.5rem" }}>
        <p
          style={{
            fontFamily: "var(--font-heading)",
            textTransform: "uppercase",
            letterSpacing: "0.3em",
            color: "var(--gold)",
            fontSize: "0.75rem",
            marginBottom: "0.5rem",
          }}
        >
          Fixtures & Results
        </p>
        <h1
          style={{
            fontFamily: "var(--font-heading)",
            textTransform: "uppercase",
            fontSize: "clamp(2rem, 5vw, 3.5rem)",
            lineHeight: 0.95,
            letterSpacing: "-0.02em",
          }}
        >
          Match Center
        </h1>
      </header>

      {/* Tab switcher */}
      <div
        style={{
          display: "inline-flex",
          background: "rgba(10, 31, 68, 0.5)",
          border: "1px solid rgba(212,175,55,0.15)",
          borderRadius: "2rem",
          padding: "0.25rem",
          marginBottom: "2rem",
          gap: "0.25rem",
        }}
      >
        {(Object.keys(TAB_LABEL) as Tab[]).map((t) => {
          const active = tab === t;
          const count = buckets[t].length;
          return (
            <button
              key={t}
              onClick={() => { setTab(t); setUserPickedTab(true); }}
              style={{
                background: active ? "var(--gold)" : "transparent",
                color: active ? "var(--royal-blue)" : "var(--text-light)",
                border: "none",
                padding: "0.55rem 1.2rem",
                borderRadius: "2rem",
                fontFamily: "var(--font-heading)",
                fontWeight: 800,
                fontSize: "0.75rem",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                cursor: "pointer",
                transition: reduced ? "none" : "all 0.2s ease",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem",
              }}
            >
              {TAB_LABEL[t]}
              <span
                style={{
                  fontSize: "0.62rem",
                  background: active
                    ? "rgba(10,31,68,0.2)"
                    : "rgba(255,255,255,0.08)",
                  color: active ? "var(--royal-blue)" : "var(--text-muted)",
                  padding: "0.1rem 0.4rem",
                  borderRadius: "1rem",
                  fontWeight: 700,
                }}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Split view */}
      <div
        className="match-center-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(300px, 380px) 1fr",
          gap: "1.75rem",
          alignItems: "start",
        }}
      >
        {/* LEFT — match list */}
        <aside
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
            maxHeight: "calc(100vh - 200px)",
            overflowY: "auto",
            paddingRight: "0.25rem",
          }}
        >
          {currentList.length === 0 ? (
            <EmptyState
              title={loading ? "Loading matches…" : `No ${TAB_LABEL[tab].toLowerCase()} matches`}
              subtitle={
                loading
                  ? "Fetching the latest fixtures from the club database."
                  : "Check the other tabs for upcoming and recent fixtures."
              }
            />
          ) : (
            currentList.map((m) => (
              <MatchListItem
                key={m.id}
                match={m}
                active={m.id === selectedId}
                onSelect={setSelectedId}
              />
            ))
          )}
        </aside>

        {/* RIGHT — pitch + header */}
        <section
          style={{
            background: "rgba(10, 31, 68, 0.35)",
            border: "1px solid rgba(212, 175, 55, 0.18)",
            borderRadius: "0.9rem",
            overflow: "hidden",
            minHeight: "500px",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {selectedMatch ? (
            <>
              <MatchHeader match={selectedMatch} />

              {/* Wrapper allows the pitch to take all remaining space */}
              <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "1.5rem", position: "relative" }}>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedMatch.id}
                    initial={{ opacity: 0, y: reduced ? 0 : 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: reduced ? 0 : -12 }}
                    transition={{ duration: reduced ? 0 : 0.35, ease: "easeOut" }}
                    style={{ width: "100%", height: "100%", display: "flex", justifyContent: "center" }}
                  >
                    <FormationPitch
                      match={selectedMatch}
                      homeLineup={homeLineup ?? undefined}
                      awayLineup={awayLineup ?? undefined}
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
            </>
          ) : (
            <div
              style={{
                padding: "3rem 2rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flex: 1,
              }}
            >
              <EmptyState
                title={loading ? "Loading…" : "Select a match"}
                subtitle={
                  loading
                    ? "Fetching the latest match data."
                    : "Choose a fixture on the left to view the tactical lineup."
                }
              />
            </div>
          )}
        </section>
      </div>

      {/* Responsive collapse */}
      <style>{`
        @media (max-width: 899px) {
          .match-center-grid {
            grid-template-columns: 1fr !important;
          }
          .match-center-grid aside {
            max-height: none !important;
            flex-direction: row !important;
            overflow-x: auto !important;
            overflow-y: visible !important;
            padding-bottom: 0.5rem;
          }
          .match-center-grid aside > * {
            flex-shrink: 0;
            min-width: 260px;
          }
        }
      `}</style>
    </div>
  );
};