import React, { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../../lib/supabase";
import type { NewsArticle } from "../../lib/data/types";
import {
  AdminTextField,
  AdminSelectField,
  AdminTextArea,
  AdminButton,
} from "./components/AdminField";

type Category = "Match Report" | "Transfer" | "Club" | "Academy";

type Draft = {
  id: string | null;
  title: string;
  excerpt: string;
  content: string;
  category: Category;
  author: string;
  date: string;     // ISO
  image_url: string;
};

const emptyDraft = (): Draft => ({
  id: null,
  title: "",
  excerpt: "",
  content: "",
  category: "Club",
  author: "Club Media",
  date: new Date().toISOString(),
  image_url: "",
});

const articleToDraft = (a: NewsArticle): Draft => ({
  id: a.id,
  title: a.title,
  excerpt: a.excerpt,
  content: a.content,
  category: a.category,
  author: a.author,
  date: a.date,
  image_url: a.image,
});

const isoToLocalInput = (iso: string): string => {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
const localInputToIso = (v: string): string => new Date(v).toISOString();

const PUBLIC_MARKER = "/storage/v1/object/public/news/";

export const AdminNews: React.FC = () => {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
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
      .from("news")
      .select("*")
      .order("date", { ascending: false });
    if (error) {
      setMessage({ type: "err", text: error.message });
    } else {
      const rows = (data ?? []) as Array<Omit<NewsArticle, "image"> & { image_url: string | null }>;
      setArticles(rows.map((r) => ({
        id: r.id,
        title: r.title,
        excerpt: r.excerpt,
        content: r.content,
        category: r.category,
        author: r.author,
        date: r.date,
        image: r.image_url ?? "/images/news/_placeholder.jpg",
      })));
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
  const handleEdit = (a: NewsArticle) => { setDraft(articleToDraft(a)); resetUploadState(); setMessage(null); };
  const handleCancel = () => { setDraft(emptyDraft()); resetUploadState(); setMessage(null); };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMessage({ type: "err", text: "Only JPG, PNG, or WebP files are allowed." });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: "err", text: "File is larger than 5 MB. Compress the image and try again." });
      return;
    }

    // Reject portrait images — they crop badly in the landscape news card + hero.
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      if (img.naturalHeight > img.naturalWidth) {
        setMessage({
          type: "err",
          text: "Please use a landscape image (width must be greater than height). Portrait photos get cropped in the news layout.",
        });
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setMessage(null);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setMessage({ type: "err", text: "Could not read the image dimensions. Try a different file." });
    };
    img.src = url;
  };

  const uploadImage = async (articleId: string): Promise<string | null> => {
    if (!selectedFile) return null;
    const ext = selectedFile.name.split(".").pop()?.toLowerCase() ?? "jpg";
    const path = `${articleId}.${ext}`;

    // Delete old file first (avoids upsert RLS issue)
    await supabase.storage.from("news").remove([path]);

    const { error } = await supabase.storage
      .from("news")
      .upload(path, selectedFile, { upsert: false, contentType: selectedFile.type });

    if (error) {
      setMessage({ type: "err", text: `Upload failed: ${error.message}` });
      return null;
    }

    const { data } = supabase.storage.from("news").getPublicUrl(path);
    // Cache-bust: append a timestamp so the browser and DB both see a "new" URL
    // even though the underlying file path is unchanged.
    const url = new URL(data.publicUrl);
    url.searchParams.set("v", Date.now().toString());
    return url.toString();
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);

    if (!draft.title.trim()) {
      setSaving(false);
      setMessage({ type: "err", text: "Title is required." });
      return;
    }
    if (!draft.content.trim()) {
      setSaving(false);
      setMessage({ type: "err", text: "Content is required." });
      return;
    }

    let articleId = draft.id;
    if (!articleId) {
      const maxN = articles.reduce((max, a) => {
        const n = parseInt(a.id.replace(/^n/, ""), 10);
        return Number.isFinite(n) && n > max ? n : max;
      }, 0);
      articleId = `n${maxN + 1}`;
    }

    let finalImageUrl = draft.image_url;
    if (selectedFile) {
      const uploadedUrl = await uploadImage(articleId);
      if (uploadedUrl) finalImageUrl = uploadedUrl;
      else { setSaving(false); return; }
    }

    const payload = {
      title: draft.title.trim(),
      excerpt: draft.excerpt.trim(),
      content: draft.content,
      category: draft.category,
      author: draft.author.trim(),
      date: localInputToIso(isoToLocalInput(draft.date)),
      image_url: finalImageUrl || null,
    };

    if (draft.id) {
      const { error } = await supabase.from("news").update(payload).eq("id", draft.id);
      if (error) { setSaving(false); setMessage({ type: "err", text: error.message }); return; }
      setMessage({ type: "ok", text: `Updated ${draft.id}` });
    } else {
      const { error } = await supabase.from("news").insert({ id: articleId, ...payload });
      if (error) { setSaving(false); setMessage({ type: "err", text: error.message }); return; }
      setMessage({ type: "ok", text: `Created ${articleId}` });
    }

    setSaving(false);
    setDraft(emptyDraft());
    resetUploadState();
    await load();
  };

  const handleDelete = async (a: NewsArticle) => {
    if (!window.confirm(`Delete "${a.title}"? This cannot be undone.`)) return;

    if (a.image.includes(PUBLIC_MARKER)) {
      const filename = a.image.split(PUBLIC_MARKER).pop();
      if (filename) await supabase.storage.from("news").remove([filename]);
    }

    const { error } = await supabase.from("news").delete().eq("id", a.id);
    if (error) { setMessage({ type: "err", text: error.message }); return; }
    setMessage({ type: "ok", text: `Deleted ${a.id}` });
    await load();
  };

  const previewSrc = previewUrl ?? draft.image_url;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1.2fr)", gap: "2rem", alignItems: "start" }}>
      <section>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <h2 style={{ fontFamily: "var(--font-heading)", textTransform: "uppercase", fontSize: "1.2rem", letterSpacing: "0.05em" }}>
            Articles ({articles.length})
          </h2>
          <AdminButton onClick={handleNew}>+ New</AdminButton>
        </header>

        {loading ? (
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Loading…</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {articles.map((a) => (
              <div key={a.id} style={{ display: "grid", gridTemplateColumns: "64px 1fr auto auto", alignItems: "center", gap: "0.75rem", padding: "0.65rem 1rem", borderRadius: "0.5rem", border: draft.id === a.id ? "1px solid var(--gold)" : "1px solid rgba(255,255,255,0.1)", background: draft.id === a.id ? "rgba(212,175,55,0.08)" : "rgba(255,255,255,0.02)" }}>
                <img src={a.image} alt="" style={{ width: "64px", height: "48px", borderRadius: "0.35rem", objectFit: "cover", border: "1px solid rgba(212,175,55,0.3)" }} onError={(e) => { const img = e.currentTarget; if (!img.src.endsWith("/_placeholder.jpg")) img.src = "/images/news/_placeholder.jpg"; }} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: "0.9rem", fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.title}</div>
                  <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>{a.category} · {new Date(a.date).toLocaleDateString("en-GB")} · {a.author}</div>
                </div>
                <AdminButton variant="secondary" onClick={() => handleEdit(a)}>Edit</AdminButton>
                <AdminButton variant="danger" onClick={() => handleDelete(a)}>Del</AdminButton>
              </div>
            ))}
          </div>
        )}
      </section>

      <section style={{ position: "sticky", top: "100px", background: "rgba(10, 31, 68, 0.4)", border: "1px solid rgba(212, 175, 55, 0.2)", borderRadius: "0.75rem", padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem", maxHeight: "calc(100vh - 120px)", overflowY: "auto" }}>
        <h2 style={{ fontFamily: "var(--font-heading)", textTransform: "uppercase", fontSize: "1.2rem", letterSpacing: "0.05em" }}>
          {draft.id ? `Edit ${draft.id}` : "New Article"}
        </h2>

        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
          <img
            src={previewSrc || "/images/news/_placeholder.jpg"}
            alt=""
            style={{ width: "128px", height: "80px", objectFit: "cover", borderRadius: "0.5rem", border: "1px solid rgba(212,175,55,0.3)", background: "rgba(0,0,0,0.3)" }}
            onError={(e) => { const img = e.currentTarget; if (!img.src.endsWith("/_placeholder.jpg")) img.src = "/images/news/_placeholder.jpg"; }}
          />
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", flex: 1 }}>
            <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} style={{ display: "none" }} />
            <AdminButton variant="secondary" onClick={() => fileInputRef.current?.click()}>
              {selectedFile ? "Choose different image" : "Upload hero image"}
            </AdminButton>
            {selectedFile && <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", margin: 0, wordBreak: "break-all" }}>Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(0)} KB)</p>}
            <p style={{ fontSize: "0.7rem", color: "var(--text-muted)", margin: 0 }}>JPG, PNG, or WebP · max 5 MB</p>
          </div>
        </div>

        <AdminTextField label="Title" value={draft.title} onChange={(v) => set("title", v)} required />
        <AdminTextArea label="Excerpt (one line)" value={draft.excerpt} onChange={(v) => set("excerpt", v)} rows={2} />
        <AdminTextArea label="Content (blank line = new paragraph)" value={draft.content} onChange={(v) => set("content", v)} rows={8} />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
          <AdminSelectField
            label="Category"
            value={draft.category}
            onChange={(v) => set("category", v as Category)}
            options={[
              { value: "Match Report", label: "Match Report" },
              { value: "Transfer", label: "Transfer" },
              { value: "Club", label: "Club" },
              { value: "Academy", label: "Academy" },
            ]}
          />
          <AdminTextField label="Author" value={draft.author} onChange={(v) => set("author", v)} />
        </div>
        <AdminTextField label="Publish Date & Time" value={isoToLocalInput(draft.date)} onChange={(v) => set("date", localInputToIso(v))} type="datetime-local" />

        {message && <p style={{ fontSize: "0.82rem", margin: 0, color: message.type === "ok" ? "#8FD9A8" : "#FF6B6B" }}>{message.text}</p>}

        <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.5rem" }}>
          <AdminButton onClick={handleSave} disabled={saving} fullWidth>
            {saving ? "Saving…" : draft.id ? "Save Changes" : "Publish Article"}
          </AdminButton>
          {draft.id && <AdminButton variant="secondary" onClick={handleCancel}>Cancel</AdminButton>}
        </div>
      </section>
    </div>
  );
};