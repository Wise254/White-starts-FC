import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getArticle } from "../../lib/data";
import type { NewsArticle } from "../../lib/data/types";
import { ReadingProgress } from "./components/ReadingProgress";
import { MaskReveal } from "../../components/primitives/MaskReveal";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

const toParagraphs = (content: string): string[] =>
  content.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);

const getReadTime = (content: string): number => {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
};

export const NewsDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [article, setArticle] = useState<NewsArticle | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [id]);

  useEffect(() => {
    if (!id) { setLoading(false); return; }
    let cancelled = false;
    setLoading(true);
    getArticle(id)
      .then((data) => { if (!cancelled) setArticle(data); })
      .catch((err) => console.error("NewsDetailPage:", err))
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id]);

  const paragraphs = useMemo(() => (article ? toParagraphs(article.content) : []), [article]);
  const readTime = useMemo(() => (article ? getReadTime(article.content) : 0), [article]);

  if (loading) {
    return (
      <section style={{ padding: "10rem 2rem", textAlign: "center", minHeight: "70vh" }}>
        <p style={{ color: "var(--text-muted)", letterSpacing: "0.15em", textTransform: "uppercase", fontFamily: "var(--font-heading)", fontSize: "0.85rem" }}>
          Loading article…
        </p>
      </section>
    );
  }

  if (!article) {
    return (
      <section style={{ padding: "10rem 2rem", textAlign: "center", minHeight: "70vh" }}>
        <h1 style={{ fontFamily: "var(--font-heading)", color: "var(--gold)" }}>Article not found</h1>
        <p style={{ color: "var(--text-muted)", marginTop: "0.75rem" }}>The story you're looking for may have moved.</p>
        <Link to="/news" style={{ display: "inline-block", marginTop: "2rem", color: "var(--gold)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.15em", fontSize: "0.85rem", borderBottom: "1px solid var(--gold)", paddingBottom: "2px" }}>
          ← Back to Newsroom
        </Link>
      </section>
    );
  }

  return (
    <>
      <ReadingProgress />
      <div style={{ position: "relative", width: "100%", height: "min(78vh, 720px)", overflow: "hidden", borderBottom: "1px solid rgba(212, 175, 55, 0.25)" }}>
        <img src={article.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.65)" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(5,11,20,0.15) 0%, rgba(5,11,20,0.9) 100%)" }} />
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "3rem 2rem 3.5rem", maxWidth: "980px", margin: "0 auto" }}>
          <MaskReveal>
            <p style={{ fontFamily: "var(--font-heading)", textTransform: "uppercase", letterSpacing: "0.3em", color: "var(--gold)", fontSize: "0.8rem", marginBottom: "1rem" }}>
              {article.category}
            </p>
            <h1 style={{ fontFamily: "var(--font-heading)", textTransform: "uppercase", fontSize: "clamp(2rem, 5vw, 4rem)", lineHeight: 0.95, letterSpacing: "-0.02em", maxWidth: "900px" }}>
              {article.title}
            </h1>
          </MaskReveal>
        </div>
      </div>
      <article style={{ maxWidth: "760px", margin: "0 auto", padding: "4rem 2rem 6rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "2.5rem", paddingBottom: "1.5rem", borderBottom: "1px solid rgba(212, 175, 55, 0.2)" }}>
          <Link to="/news" style={{ color: "var(--gold)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.15em", fontSize: "0.78rem" }}>
            ← Back to Newsroom
          </Link>
          <span style={{ fontSize: "0.78rem", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-muted)" }}>
            {formatDate(article.date)} · {readTime} min read · {article.author}
          </span>
        </div>
        {paragraphs.map((para, i) => (
          <MaskReveal key={i} delay={0.03 * i}>
            <p style={{ fontSize: "1.1rem", lineHeight: 1.8, color: i === 0 ? "var(--text-light)" : "rgba(255,255,255,0.85)", marginBottom: "1.5rem", fontWeight: i === 0 ? 500 : 400 }}>
              {para}
            </p>
          </MaskReveal>
        ))}
      </article>
    </>
  );
};