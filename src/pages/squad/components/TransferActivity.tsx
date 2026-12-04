import React, { useEffect, useState } from "react";
import { getTransfers, type Transfer } from "../../../lib/data";
import { MaskReveal } from "../../../components/primitives/MaskReveal";

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const TransferRow: React.FC<{ transfer: Transfer }> = ({ transfer }) => {
  const isIn = transfer.direction === "in";
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.85rem",
        padding: "0.85rem 1rem",
        borderRadius: "0.55rem",
        background: "rgba(255,255,255,0.02)",
        border: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      <span
        style={{
          flexShrink: 0,
          fontFamily: "var(--font-heading)",
          fontSize: "0.65rem",
          fontWeight: 800,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: isIn ? "#8FD9A8" : "#FF8B5A",
          background: isIn ? "rgba(143,217,168,0.12)" : "rgba(255,139,90,0.12)",
          padding: "0.2rem 0.5rem",
          borderRadius: "0.3rem",
        }}
      >
        {isIn ? "In" : "Out"}
      </span>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div
          style={{
            fontSize: "0.95rem",
            fontWeight: 700,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {transfer.player_name}
        </div>
        <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
          {transfer.from_club ?? "—"} → {transfer.to_club ?? "—"}
        </div>
      </div>
      <span
        style={{
          flexShrink: 0,
          fontSize: "0.72rem",
          color: "var(--text-muted)",
          fontVariant: "tabular-nums",
        }}
      >
        {formatDate(transfer.date)}
      </span>
    </div>
  );
};

const TransferColumn: React.FC<{ title: string; transfers: Transfer[]; emptyText: string }> = ({
  title,
  transfers,
  emptyText,
}) => (
  <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
    <header
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.75rem",
        marginBottom: "0.25rem",
      }}
    >
      <span
        style={{
          width: "6px",
          height: "22px",
          background: title === "Incoming" ? "#8FD9A8" : "#FF8B5A",
          borderRadius: "3px",
        }}
      />
      <h3
        style={{
          fontFamily: "var(--font-heading)",
          textTransform: "uppercase",
          fontSize: "1.1rem",
          letterSpacing: "0.05em",
          color: "white",
          margin: 0,
        }}
      >
        {title}
      </h3>
      <span style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>
        {transfers.length}
      </span>
      <div
        style={{
          flex: 1,
          height: "1px",
          background: "rgba(212,175,55,0.15)",
        }}
      />
    </header>

    {transfers.length === 0 ? (
      <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", fontStyle: "italic", margin: 0, padding: "0.5rem 0" }}>
        {emptyText}
      </p>
    ) : (
      transfers.map((t) => <TransferRow key={t.id} transfer={t} />)
    )}
  </div>
);

export const TransferActivity: React.FC = () => {
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getTransfers()
      .then((data) => {
        if (cancelled) return;
        setTransfers(data);
      })
      .catch((err) => console.error("TransferActivity:", err))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return null; // nothing to show while fetching — the section doesn't exist yet from the user's POV
  if (transfers.length === 0) return null; // no transfers → section invisible, /squad unchanged

  const incoming = transfers
    .filter((t) => t.direction === "in")
    .sort((a, b) => +new Date(b.date) - +new Date(a.date));
  const outgoing = transfers
    .filter((t) => t.direction === "out")
    .sort((a, b) => +new Date(b.date) - +new Date(a.date));

  return (
    <section
      style={{
        marginTop: "4rem",
        paddingTop: "3rem",
        borderTop: "1px solid rgba(212, 175, 55, 0.2)",
      }}
    >
      <div style={{ marginBottom: "2rem" }}>
        <p
          style={{
            fontFamily: "var(--font-heading)",
            textTransform: "uppercase",
            letterSpacing: "0.3em",
            color: "var(--gold)",
            fontSize: "0.75rem",
            marginBottom: "0.5rem",
          }}
        >
          Transfer Window
        </p>
        <h2
          style={{
            fontFamily: "var(--font-heading)",
            textTransform: "uppercase",
            fontSize: "clamp(1.75rem, 4vw, 2.5rem)",
            lineHeight: 0.95,
            letterSpacing: "-0.02em",
          }}
        >
          Transfer Activity
        </h2>
      </div>

      <div
        className="transfer-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
          gap: "2rem",
          alignItems: "start",
        }}
      >
        <MaskReveal>
          <TransferColumn
            title="Incoming"
            transfers={incoming}
            emptyText="No incoming transfers this window."
          />
        </MaskReveal>
        <MaskReveal>
          <TransferColumn
            title="Outgoing"
            transfers={outgoing}
            emptyText="No outgoing transfers this window."
          />
        </MaskReveal>
      </div>

      <style>{`
        @media (max-width: 767px) {
          .transfer-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  );
};