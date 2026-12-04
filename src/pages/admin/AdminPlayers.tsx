import React, { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../../lib/supabase";
import type { Player, Position } from "../../lib/data/types";
import {
  AdminTextField,
  AdminSelectField,
  AdminTextArea,
  AdminButton,
} from "./components/AdminField";

type Draft = {
  id: string | null;
  name: string;
  number: string;
  position: Position;
  nationality: string;
  age: string;
  height: string;
  bio: string;
  image_url: string;
  apps: string;
  goals: string;
  assists: string;
  cleanSheets: string;
};

const emptyDraft = (): Draft => ({
  id: null,
  name: "",
  number: "",
  position: "FWD",
  nationality: "",
  age: "",
  height: "",
  bio: "",
  image_url: "",
  apps: "",
  goals: "",
  assists: "",
  cleanSheets: "",
});

const playerToDraft = (p: Player): Draft => ({
  id: p.id,
  name: p.name,
  number: String(p.number),
  position: p.position,
  nationality: p.nationality,
  age: String(p.age),
  height: p.height,
  bio: p.bio,
  image_url: p.image,
  apps: String(p.stats.appearances),
  goals: String(p.stats.goals),
  assists: String(p.stats.assists),
  cleanSheets: p.stats.cleanSheets == null ? "" : String(p.stats.cleanSheets),
});

const PUBLIC_MARKER = "/storage/v1/object/public/players/";

export const AdminPlayers: React.FC = () => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState<Draft>(emptyDraft());
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Upload state — kept separate from the draft so it survives re-renders
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("players")
      .select("*")
      .order("number", { ascending: true });
    if (error) {
      setMessage({ type: "err", text: error.message });
    } else {
      // Map image_url → Player.image (matches how getPlayers() works)
      const rows = (data ?? []) as Array<Omit<Player, "image"> & { image_url: string | null }>;
      setPlayers(
        rows.map((r) => ({
          id: r.id,
          name: r.name,
          number: r.number,
          position: r.position,
          nationality: r.nationality,
          age: r.age,
          height: r.height,
          image: r.image_url ?? "/images/players/_placeholder.jpg",
          bio: r.bio,
          stats: r.stats,
        }))
      );
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const resetUploadState = () => {
    setSelectedFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleNew = () => { setDraft(emptyDraft()); resetUploadState(); setMessage(null); };
  const handleEdit = (p: Player) => { setDraft(playerToDraft(p)); resetUploadState(); setMessage(null); };
  const handleCancel = () => { setDraft(emptyDraft()); resetUploadState(); setMessage(null); };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;

    // Validate on the client side before upload
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMessage({ type: "err", text: "Only JPG, PNG, or WebP files are allowed." });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setMessage({ type: "err", text: "File is larger than 2 MB. Compress the image and try again." });
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setMessage(null);
  };

  const uploadPhoto = async (playerId: string): Promise<string | null> => {
    if (!selectedFile) return null;
    const ext = selectedFile.name.split(".").pop()?.toLowerCase() ?? "jpg";
    const path = `${playerId}.${ext}`;

    const { error } = await supabase.storage
      .from("players")
      .upload(path, selectedFile, { upsert: true, contentType: selectedFile.type });

    if (error) {
      setMessage({ type: "err", text: `Upload failed: ${error.message}` });
      return null;
    }

    const { data } = supabase.storage.from("players").getPublicUrl(path);
    const url = new URL(data.publicUrl);
    url.searchParams.set("v", Date.now().toString());
    return url.toString();
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);

    // Basic validation
    if (!draft.name.trim()) {
      setSaving(false);
      setMessage({ type: "err", text: "Player name is required." });
      return;
    }
    if (!draft.number || !Number.isInteger(Number(draft.number)) || Number(draft.number) < 1) {
      setSaving(false);
      setMessage({ type: "err", text: "Number must be a positive integer." });
      return;
    }

    // Determine id: existing or generate next p<N>
    let playerId = draft.id;
    if (!playerId) {
      const maxN = players.reduce((max, p) => {
        const n = parseInt(p.id.replace(/^p/, ""), 10);
        return Number.isFinite(n) && n > max ? n : max;
      }, 0);
      playerId = `p${maxN + 1}`;
    }

    // Upload photo if a new file was selected
    let finalImageUrl = draft.image_url;
    if (selectedFile) {
      const uploadedUrl = await uploadPhoto(playerId);
      if (uploadedUrl) finalImageUrl = uploadedUrl;
      else { setSaving(false); return; } // error already set by uploadPhoto
    }

    const stats: Record<string, number> = {
      appearances: Number(draft.apps) || 0,
      goals: Number(draft.goals) || 0,
      assists: Number(draft.assists) || 0,
    };
    if (draft.cleanSheets !== "") stats.cleanSheets = Number(draft.cleanSheets);

    const payload = {
      name: draft.name.trim(),
      number: Number(draft.number),
      position: draft.position,
      nationality: draft.nationality.trim(),
      age: Number(draft.age) || 0,
      height: draft.height.trim(),
      bio: draft.bio.trim(),
      image_url: finalImageUrl || null,
      stats,
    };

    if (draft.id) {
      const { error } = await supabase.from("players").update(payload).eq("id", draft.id);
      if (error) { setSaving(false); setMessage({ type: "err", text: error.message }); return; }
      setMessage({ type: "ok", text: `Updated ${draft.id}` });
    } else {
      const { error } = await supabase.from("players").insert({ id: playerId, ...payload });
      if (error) { setSaving(false); setMessage({ type: "err", text: error.message }); return; }
      setMessage({ type: "ok", text: `Created ${playerId}` });
    }

    setSaving(false);
    setDraft(emptyDraft());
    resetUploadState();
    await load();
  };

  const handleDelete = async (p: Player) => {
    if (!window.confirm(`Delete ${p.name} (${p.id})? This cannot be undone.`)) return;

    // Best-effort: delete the storage file too, if it lives in our bucket
    if (p.image.includes(PUBLIC_MARKER)) {
      const filename = p.image.split(PUBLIC_MARKER).pop();
      if (filename) {
        await supabase.storage.from("players").remove([filename]);
      }
    }

    const { error } = await supabase.from("players").delete().eq("id", p.id);
    if (error) { setMessage({ type: "err", text: error.message }); return; }
    setMessage({ type: "ok", text: `Deleted ${p.id}` });
    await load();
  };

  const previewSrc = previewUrl ?? draft.image_url;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.1fr) minmax(0, 1fr)", gap: "2rem", alignItems: "start" }}>
      {/* LEFT — list */}
      <section>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <h2 style={{ fontFamily: "var(--font-heading)", textTransform: "uppercase", fontSize: "1.2rem", letterSpacing: "0.05em" }}>
            Squad ({players.length})
          </h2>
          <AdminButton onClick={handleNew}>+ New</AdminButton>
        </header>

        {loading ? (
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Loading…</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {players.map((p) => (
              <div
                key={p.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "48px 1fr auto auto",
                  alignItems: "center",
                  gap: "0.75rem",
                  padding: "0.65rem 1rem",
                  borderRadius: "0.5rem",
                  border: draft.id === p.id ? "1px solid var(--gold)" : "1px solid rgba(255,255,255,0.1)",
                  background: draft.id === p.id ? "rgba(212,175,55,0.08)" : "rgba(255,255,255,0.02)",
                }}
              >
                <img
                  src={p.image}
                  alt=""
                  style={{ width: "48px", height: "48px", borderRadius: "50%", objectFit: "cover", border: "1px solid rgba(212,175,55,0.3)" }}
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (!img.src.endsWith("/_placeholder.jpg")) img.src = "/images/players/_placeholder.jpg";
                  }}
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: "0.9rem", fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    #{p.number} · {p.name}
                  </div>
                  <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                    {p.position} · {p.nationality} · {p.age}y
                  </div>
                </div>
                <AdminButton variant="secondary" onClick={() => handleEdit(p)}>Edit</AdminButton>
                <AdminButton variant="danger" onClick={() => handleDelete(p)}>Del</AdminButton>
              </div>
            ))}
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
          maxHeight: "calc(100vh - 120px)",
          overflowY: "auto",
        }}
      >
        <h2 style={{ fontFamily: "var(--font-heading)", textTransform: "uppercase", fontSize: "1.2rem", letterSpacing: "0.05em" }}>
          {draft.id ? `Edit ${draft.id}` : "New Player"}
        </h2>

        {/* PHOTO */}
        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
          <img
            src={previewSrc || "/images/players/_placeholder.jpg"}
            alt=""
            style={{ width: "96px", height: "128px", objectFit: "cover", borderRadius: "0.5rem", border: "1px solid rgba(212,175,55,0.3)", background: "rgba(0,0,0,0.3)" }}
            onError={(e) => {
              const img = e.currentTarget;
              if (!img.src.endsWith("/_placeholder.jpg")) img.src = "/images/players/_placeholder.jpg";
            }}
          />
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", flex: 1 }}>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              style={{ display: "none" }}
            />
            <AdminButton variant="secondary" onClick={() => fileInputRef.current?.click()}>
              {selectedFile ? "Choose different file" : "Upload photo from device"}
            </AdminButton>
            {selectedFile && (
              <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", margin: 0, wordBreak: "break-all" }}>
                Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(0)} KB)
              </p>
            )}
            <p style={{ fontSize: "0.7rem", color: "var(--text-muted)", margin: 0 }}>
              JPG, PNG, or WebP · max 2 MB
            </p>
          </div>
        </div>

        <AdminTextField label="Name" value={draft.name} onChange={(v) => set("name", v)} required />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
          <AdminTextField label="Number" value={draft.number} onChange={(v) => set("number", v)} type="number" required />
          <AdminSelectField
            label="Position"
            value={draft.position}
            onChange={(v) => set("position", v as Position)}
            options={[
              { value: "GK", label: "Goalkeeper" },
              { value: "DEF", label: "Defender" },
              { value: "MID", label: "Midfielder" },
              { value: "FWD", label: "Forward" },
            ]}
          />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
          <AdminTextField label="Nationality" value={draft.nationality} onChange={(v) => set("nationality", v)} />
          <AdminTextField label="Age" value={draft.age} onChange={(v) => set("age", v)} type="number" />
        </div>
        <AdminTextField label="Height" value={draft.height} onChange={(v) => set("height", v)} placeholder="1.82m" />
        <AdminTextArea label="Bio" value={draft.bio} onChange={(v) => set("bio", v)} rows={3} />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem" }}>
          <AdminTextField label="Apps" value={draft.apps} onChange={(v) => set("apps", v)} type="number" />
          <AdminTextField label="Goals" value={draft.goals} onChange={(v) => set("goals", v)} type="number" />
          <AdminTextField label="Assists" value={draft.assists} onChange={(v) => set("assists", v)} type="number" />
        </div>
        <AdminTextField label="Clean Sheets (GK/DEF)" value={draft.cleanSheets} onChange={(v) => set("cleanSheets", v)} type="number" placeholder="optional" />

        {message && (
          <p style={{ fontSize: "0.82rem", margin: 0, color: message.type === "ok" ? "#8FD9A8" : "#FF6B6B" }}>
            {message.text}
          </p>
        )}

        <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.5rem" }}>
          <AdminButton onClick={handleSave} disabled={saving} fullWidth>
            {saving ? "Saving…" : draft.id ? "Save Changes" : "Create Player"}
          </AdminButton>
          {draft.id && <AdminButton variant="secondary" onClick={handleCancel}>Cancel</AdminButton>}
        </div>
      </section>
    </div>
  );
};