import React from "react";

interface EmptyStateProps {
  title: string;
  subtitle?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ title, subtitle }) => (
  <div
    style={{
      padding: "3rem 1.5rem",
      textAlign: "center",
      border: "1px dashed rgba(212, 175, 55, 0.2)",
      borderRadius: "0.75rem",
      background: "rgba(10, 31, 68, 0.2)",
    }}
  >
    <p
      style={{
        fontFamily: "var(--font-heading)",
        textTransform: "uppercase",
        letterSpacing: "0.15em",
        fontSize: "1rem",
        color: "var(--gold)",
        marginBottom: "0.5rem",
      }}
    >
      {title}
    </p>
    {subtitle && (
      <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>{subtitle}</p>
    )}
  </div>
);