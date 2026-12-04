import React, { useCallback, useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import {
  AdminTextField,
  AdminSelectField,
  AdminButton,
} from "./components/AdminField";

type Direction = "in" | "out";

type Transfer = {
  id: string;
  player_name: string;
  direction: Direction;
  from_club: string | null;
  to_club: string | null;
  date: string; // "YYYY-MM-DD"
};

type Draft = {
  id: string | null;
  player_name: string;
  direction: Direction;
  from_club: string;
  to_club: string;
  date: string;
};

const today = (): string => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const emptyDraft = (): Draft => ({
  id: null,
  player_name: "",
  direction: "in",
  from_club: "",
  to_club: "Our Club",
  date: today(),
});

const transferToDraft = (t: Transfer): Draft => ({
  id: t.id,
  player_name: t.player_name,
  direction: t.direction,
  from_club: t.from_club ?? "",
  to_club: t.to_club ?? "",
  date: t.date,
});

export const AdminTransfers: React.FC = () => {
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState<Draft>(emptyDraft());
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("transfers")
      .select("*")
      .order("date", { ascending: false });
    if (error) {
      setMessage({ type: "err", text: error.message });
    } else {
      setTransfers((data ?? []) as Transfer[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const handleDirectionChange = (dir: Direction) => {
    setDraft((d) => ({
      ...d,
      direction: dir,
      from_club: dir === "in" ? d.from_club : d.from_club || "Our Club",
      to_club: dir === "in" ? d.to_club || "Our Club" : d.to_club,
    }));
  };

  const handleNew = () => { setDraft(emptyDraft()); setMessage(null); };
  const handleEdit = (t: Transfer) => { setDraft(transferToDraft(t)); setMessage(null); };
  const handleCancel = () => { setDraft(emptyDraft()); setMessage(null); };

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);

    if (!draft.player_name.trim()) {
      setSaving(false);
      setMessage({ type: "err", text: "Player name is required." });
      return;
    }
    if (!draft.date) {
      setSaving(false);
      setMessage({ type: "err", text: "Date is required." });
      return;
    }

    const payload = {
      player_name: draft.player_name.trim(),
      direction: draft.direction,
      from_club: draft.from_club.trim() || null,
      to_club: draft.to_club.trim() || null,
      date: draft.date,
    };

    if (draft.id) {
      const { error } = await supabase.from("transfers").update(payload).eq("id", draft.id);
      if (error) { setSaving(false); setMessage({ type: "err", text: error.message }); return; }
      setMessage({ type: "ok", text: "Transfer updated." });
    } else {
      const { error } = await supabase.from("transfers").insert(payload);
      if (error) { setSaving(false); setMessage({ type: "err", text: error.message }); return; }
      setMessage({ type: "ok", text: "Transfer logged." });
    }

    setSaving(false);
    setDraft(emptyDraft());
    await load();
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Delete transfer for ${name}? This cannot be undone.`)) return;
    const { error } = await supabase.from("transfers").delete().eq("id", id);
    if (error) { setMessage({ type: "err", text: error.message }); return; }
    setMessage({ type: "ok", text: "Transfer deleted." });
    await load();
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.2fr) minmax(0, 1fr)", gap: "2rem", alignItems: "start" }}>
      {/* LEFT — list */}
      <section>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <h2 style={{ fontFamily: "var(--font-heading)", textTransform: "uppercase", fontSize: "1.2rem", letterSpacing: "0.05em" }}>
            Transfer Activity ({transfers.length})
          </h2>
          <AdminButton onClick={handleNew}>+ New</AdminButton>
        </header>

        {loading ? (
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Loading…</p>
        ) : transfers.length === 0 ? (
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
            No transfers logged yet. Click <strong>+ New</strong> to add the first one.
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {transfers.map((t) => {
              const isIn = t.direction === "in";
              return (
                <div
                  key={t.id}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "auto 1fr auto auto",
                    alignItems: "center",
                    gap: "0.75rem",
                    padding: "0.75rem 1rem",
                    borderRadius: "0.5rem",
                    border: draft.id === t.id ? "1px solid var(--gold)" : "1px solid rgba(255,255,255,0.1)",
                    background: draft.id === t.id ? "rgba(212,175,55,0.08)" : "rgba(255,255,255,0.02)",
                  }}
                >
                  <span
                    style={{
                      fontFamily: "var(--font-heading)",
                      fontWeight: 800,
                      fontSize: "0.7rem",
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      color: isIn ? "#8FD9A8" : "#FF8B5A",
                      padding: "0.2rem 0.5rem",
                      borderRadius: "0.25rem",
                      background: isIn ? "rgba(143,217,168,0.12)" : "rgba(255,139,90,0.12)",
                    }}
                  >
                    {isIn ? "In" : "Out"}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: "0.92rem", fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {t.player_name}
                    </div>
                    <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                      {t.from_club ?? "—"} → {t.to_club ?? "—"}
                      {" · "}
                      {new Date(t.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                    </div>
                  </div>
                  <AdminButton variant="secondary" onClick={() => handleEdit(t)}>Edit</AdminButton>
                  <AdminButton variant="danger" onClick={() => handleDelete(t.id, t.player_name)}>Del</AdminButton>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* RIGHT — form */}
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
          {draft.id ? "Edit Transfer" : "New Transfer"}
        </h2>

        <AdminSelectField
          label="Direction"
          value={draft.direction}
          onChange={(v) => handleDirectionChange(v as Direction)}
          options={[
            { value: "in", label: "Incoming (to Our Club)" },
            { value: "out", label: "Outgoing (from Our Club)" },
          ]}
        />

        <AdminTextField
          label="Player Name"
          value={draft.player_name}
          onChange={(v) => set("player_name", v)}
          required
          placeholder="e.g. Leo Davies"
        />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
          <AdminTextField label="From Club" value={draft.from_club} onChange={(v) => set("from_club", v)} placeholder="—" />
          <AdminTextField label="To Club" value={draft.to_club} onChange={(v) => set("to_club", v)} placeholder="—" />
        </div>

        <AdminTextField
          label="Date"
          value={draft.date}
          onChange={(v) => set("date", v)}
          type="date"
        />

        {message && (
          <p style={{ fontSize: "0.82rem", margin: 0, color: message.type === "ok" ? "#8FD9A8" : "#FF6B6B" }}>
            {message.text}
          </p>
        )}

        <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.5rem" }}>
          <AdminButton onClick={handleSave} disabled={saving} fullWidth>
            {saving ? "Saving…" : draft.id ? "Save Changes" : "Log Transfer"}
          </AdminButton>
          {draft.id && <AdminButton variant="secondary" onClick={handleCancel}>Cancel</AdminButton>}
        </div>
      </section>
    </div>
  );
};