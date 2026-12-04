import React, { useCallback, useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import type { Match, MatchStatus } from "../../lib/data/types";
import {
  AdminTextField,
  AdminSelectField,
  AdminButton,
} from "./components/AdminField";

type Draft = {
  id: string | null;
  status: MatchStatus;
  competition: string;
  date: string;          // ← now holds "YYYY-MM-DDTHH:mm" (local-input value)
  venue: string;
  home_team: string;
  away_team: string;
  home_score: string;
  away_score: string;
  scorers: string;
};

const pad = (n: number) => String(n).padStart(2, "0");

const toLocalInput = (d: Date): string =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

const isoToLocalInput = (iso: string): string => toLocalInput(new Date(iso));

const localInputToIso = (v: string): string => new Date(v).toISOString();

const emptyDraft = (): Draft => ({
  id: null,
  status: "upcoming",
  competition: "League",
  date: toLocalInput(new Date(Date.now() + 7 * 86400000)),
  venue: "Home",
  home_team: "Our Club",
  away_team: "",
  home_score: "",
  away_score: "",
  scorers: "",
});

const matchToDraft = (m: Match): Draft => ({
  id: m.id,
  status: m.status,
  competition: m.competition,
  date: isoToLocalInput(m.date),        // ← ISO → local-input once, on hydrate
  venue: m.venue,
  home_team: m.homeTeam,
  away_team: m.awayTeam,
  home_score: m.homeScore == null ? "" : String(m.homeScore),
  away_score: m.awayScore == null ? "" : String(m.awayScore),
  scorers: (m.scorers ?? []).join(", "),
});

export const AdminMatches: React.FC = () => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [teams, setTeams] = useState<string[]>([]);
  const [venues, setVenues] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState<Draft>(emptyDraft());
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const [m, t, v] = await Promise.all([
      supabase.from("matches").select("*").order("date", { ascending: true }),
      supabase.from("teams").select("name").order("name", { ascending: true }),
      supabase.from("venues").select("name").order("name", { ascending: true }),
    ]);
    if (m.error) setMessage({ type: "err", text: m.error.message });
    else setMatches((m.data ?? []) as Match[]);
    if (t.error) setMessage({ type: "err", text: t.error.message });
    else setTeams(((t.data ?? []) as Array<{ name: string }>).map((row) => row.name));
    if (v.error) setMessage({ type: "err", text: v.error.message });
    else setVenues(((v.data ?? []) as Array<{ name: string }>).map((row) => row.name));
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  // Fallback lists if the lookup tables are empty
  const venueOptions = venues.length > 0
    ? venues.map((name) => ({ value: name, label: name }))
    : [
        { value: "Home", label: "Home" },
        { value: "Away", label: "Away" },
        { value: "Neutral", label: "Neutral" },
      ];

  const teamOptions = teams.length > 0
    ? teams.map((name) => ({ value: name, label: name }))
    : [
        { value: "Our Club", label: "Our Club" },
        { value: "Opponent", label: "Opponent" },
      ];

  const freshDraft = (): Draft => ({
    ...emptyDraft(),
    away_team:
      (teams.find((name) => name !== "Our Club") ?? "Opponent"),
  });

  const handleNew = () => { setDraft(freshDraft()); setMessage(null); };
  const handleEdit = (m: Match) => { setDraft(matchToDraft(m)); setMessage(null); };
  const handleCancel = () => { setDraft(freshDraft()); setMessage(null); };

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);

    // Parse from the local-input string directly to ISO at save time
    const parsedDate = new Date(draft.date);
    if (Number.isNaN(parsedDate.getTime())) {
      setSaving(false);
      setMessage({ type: "err", text: "Date & time is invalid. Pick a valid date." });
      return;
    }

    const payload = {
      status: draft.status,
      competition: draft.competition.trim(),
      date: parsedDate.toISOString(),
      venue: draft.venue.trim(),
      home_team: draft.home_team.trim(),
      away_team: draft.away_team.trim(),
      home_score: draft.home_score === "" ? null : Number(draft.home_score),
      away_score: draft.away_score === "" ? null : Number(draft.away_score),
      scorers: draft.scorers
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };

    if (!payload.home_team || !payload.away_team) {
      setSaving(false);
      setMessage({ type: "err", text: "Home team and away team are required." });
      return;
    }
    if (payload.home_team === payload.away_team) {
      setSaving(false);
      setMessage({ type: "err", text: "Home and away teams must be different." });
      return;
    }

    if (draft.id) {
      const { error } = await supabase.from("matches").update(payload).eq("id", draft.id);
      if (error) { setSaving(false); setMessage({ type: "err", text: error.message }); return; }
      setMessage({ type: "ok", text: `Updated ${draft.id}` });
    } else {
      const maxN = matches.reduce((max, m) => {
        const n = parseInt(m.id.replace(/^m/, ""), 10);
        return Number.isFinite(n) && n > max ? n : max;
      }, 0);
      const newId = `m${maxN + 1}`;
      const { error } = await supabase.from("matches").insert({ id: newId, ...payload });
      if (error) { setSaving(false); setMessage({ type: "err", text: error.message }); return; }
      setMessage({ type: "ok", text: `Created ${newId}` });
    }

    setSaving(false);
    setDraft(freshDraft());
    await load();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm(`Delete match ${id}? This cannot be undone.`)) return;
    const { error } = await supabase.from("matches").delete().eq("id", id);
    if (error) { setMessage({ type: "err", text: error.message }); return; }
    setMessage({ type: "ok", text: `Deleted ${id}` });
    await load();
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.1fr) minmax(0, 1fr)", gap: "2rem", alignItems: "start" }}>
      <section>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <h2 style={{ fontFamily: "var(--font-heading)", textTransform: "uppercase", fontSize: "1.2rem", letterSpacing: "0.05em" }}>
            All Matches ({matches.length})
          </h2>
          <AdminButton onClick={handleNew}>+ New</AdminButton>
        </header>

        {loading ? (
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Loading…</p>
        ) : matches.length === 0 ? (
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>No matches yet.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {matches.map((m) => (
              <div
                key={m.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "auto 1fr auto auto",
                  alignItems: "center",
                  gap: "0.75rem",
                  padding: "0.75rem 1rem",
                  borderRadius: "0.5rem",
                  border: draft.id === m.id ? "1px solid var(--gold)" : "1px solid rgba(255,255,255,0.1)",
                  background: draft.id === m.id ? "rgba(212,175,55,0.08)" : "rgba(255,255,255,0.02)",
                }}
              >
                <span style={{ fontFamily: "var(--font-heading)", fontWeight: 700, fontSize: "0.75rem", color: "var(--gold)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                  {m.status}
                </span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: "0.9rem", fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {m.homeTeam} {m.homeScore ?? ""}{m.homeScore != null ? "–" : "vs"} {m.awayScore ?? ""} {m.awayTeam}
                  </div>
                  <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                    {new Date(m.date).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })} · {m.venue}
                  </div>
                </div>
                <AdminButton variant="secondary" onClick={() => handleEdit(m)}>Edit</AdminButton>
                <AdminButton variant="danger" onClick={() => handleDelete(m.id)}>Del</AdminButton>
              </div>
            ))}
          </div>
        )}
      </section>

      <section
        style={{
          position: "sticky",
          top: "100px",
          background: "rgba(10, 31, 68, 0.4)",
          border: "1px solid rgba(212, 175, 55, 0.2)",
          borderRadius: "0.75rem",
          padding: "1.5rem",
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
        }}
      >
        <h2 style={{ fontFamily: "var(--font-heading)", textTransform: "uppercase", fontSize: "1.2rem", letterSpacing: "0.05em" }}>
          {draft.id ? `Edit ${draft.id}` : "New Match"}
        </h2>

        <AdminSelectField
          label="Status"
          value={draft.status}
          onChange={(v) => set("status", v as MatchStatus)}
          options={[
            { value: "upcoming", label: "Upcoming" },
            { value: "live", label: "Live" },
            { value: "ft", label: "Full Time" },
          ]}
        />

        <AdminTextField label="Competition" value={draft.competition} onChange={(v) => set("competition", v)} />

        <AdminTextField
          label="Date & Time"
          value={draft.date}
          onChange={(v) => set("date", v)}
          type="datetime-local"
        />

        <AdminSelectField
          label="Venue"
          value={draft.venue}
          onChange={(v) => set("venue", v)}
          options={venueOptions}
        />

        <AdminSelectField
          label="Home Team"
          value={draft.home_team}
          onChange={(v) => set("home_team", v)}
          options={teamOptions}
        />

        <AdminSelectField
          label="Away Team"
          value={draft.away_team}
          onChange={(v) => set("away_team", v)}
          options={teamOptions}
        />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
          <AdminTextField label="Home Score" value={draft.home_score} onChange={(v) => set("home_score", v)} type="number" placeholder="—" />
          <AdminTextField label="Away Score" value={draft.away_score} onChange={(v) => set("away_score", v)} type="number" placeholder="—" />
        </div>

        <AdminTextField
          label="Scorers (comma-separated)"
          value={draft.scorers}
          onChange={(v) => set("scorers", v)}
          placeholder="Sterling 12', Silva 78'"
        />

        {message && (
          <p style={{ fontSize: "0.82rem", margin: 0, color: message.type === "ok" ? "#8FD9A8" : "#FF6B6B" }}>
            {message.text}
          </p>
        )}

        <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.5rem" }}>
          <AdminButton onClick={handleSave} disabled={saving} fullWidth>
            {saving ? "Saving…" : draft.id ? "Save Changes" : "Create Match"}
          </AdminButton>
          {draft.id && <AdminButton variant="secondary" onClick={handleCancel}>Cancel</AdminButton>}
        </div>
      </section>
    </div>
  );
};