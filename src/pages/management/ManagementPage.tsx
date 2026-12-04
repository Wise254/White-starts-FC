import React, { useEffect, useMemo, useState } from "react";
import { getManagement, type ManagementMember } from "../../lib/data";
import { MaskReveal } from "../../components/primitives/MaskReveal";
import { ManagementCard } from "./components/ManagementCard";

export const ManagementPage: React.FC = () => {
  const [staff, setStaff] = useState<ManagementMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getManagement()
      .then((data) => { if (!cancelled) setStaff(data); })
      .catch((err) => console.error("ManagementPage:", err))
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  // Group by department, preserving the order returned by the query
  // (which is already department_order asc, then display_order asc).
  const grouped = useMemo(() => {
    const map = new Map<string, ManagementMember[]>();
    for (const member of staff) {
      if (!map.has(member.department)) map.set(member.department, []);
      map.get(member.department)!.push(member);
    }
    return Array.from(map.entries()); // [[deptName, members[]], ...]
  }, [staff]);

  return (
    <div style={{ padding: "6rem 2rem", maxWidth: "1200px", margin: "0 auto", minHeight: "100vh" }}>
      <header style={{ marginBottom: "3rem" }}>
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
          The Club
        </p>
        <h1
          style={{
            fontFamily: "var(--font-heading)",
            textTransform: "uppercase",
            fontSize: "clamp(2.5rem, 6vw, 4rem)",
            lineHeight: 0.95,
            letterSpacing: "-0.02em",
          }}
        >
          Management
        </h1>
      </header>

      {loading && (
        <p style={{ color: "var(--text-muted)", letterSpacing: "0.15em", textTransform: "uppercase", fontFamily: "var(--font-heading)", fontSize: "0.85rem" }}>
          Loading…
        </p>
      )}

      {!loading && staff.length === 0 && (
        <p style={{ color: "var(--text-muted)", fontSize: "1rem" }}>
          Club management will be announced soon.
        </p>
      )}

      {!loading && grouped.map(([dept, members]) => (
        <section key={dept} style={{ marginBottom: "4rem" }}>
          <header
            style={{
              display: "flex",
              alignItems: "center",
              gap: "1rem",
              marginBottom: "1.75rem",
            }}
          >
            <span
              style={{
                width: "6px",
                height: "28px",
                background: "var(--gold)",
                borderRadius: "3px",
              }}
            />
            <h2
              style={{
                fontFamily: "var(--font-heading)",
                textTransform: "uppercase",
                fontSize: "1.5rem",
                letterSpacing: "0.05em",
                color: "white",
              }}
            >
              {dept}
            </h2>
            <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
              {members.length}
            </span>
            <div
              style={{
                flex: 1,
                height: "1px",
                background: "rgba(212,175,55,0.15)",
              }}
            />
          </header>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 240px), 1fr))",
              gap: "1.75rem",
            }}
          >
            {members.map((m, i) => (
              <MaskReveal key={m.id} delay={i * 0.05}>
                <ManagementCard member={m} />
              </MaskReveal>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};