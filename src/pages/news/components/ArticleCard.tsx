import React from "react";
import { Link } from "react-router-dom";
import type { NewsArticle } from "../../../lib/data/types";

interface ArticleCardProps {
  article: NewsArticle;
  variant?: "feature" | "standard" | "compact";
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

/** Word-count based min-read. Content is a single string. */
const getReadTime = (content: string): number => {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
};

export const ArticleCard: React.FC<ArticleCardProps> = ({
  article,
  variant = "standard",
}) => {
  const isFeature = variant === "feature";
  const heroHeight = isFeature ? "min(560px, 62vh)" : "220px";
  const readTime = getReadTime(article.content);
  if (variant === "compact") {
    return (
      <Link
        to={`/news/${article.id}`}
        className="article-card-compact"
        style={{
          display: "flex",
          gap: "1rem",
          padding: "0.9rem",
          background: "rgba(10, 31, 68, 0.4)",
          border: "1px solid rgba(212, 175, 55, 0.15)",
          borderRadius: "0.75rem",
          textDecoration: "none",
          color: "var(--text-light)",
          alignItems: "center",
          transition: "border-color 0.3s ease, background 0.3s ease",
        }}
      >
        <div
          style={{
            width: "90px",
            height: "90px",
            flexShrink: 0,
            overflow: "hidden",
            borderRadius: "0.5rem",
          }}
        >
          <img
            src={article.image}
            alt=""
            loading="lazy"
            className="article-card-compact__img"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transition: "transform 0.5s ease",
            }}
          />
        </div>
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: "0.35rem",
            minWidth: 0,
          }}
        >
          <span
            style={{
              fontSize: "0.62rem",
              fontFamily: "var(--font-heading)",
              textTransform: "uppercase",
              letterSpacing: "0.18em",
              color: "var(--gold)",
            }}
          >
            {article.category}
          </span>
          <h4
            style={{
              fontFamily: "var(--font-heading)",
              textTransform: "uppercase",
              fontSize: "0.92rem",
              lineHeight: 1.15,
              letterSpacing: "0.01em",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {article.title}
          </h4>
          <span
            style={{
              fontSize: "0.7rem",
              color: "var(--text-muted)",
              letterSpacing: "0.05em",
            }}
          >
            {formatDate(article.date)} · {readTime} min
          </span>
        </div>
        <style>{`
          .article-card-compact:hover { border-color: rgba(212, 175, 55, 0.45); background: rgba(10, 31, 68, 0.55); }
          .article-card-compact:hover .article-card-compact__img { transform: scale(1.08); }
          @media (prefers-reduced-motion: reduce) {
            .article-card-compact, .article-card-compact__img { transition: none !important; }
            .article-card-compact:hover .article-card-compact__img { transform: none; }
          }
        `}</style>
      </Link>
    );
  }
  return (
    <Link
      to={`/news/${article.id}`}
      className="article-card"
      style={{
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        borderRadius: "1rem",
        background: isFeature
          ? "linear-gradient(180deg, rgba(10,31,68,0.85), rgba(5,11,20,0.95))"
          : "rgba(10, 31, 68, 0.35)",
        border: "1px solid rgba(212, 175, 55, 0.18)",
        textDecoration: "none",
        color: "var(--text-light)",
        height: isFeature ? "auto" : "100%",
        boxShadow: isFeature
          ? "0 24px 60px rgba(0,0,0,0.45)"
          : "0 12px 32px rgba(0,0,0,0.28)",
        transition: "transform 0.35s ease, border-color 0.35s ease",
        willChange: "transform",
      }}
    >
      <div style={{ position: "relative", height: heroHeight, overflow: "hidden" }}>
        <img
          src={article.image}
          alt=""
          loading={isFeature ? "eager" : "lazy"}
          className="article-card__img"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transition: "transform 0.6s ease",
          }}
        />
        <span
          style={{
            position: "absolute",
            top: "1rem",
            left: "1rem",
            background: "var(--gold)",
            color: "var(--royal-blue)",
            fontFamily: "var(--font-heading)",
            fontWeight: 700,
            textTransform: "uppercase",
            fontSize: "0.72rem",
            letterSpacing: "0.12em",
            padding: "0.35rem 0.7rem",
            borderRadius: "0.25rem",
          }}
        >
          {article.category}
        </span>
      </div>

      <div
        style={{
          padding: isFeature ? "2rem 2.25rem 2.25rem" : "1.25rem 1.4rem 1.5rem",
          display: "flex",
          flexDirection: "column",
          gap: "0.6rem",
          flex: 1,
        }}
      >
        <h3
          style={{
            fontFamily: "var(--font-heading)",
            textTransform: "uppercase",
            fontSize: isFeature ? "2rem" : "1.15rem",
            lineHeight: 1.1,
            letterSpacing: "0.01em",
          }}
        >
          {article.title}
        </h3>
        <p
          style={{
            color: "var(--text-muted)",
            fontSize: isFeature ? "1rem" : "0.88rem",
            lineHeight: 1.55,
            display: "-webkit-box",
            WebkitLineClamp: isFeature ? 3 : 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {article.excerpt}
        </p>
        <div
          style={{
            marginTop: "auto",
            paddingTop: "0.75rem",
            display: "flex",
            justifyContent: "space-between",
            fontSize: "0.75rem",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            color: "var(--text-muted)",
            borderTop: "1px solid rgba(212, 175, 55, 0.15)",
          }}
        >
          <span>{formatDate(article.date)}</span>
          <span>{readTime} min read</span>
        </div>
      </div>

      <style>{`
        .article-card:hover { transform: translateY(-4px); border-color: rgba(212, 175, 55, 0.45); }
        .article-card:hover .article-card__img { transform: scale(1.05); }
        @media (prefers-reduced-motion: reduce) {
          .article-card, .article-card__img { transition: none !important; }
          .article-card:hover { transform: none; }
          .article-card:hover .article-card__img { transform: none; }
        }
      `}</style>
    </Link>
  );
};