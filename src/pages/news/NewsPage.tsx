import React, { useEffect, useState } from "react";
import { getNews } from "../../lib/data";
import type { NewsArticle } from "../../lib/data/types";
import { MaskReveal } from "../../components/primitives/MaskReveal";
import { ArticleCard } from "./components/ArticleCard";

export const NewsPage: React.FC = () => {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getNews()
      .then((data) => {
        if (cancelled) return;
        setArticles([...data].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      })
      .catch((err) => console.error("NewsPage:", err))
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  if (loading) {
    return (
      <section style={{ padding: "8rem 2rem", textAlign: "center" }}>
        <p style={{ color: "var(--text-muted)", letterSpacing: "0.15em", textTransform: "uppercase", fontFamily: "var(--font-heading)", fontSize: "0.85rem" }}>
          Loading newsroom…
        </p>
      </section>
    );
  }

  if (articles.length === 0) {
    return (
      <section style={{ padding: "8rem 2rem", textAlign: "center" }}>
        <h1 style={{ fontFamily: "var(--font-heading)", color: "var(--gold)" }}>No news yet</h1>
      </section>
    );
  }

  const [featured, ...rest] = articles;

  return (
    <section style={{ padding: "6rem 2rem 6rem", maxWidth: "1280px", margin: "0 auto" }}>
      <header style={{ marginBottom: "3rem" }}>
        <p style={{ fontFamily: "var(--font-heading)", textTransform: "uppercase", letterSpacing: "0.3em", color: "var(--gold)", fontSize: "0.8rem", marginBottom: "0.75rem" }}>
          Latest from the club
        </p>
        <h1 style={{ fontFamily: "var(--font-heading)", textTransform: "uppercase", fontSize: "clamp(2.5rem, 6vw, 4.5rem)", lineHeight: 0.95, letterSpacing: "-0.02em" }}>
          Newsroom
        </h1>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.75rem", alignItems: "stretch" }}>
        <div style={{ gridColumn: "1 / -1" }}>
          <MaskReveal>
            <ArticleCard article={featured} variant="feature" />
          </MaskReveal>
        </div>
        {rest.map((a, i) => (
          <MaskReveal key={a.id} delay={0.05 * i}>
            <ArticleCard article={a} />
          </MaskReveal>
        ))}
      </div>
    </section>
  );
};