import React, { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../../lib/supabase";
import type { ManagementMember } from "../../lib/data";
import {
  AdminTextField,
  AdminTextArea,
  AdminButton,
} from "./components/AdminField";

type Draft = {
  id: string | null;
  name: string;
  role: string;
  department: string;
  department_order: string;
  display_order: string;
  nationality: string;
  age: string;
  joined_year: string;
  image_url: string;
  bio: string;
};

const emptyDraft = (): Draft => ({
  id: null,
  name: "",
  role: "",
  department: "",
  department_order: "100",
  display_order: "100",
  nationality: "",
  age: "",
  joined_year: "",
  image_url: "",
  bio: "",
});

const toDraft = (m: ManagementMember): Draft => ({
  id: m.id,
  name: m.name,
  role: m.role,
  department: m.department,
  department_order: String(m.department_order),
  display_order: String(m.display_order),
  nationality: m.nationality ?? "",
  age: m.age == null ? "" : String(m.age),
  joined_year: m.joined_year == null ? "" : String(m.joined_year),
  image_url: m.image,
  bio: m.bio,
});

const PUBLIC_MARKER = "/storage/v1/object/public/management/";

export const AdminManagement: React.FC = () => {
  const [members, setMembers] = useState<ManagementMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState<Draft>(emptyDraft());
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("management")
      .select("*")
      .order("department_order", { ascending: true })
      .order("display_order", { ascending: true });
    if (error) {
      setMessage({ type: "err", text: error.message });
    } else {
      const rows = (data ?? []) as Array<Omit<ManagementMember, "image"> & { image_url: string | null }>;
      setMembers(
        rows.map((r) => ({
          id: r.id,
          name: r.name,
          role: r.role,
          department: r.department,
          department_order: r.department_order,
          display_order: r.display_order,
          nationality: r.nationality,
          age: r.age,
          joined_year: r.joined_year,
          image: r.image_url ?? "/images/management/_placeholder.jpg",
          bio: r.bio,
        }))
      );
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const resetUpload = () => {
    setSelectedFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleNew = () => { setDraft(emptyDraft()); resetUpload(); setMessage(null); };
  const handleEdit = (m: ManagementMember) => { setDraft(toDraft(m)); resetUpload(); setMessage(null); };
  const handleCancel = () => { setDraft(emptyDraft()); resetUpload(); setMessage(null); };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;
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

  const uploadPhoto = async (memberId: string): Promise<string | null> => {
    if (!selectedFile) return null;
    const ext = selectedFile.name.split(".").pop()?.toLowerCase() ?? "jpg";
    const path = `${memberId}.${ext}`;
    await supabase.storage.from("management").remove([path]);
    const { error } = await supabase.storage
      .from("management")
      .upload(path, selectedFile, { upsert: false, contentType: selectedFile.type });
    if (error) {
      setMessage({ type: "err", text: `Upload failed: ${error.message}` });
      return null;
    }
    const { data } = supabase.storage.from("management").getPublicUrl(path);
    const url = new URL(data.publicUrl);
    url.searchParams.set("v", Date.now().toString());
    return url.toString();
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);

    if (!draft.name.trim() || !draft.role.trim() || !draft.department.trim()) {
      setSaving(false);
      setMessage({ type: "err", text: "Name, role, and department are required." });
      return;
    }

    let memberId = draft.id;
    if (!memberId) {
      const maxN = members.reduce((max, m) => {
        const n = parseInt(m.id.replace(/^mg/, ""), 10);
        return Number.isFinite(n) && n > max ? n : max;
      }, 0);
      memberId = `mg${maxN + 1}`;
    }

    let finalImageUrl = draft.image_url;
    if (selectedFile) {
      const uploaded = await uploadPhoto(memberId);
      if (uploaded) finalImageUrl = uploaded;
      else { setSaving(false); return; }
    }

    const payload = {
      name: draft.name.trim(),
      role: draft.role.trim(),
      department: draft.department.trim(),
      department_order: Number(draft.department_order) || 100,
      display_order: Number(draft.display_order) || 100,
      nationality: draft.nationality.trim() || null,
      age: draft.age === "" ? null : Number(draft.age),
      joined_year: draft.joined_year === "" ? null : Number(draft.joined_year),
      image_url: finalImageUrl || null,
      bio: draft.bio.trim(),
    };

    if (draft.id) {
      const { error } = await supabase.from("management").update(payload).eq("id", draft.id);
      if (error) { setSaving(false); setMessage({ type: "err", text: error.message }); return; }
      setMessage({ type: "ok", text: `Updated ${draft.id}` });
    } else {
      const { error } = await supabase.from("management").insert({ id: memberId, ...payload });
      if (error) { setSaving(false); setMessage({ type: "err", text: error.message }); return; }
      setMessage({ type: "ok", text: `Created ${memberId}` });
    }

    setSaving(false);
    setDraft(emptyDraft());
    resetUpload();
    await load();
  };

  const handleDelete = async (m: ManagementMember) => {
    if (!window.confirm(`Delete ${m.name} (${m.id})?`)) return;
    if (m.image.includes(PUBLIC_MARKER)) {
      const filename = m.image.split(PUBLIC_MARKER).pop()?.split("?")[0];
      if (filename) await supabase.storage.from("management").remove([filename]);
    }
    const { error } = await supabase.from("management").delete().eq("id", m.id);
    if (error) { setMessage({ type: "err", text: error.message }); return; }
    setMessage({ type: "ok", text: `Deleted ${m.id}` });
    await load();
  };

  const previewSrc = previewUrl ?? draft.image_url;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.1fr) minmax(0, 1fr)", gap: "2rem", alignItems: "start" }}>
      <section>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <h2 style={{ fontFamily: "var(--font-heading)", textTransform: "uppercase", fontSize: "1.2rem", letterSpacing: "0.05em" }}>
            Management ({members.length})
          </h2>
          <AdminButton onClick={handleNew}>+ New</AdminButton>
        </header>

        {loading ? (
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Loading…</p>
        ) : members.length === 0 ? (
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>No staff yet. Click + New to add the first person.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {members.map((m) => (
              <div key={m.id} style={{ display: "grid", gridTemplateColumns: "48px 1fr auto auto", alignItems: "center", gap: "0.75rem", padding: "0.65rem 1rem", borderRadius: "0.5rem", border: draft.id === m.id ? "1px solid var(--gold)" : "1px solid rgba(255,255,255,0.1)", background: draft.id === m.id ? "rgba(212,175,55,0.08)" : "rgba(255,255,255,0.02)" }}>
                <img src={m.image} alt="" style={{ width: "48px", height: "48px", borderRadius: "50%", objectFit: "cover", border: "1px solid rgba(212,175,55,0.3)" }} onError={(e) => { const img = e.currentTarget; if (!img.src.endsWith("/_placeholder.jpg")) img.src = "/images/management/_placeholder.jpg"; }} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: "0.9rem", fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{m.name} · {m.role}</div>
                  <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>{m.department} · order {m.department_order}/{m.display_order}</div>
                </div>
                <AdminButton variant="secondary" onClick={() => handleEdit(m)}>Edit</AdminButton>
                <AdminButton variant="danger" onClick={() => handleDelete(m)}>Del</AdminButton>
              </div>
            ))}
          </div>
        )}
      </section>

      <section style={{ position: "sticky", top: "100px", background: "rgba(10, 31, 68, 0.4)", border: "1px solid rgba(212, 175, 55, 0.2)", borderRadius: "0.75rem", padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem", maxHeight: "calc(100vh - 120px)", overflowY: "auto" }}>
        <h2 style={{ fontFamily: "var(--font-heading)", textTransform: "uppercase", fontSize: "1.2rem", letterSpacing: "0.05em" }}>
          {draft.id ? `Edit ${draft.id}` : "New Staff Member"}
        </h2>

        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
          <img src={previewSrc || "/images/management/_placeholder.jpg"} alt="" style={{ width: "96px", height: "96px", objectFit: "cover", borderRadius: "0.5rem", border: "1px solid rgba(212,175,55,0.3)", background: "rgba(0,0,0,0.3)" }} onError={(e) => { const img = e.currentTarget; if (!img.src.endsWith("/_placeholder.jpg")) img.src = "/images/management/_placeholder.jpg"; }} />
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", flex: 1 }}>
            <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} style={{ display: "none" }} />
            <AdminButton variant="secondary" onClick={() => fileInputRef.current?.click()}>
              {selectedFile ? "Choose different photo" : "Upload photo from device"}
            </AdminButton>
            {selectedFile && <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", margin: 0, wordBreak: "break-all" }}>Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(0)} KB)</p>}
            <p style={{ fontSize: "0.7rem", color: "var(--text-muted)", margin: 0 }}>JPG, PNG, WebP · max 2 MB</p>
          </div>
        </div>

        <AdminTextField label="Full Name" value={draft.name} onChange={(v) => set("name", v)} required placeholder="e.g. Jane Smith" />
        <AdminTextField label="Role" value={draft.role} onChange={(v) => set("role", v)} required placeholder="e.g. Head Coach" />
        <AdminTextField label="Department" value={draft.department} onChange={(v) => set("department", v)} required placeholder="e.g. Coaching, Medical, Board…" />

        <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", margin: 0 }}>
          Tip: department groups members into sections on the public page. Use the same spelling (e.g. "Coaching") to keep a group together. Lower department_order appears first on the page; lower display_order appears first within the group.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
          <AdminTextField label="Department Order" value={draft.department_order} onChange={(v) => set("department_order", v)} type="number" />
          <AdminTextField label="Display Order" value={draft.display_order} onChange={(v) => set("display_order", v)} type="number" />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
          <AdminTextField label="Nationality" value={draft.nationality} onChange={(v) => set("nationality", v)} placeholder="optional" />
          <AdminTextField label="Age" value={draft.age} onChange={(v) => set("age", v)} type="number" placeholder="optional" />
        </div>

        <AdminTextField label="Joined Year" value={draft.joined_year} onChange={(v) => set("joined_year", v)} type="number" placeholder="optional" />

        <AdminTextArea label="Bio" value={draft.bio} onChange={(v) => set("bio", v)} rows={4} />

        {message && (
          <p style={{ fontSize: "0.82rem", margin: 0, color: message.type === "ok" ? "#8FD9A8" : "#FF6B6B" }}>
            {message.text}
          </p>
        )}

        <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.5rem" }}>
          <AdminButton onClick={handleSave} disabled={saving} fullWidth>
            {saving ? "Saving…" : draft.id ? "Save Changes" : "Create Member"}
          </AdminButton>
          {draft.id && <AdminButton variant="secondary" onClick={handleCancel}>Cancel</AdminButton>}
        </div>
      </section>
    </div>
  );
};