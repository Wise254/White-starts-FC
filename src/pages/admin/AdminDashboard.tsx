import React from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../lib/supabase";

export const AdminDashboard: React.FC = () => {
  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  const links = [
    { to: "/admin/matches", label: "Matches", active: true },
    { to: "/admin/players", label: "Players", active: true },
    { to: "/admin/news", label: "News", active: true },
    { to: "/admin/transfers", label: "Transfers", active: true },
    { to: "/admin/lineups", label: "Lineups", active: true },
    { to: "/admin/management", label: "Management", active: true },
  ];

  return (
    <div style={{ padding: "6rem 2rem", maxWidth: "1200px", margin: "0 auto", minHeight: "100vh" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "2.5rem" }}>
        <div>
          <p style={{ fontFamily: "var(--font-heading)", textTransform: "uppercase", letterSpacing: "0.3em", color: "var(--gold)", fontSize: "0.75rem", marginBottom: "0.5rem" }}>
            Admin
          </p>
          <h1 style={{ fontFamily: "var(--font-heading)", textTransform: "uppercase", fontSize: "clamp(2rem, 5vw, 3.5rem)", lineHeight: 0.95 }}>
            Dashboard
          </h1>
        </div>
        <button
          onClick={handleSignOut}
          style={{ background: "transparent", color: "var(--text-muted)", border: "1px solid rgba(255,255,255,0.15)", padding: "0.55rem 1rem", borderRadius: "0.5rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", fontSize: "0.75rem", cursor: "pointer" }}
        >
          Sign out
        </button>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "1rem" }}>
        {links.map((l) =>
          l.active ? (
            <Link
              key={l.to}
              to={l.to}
              style={{
                display: "flex", alignItems: "center", justifyContent: "center",
                padding: "2rem 1rem", borderRadius: "0.75rem",
                background: "rgba(10, 31, 68, 0.5)", border: "1px solid rgba(212,175,55,0.25)",
                fontFamily: "var(--font-heading)", textTransform: "uppercase", fontWeight: 800,
                letterSpacing: "0.1em", fontSize: "0.95rem", color: "var(--gold)",
              }}
            >
              {l.label}
            </Link>
          ) : (
            <div
              key={l.to}
              style={{
                display: "flex", alignItems: "center", justifyContent: "center",
                padding: "2rem 1rem", borderRadius: "0.75rem",
                background: "rgba(255,255,255,0.02)", border: "1px dashed rgba(255,255,255,0.1)",
                fontFamily: "var(--font-heading)", textTransform: "uppercase", fontWeight: 700,
                letterSpacing: "0.1em", fontSize: "0.85rem", color: "rgba(255,255,255,0.3)",
                cursor: "not-allowed",
              }}
              title="Coming in a later step"
            >
              {l.label}
            </div>
          )
        )}
      </div>
    </div>
  );
};