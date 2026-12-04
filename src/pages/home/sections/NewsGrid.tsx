import React, { useEffect, useState } from "react";
import { getNews } from "../../../lib/data";
import type { NewsArticle } from "../../../lib/data/types";
import { ArticleCard } from "../../news/components/ArticleCard";
import { MaskReveal } from "../../../components/primitives/MaskReveal";

export const NewsGrid: React.FC = () => {
  const [articles, setArticles] = useState<NewsArticle[]>([]);

  useEffect(() => {
    let cancelled = false;
    getNews()
      .then((data) => {
        if (cancelled) return;
        setArticles(
          [...data]
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .slice(0, 4)
        );
      })
      .catch((err) => console.error("NewsGrid:", err));
    return () => { cancelled = true; };
  }, []);

  if (articles.length === 0) return null;

  const [featured, ...sidebar] = articles;

  return (
    <section style={{ padding: "6rem 2rem", maxWidth: "1280px", margin: "0 auto" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1rem", marginBottom: "2.5rem" }}>
        <div>
          <p style={{ fontFamily: "var(--font-heading)", textTransform: "uppercase", letterSpacing: "0.3em", color: "var(--gold)", fontSize: "0.75rem", marginBottom: "0.5rem" }}>
            Top Stories
          </p>
          <h2 style={{ fontFamily: "var(--font-heading)", textTransform: "uppercase", fontSize: "clamp(2rem, 4vw, 3rem)", lineHeight: 0.95, letterSpacing: "-0.02em" }}>
            From the newsroom
          </h2>
        </div>
        <a href="/news" style={{ fontFamily: "var(--font-heading)", textTransform: "uppercase", letterSpacing: "0.15em", fontSize: "0.75rem", color: "var(--gold)", borderBottom: "1px solid var(--gold)", paddingBottom: "2px" }}>
          All news →
        </a>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.6fr) minmax(280px, 1fr)", gap: "1.75rem", alignItems: "stretch" }} className="newsgrid-layout">
        <div style={{ minHeight: "600px" }}>
          <MaskReveal>
            <ArticleCard article={featured} variant="feature" />
          </MaskReveal>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem", justifyContent: "space-between" }}>
          {sidebar.map((a) => (
            <MaskReveal key={a.id}>
              <ArticleCard article={a} variant="compact" />
            </MaskReveal>
          ))}
        </div>
      </div>

      <style>{`@media (max-width: 899px) { .newsgrid-layout { grid-template-columns: 1fr !important; } }`}</style>
    </section>
  );
};