import React, { useEffect, useState } from "react";
import { getNews } from "../../../lib/data";
import type { NewsArticle } from "../../../lib/data/types";

export const NewsTicker: React.FC = () => {
  const [news, setNews] = useState<NewsArticle[]>([]);

  useEffect(() => {
    let cancelled = false;
    getNews()
      .then((data) => { if (!cancelled) setNews(data); })
      .catch((err) => console.error("NewsTicker:", err));
    return () => { cancelled = true; };
  }, []);

  if (news.length === 0) return null;

  const tickerItems = [...news, ...news, ...news, ...news];

  return (
    <div style={{
      background: "#2563eb", color: "white", padding: "0.75rem 0",
      overflow: "hidden", display: "flex", whiteSpace: "nowrap",
      fontWeight: 600, fontSize: "0.875rem",
    }}>
      <div style={{ display: "flex", animation: "ticker 20s linear infinite", gap: "3rem" }}>
        {tickerItems.map((item, i) => (
          <span key={i} style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span style={{ color: "#f59e0b" }}>●</span> {item.title}
          </span>
        ))}
      </div>
    </div>
  );
};