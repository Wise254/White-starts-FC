import React, { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabase";
import type { Match, Player } from "../../lib/data/types";
import {
  computeFormation,
  isValidFormation,
} from "../../lib/football/formations";
import { AdminTextField, AdminButton } from "./components/AdminField";

type Team = "home" | "away";

type LineupRow = {
  id: string;
  match_id: string;
  team: Team;
  formation: string;
  players: { id: string; name: string; number: number; x: number; y: number }[];
};

// Sub-label → which squad position can fill this slot
const positionForLabel = (label: string): ("GK" | "DEF" | "MID" | "FWD")[] => {
  if (label === "GK") return ["GK"];
  if (/^(LB|CB|RB|LWB|RWB)$/.test(label)) return ["DEF"];
  if (/^(LM|CM|RM|CDM|CAM|LAM|RAM)$/.test(label)) return ["MID"];
  if (/^(LW|ST|RW|CF)$/.test(label)) return ["FWD"];
  return ["GK", "DEF", "MID", "FWD"];
};

// The string that identifies Our Club in the data (homeTeam / awayTeam fields)
const OUR_CLUB_NAME = "Our Club";

interface SideEditorProps {
  match: Match;
  side: Team;                 // which side of the match row this editor edits
  label: string;              // e.g. "Our Club" or "City United" (opponent)
  formation: string;
  assignments: string[];
  onFormationChange: (f: string) => void;
  onAssignmentsChange: (a: string[]) => void;
  players: Player[];
  savedLineup: LineupRow | undefined;
  onSave: () => void;
  onClear: () => void;
  saving: boolean;
  message: { type: "ok" | "err"; text: string } | null;
}

const SideEditor: React.FC<SideEditorProps> = ({
  match, side, label, formation, assignments,
  onFormationChange, onAssignmentsChange, players, savedLineup,
  onSave, onClear, saving, message,
}) => {
  const validFormation = isValidFormation(formation);
  const slots = useMemo(
    () => (validFormation ? computeFormation(formation, side) : []),
    [formation, side, validFormation]
  );
  const labels = slots.map((s) => s.label);

  const setSlot = (index: number, playerId: string) => {
    const next = [...assignments];
    const dup = next.findIndex((id, i) => id === playerId && i !== index);
    if (dup !== -1) next[dup] = "";
    next[index] = playerId;
    onAssignmentsChange(next);
  };

  const optionsForSlot = (slotIndex: number) => {
    const label = labels[slotIndex] ?? "CM";
    const allowed = positionForLabel(label);
    const takenIds = assignments.filter((id, i) => i !== slotIndex && id);
    return players.filter((p) => allowed.includes(p.position) && !takenIds.includes(p.id));
  };

  // Mini pitch — PORTRAIT in the admin editor (GK at bottom, strikers at top).
  // We swap x ↔ y so that the horizontal coordinate x becomes vertical, and
  // y becomes horizontal. Only this visualization rotates; the public pitch
  // uses the original landscape coordinates directly.
  const preview = slots.map((s, i) => {
    const pid = assignments[i];
    const p = pid ? players.find((x) => x.id === pid) : null;
    return {
        leftPct: s.x,        // ← direct, no inversion
        topPct: s.y,      // x in pitch space → 100 - top% (so left=low x)
      number: p?.number ?? "",
      label: s.label,
      filled: !!p,
    };
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "0.85rem",
        padding: "1.25rem",
        background: "rgba(10, 31, 68, 0.4)",
        border: "1px solid rgba(212, 175, 55, 0.2)",
        borderRadius: "0.75rem",
      }}
    >
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
        <div>
          <p style={{ fontFamily: "var(--font-heading)", textTransform: "uppercase", letterSpacing: "0.15em", color: "var(--gold)", fontSize: "0.7rem", margin: 0 }}>
            {side === "home" ? "Home" : "Away"}
          </p>
          <h3 style={{ fontFamily: "var(--font-heading)", textTransform: "uppercase", fontSize: "1.1rem", margin: 0, letterSpacing: "0.02em" }}>
            {label}
          </h3>
        </div>
        {savedLineup && (
          <span style={{ fontSize: "0.68rem", color: "var(--gold)", background: "rgba(212,175,55,0.15)", padding: "0.25rem 0.55rem", borderRadius: "0.35rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>
            Saved
          </span>
        )}
      </header>

      <AdminTextField
        label="Formation"
        value={formation}
        onChange={(v) => {
          onFormationChange(v);
          // Reset assignments if slot count changes — otherwise stale picks stay in the wrong labels
          const newSlots = isValidFormation(v) ? computeFormation(v, side) : [];
          if (newSlots.length !== assignments.length) {
            onAssignmentsChange(Array(newSlots.length || 11).fill(""));
          }
        }}
        placeholder="4-3-3, 4-2-3-1, 3-5-2..."
      />
      <p style={{ fontSize: "0.72rem", margin: 0, color: validFormation ? "#8FD9A8" : "#FF6B6B" }}>
        {validFormation
          ? `✓ ${formation} shapes ${slots.length} slots`
          : "✗ Numbers must sum to 10 (e.g. 4-3-3, 4-2-3-1, 3-5-2)"}
      </p>

      {/* Portrait mini pitch */}
      {validFormation && (
        <div
          style={{
            position: "relative",
            width: "100%",
            maxWidth: "220px",
            margin: "0 auto",
            aspectRatio: "68 / 105",   // ← PORTRAIT
            background: "repeating-linear-gradient(0deg, #1e5132 0 12.5%, #1a472a 12.5% 25%)",
            borderRadius: "0.5rem",
            border: "1px solid rgba(255,255,255,0.18)",
            overflow: "hidden",
          }}
        >
          {/* Halfway line (horizontal in portrait) */}
          <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: "1px", background: "rgba(255,255,255,0.3)" }} />
          {/* Center circle */}
          <div style={{ position: "absolute", top: "50%", left: "50%", width: "18%", aspectRatio: "1", borderRadius: "50%", border: "1px solid rgba(255,255,255,0.3)", transform: "translate(-50%, -50%)", boxSizing: "border-box" }} />
          {preview.map((p, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${p.leftPct}%`,
                top: `${p.topPct}%`,
                transform: "translate(-50%, -50%)",
                width: "22px",
                height: "22px",
                borderRadius: "50%",
                background: p.filled ? (side === "home" ? "var(--royal-blue)" : "#2C3E5C") : "transparent",
                border: `1.5px solid ${p.filled ? (side === "home" ? "var(--gold)" : "#8FA3C4") : "rgba(255,255,255,0.4)"}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.5rem",
                fontWeight: 800,
                color: "white",
                boxShadow: p.filled ? "0 2px 6px rgba(0,0,0,0.4)" : "none",
              }}
              title={p.label}
            >
              {p.number}
            </div>
          ))}
        </div>
      )}

      {/* Slot dropdowns */}
      {validFormation && (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", maxHeight: "420px", overflowY: "auto", paddingRight: "0.25rem" }}>
          {slots.map((slot, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "52px 1fr", gap: "0.5rem", alignItems: "center" }}>
              <span style={{ fontFamily: "var(--font-heading)", fontWeight: 800, fontSize: "0.72rem", color: "var(--gold)", textAlign: "center", background: "rgba(212,175,55,0.12)", padding: "0.3rem 0", borderRadius: "0.35rem" }}>
                {slot.label}
              </span>
              <select
                value={assignments[i] ?? ""}
                onChange={(e) => setSlot(i, e.target.value)}
                style={{ padding: "0.45rem 0.7rem", borderRadius: "0.4rem", border: "1px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.05)", color: "var(--text-light)", fontSize: "0.85rem", cursor: "pointer" }}
              >
                <option value="" style={{ background: "var(--royal-blue)" }}>— Select player —</option>
                {optionsForSlot(i).map((p) => (
                  <option key={p.id} value={p.id} style={{ background: "var(--royal-blue)" }}>
                    #{p.number} {p.name} ({p.position})
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )}

      {message && (
        <p style={{ fontSize: "0.78rem", margin: 0, color: message.type === "ok" ? "#8FD9A8" : "#FF6B6B" }}>
          {message.text}
        </p>
      )}

      <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.25rem" }}>
        <AdminButton onClick={onSave} disabled={saving || !validFormation} fullWidth>
          {saving ? "Saving…" : savedLineup ? "Update Lineup" : "Save Lineup"}
        </AdminButton>
        {savedLineup && (
          <AdminButton variant="danger" onClick={onClear}>Clear</AdminButton>
        )}
      </div>
    </div>
  );
};

// ============================================================
// Main page
// ============================================================

export const AdminLineups: React.FC = () => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [lineups, setLineups] = useState<LineupRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedMatchId, setSelectedMatchId] = useState<string>("");

  // Per-side state
  const [homeFormation, setHomeFormation] = useState<string>("4-3-3");
  const [homeAssignments, setHomeAssignments] = useState<string[]>(Array(11).fill(""));
  const [awayFormation, setAwayFormation] = useState<string>("4-3-3");
  const [awayAssignments, setAwayAssignments] = useState<string[]>(Array(11).fill(""));

  const [savingSide, setSavingSide] = useState<"home" | "away" | null>(null);
  const [homeMessage, setHomeMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [awayMessage, setAwayMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const [m, p, l] = await Promise.all([
      supabase.from("matches").select("*").order("date", { ascending: false }),
      supabase.from("players").select("*").order("number", { ascending: true }),
      supabase.from("lineups").select("*"),
    ]);
    if (!m.error) setMatches((m.data ?? []) as Match[]);
    if (!p.error) {
      const rows = (p.data ?? []) as Array<Omit<Player, "image"> & { image_url: string | null }>;
      setPlayers(rows.map((r) => ({
        id: r.id, name: r.name, number: r.number, position: r.position,
        nationality: r.nationality, age: r.age, height: r.height,
        image: r.image_url ?? "/images/players/_placeholder.jpg",
        bio: r.bio, stats: r.stats,
      })));
    }
    if (!l.error) setLineups((l.data ?? []) as LineupRow[]);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!selectedMatchId && matches.length > 0) setSelectedMatchId(matches[0].id);
  }, [matches, selectedMatchId]);

  // When match changes, hydrate both sides from any saved lineups
  useEffect(() => {
    if (!selectedMatchId) return;
    const homeSaved = lineups.find((l) => l.match_id === selectedMatchId && l.team === "home");
    const awaySaved = lineups.find((l) => l.match_id === selectedMatchId && l.team === "away");

    setHomeFormation(homeSaved?.formation ?? "4-3-3");
    setHomeAssignments(homeSaved ? homeSaved.players.map((p) => p.id) : Array(11).fill(""));
    setAwayFormation(awaySaved?.formation ?? "4-3-3");
    setAwayAssignments(awaySaved ? awaySaved.players.map((p) => p.id) : Array(11).fill(""));
    setHomeMessage(null);
    setAwayMessage(null);
  }, [selectedMatchId, lineups]);

  const selectedMatch = useMemo(
    () => matches.find((m) => m.id === selectedMatchId) ?? null,
    [matches, selectedMatchId]
  );

  // Detect which side Our Club is on, so we can label the two editors clearly
  const ourClubSide: Team | null = useMemo(() => {
    if (!selectedMatch) return null;
    if (selectedMatch.homeTeam === OUR_CLUB_NAME) return "home";
    if (selectedMatch.awayTeam === OUR_CLUB_NAME) return "away";
    return null; // neither side is Our Club (custom friendly, etc.)
  }, [selectedMatch]);

  const saveSide = async (
    side: Team,
    formation: string,
    assignments: string[],
    setMessage: (m: { type: "ok" | "err"; text: string } | null) => void
  ) => {
    if (!selectedMatchId) return;
    if (!isValidFormation(formation)) {
      setMessage({ type: "err", text: "Formation is invalid." });
      return;
    }
    const missing = assignments.findIndex((id) => !id);
    if (missing !== -1) {
      const slots = computeFormation(formation, side);
      setMessage({ type: "err", text: `Slot "${slots[missing]?.label ?? missing + 1}" is empty.` });
      return;
    }

    setSavingSide(side);
    setMessage(null);

    const slots = computeFormation(formation, side);
    const lineupPlayers = assignments.map((playerId, i) => {
      const player = players.find((p) => p.id === playerId)!;
      return { id: player.id, name: player.name, number: player.number, x: slots[i].x, y: slots[i].y };
    });

    const existing = lineups.find((l) => l.match_id === selectedMatchId && l.team === side);

    if (existing) {
      const { error } = await supabase
        .from("lineups")
        .update({ formation, players: lineupPlayers })
        .eq("id", existing.id);
      if (error) { setSavingSide(null); setMessage({ type: "err", text: error.message }); return; }
    } else {
      const { error } = await supabase
        .from("lineups")
        .insert({ match_id: selectedMatchId, team: side, formation, players: lineupPlayers });
      if (error) { setSavingSide(null); setMessage({ type: "err", text: error.message }); return; }
    }

    setSavingSide(null);
    setMessage({ type: "ok", text: "Saved." });
    await load();
  };

  const clearSide = async (side: Team, setMessage: (m: { type: "ok" | "err"; text: string } | null) => void) => {
    if (!selectedMatchId) return;
    const existing = lineups.find((l) => l.match_id === selectedMatchId && l.team === side);
    if (!existing) return;
    if (!window.confirm(`Clear the ${side} lineup? The public page will revert to the demo for that side.`)) return;
    const { error } = await supabase.from("lineups").delete().eq("id", existing.id);
    if (error) { setMessage({ type: "err", text: error.message }); return; }
    setMessage({ type: "ok", text: "Cleared." });
    await load();
  };

  if (loading) return <p style={{ color: "var(--text-muted)" }}>Loading…</p>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      {/* Match selector */}
      <section style={{ display: "flex", flexDirection: "column", gap: "0.5rem", maxWidth: "640px" }}>
        <label style={{ display: "flex", flexDirection: "column", gap: "0.35rem", fontSize: "0.72rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.12em", fontWeight: 700 }}>
          Match
          <select
            value={selectedMatchId}
            onChange={(e) => setSelectedMatchId(e.target.value)}
            style={{ padding: "0.65rem 0.9rem", borderRadius: "0.5rem", border: "1px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.05)", color: "var(--text-light)", fontSize: "0.95rem", cursor: "pointer" }}
          >
            {matches.map((m) => (
              <option key={m.id} value={m.id} style={{ background: "var(--royal-blue)" }}>
                {m.homeTeam} vs {m.awayTeam} — {new Date(m.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
              </option>
            ))}
          </select>
        </label>
        {selectedMatch && (
          <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", margin: 0 }}>
            Filling both lineups for this match. Each side is saved independently.
            {ourClubSide === null && " (Note: \"Our Club\" not found in this match's team names.)"}
          </p>
        )}
      </section>

      {/* Two-column editor: Our Club side + opponent side */}
      {selectedMatch && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem", alignItems: "start" }}>
          <SideEditor
            match={selectedMatch}
            side="home"
            label={selectedMatch.homeTeam}
            formation={homeFormation}
            assignments={homeAssignments}
            onFormationChange={setHomeFormation}
            onAssignmentsChange={setHomeAssignments}
            players={players}
            savedLineup={lineups.find((l) => l.match_id === selectedMatchId && l.team === "home")}
            onSave={() => saveSide("home", homeFormation, homeAssignments, setHomeMessage)}
            onClear={() => clearSide("home", setHomeMessage)}
            saving={savingSide === "home"}
            message={homeMessage}
          />
          <SideEditor
            match={selectedMatch}
            side="away"
            label={selectedMatch.awayTeam}
            formation={awayFormation}
            assignments={awayAssignments}
            onFormationChange={setAwayFormation}
            onAssignmentsChange={setAwayAssignments}
            players={players}
            savedLineup={lineups.find((l) => l.match_id === selectedMatchId && l.team === "away")}
            onSave={() => saveSide("away", awayFormation, awayAssignments, setAwayMessage)}
            onClear={() => clearSide("away", setAwayMessage)}
            saving={savingSide === "away"}
            message={awayMessage}
          />
        </div>
      )}
    </div>
  );
};