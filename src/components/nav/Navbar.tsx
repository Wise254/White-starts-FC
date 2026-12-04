import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { useUIStore } from "../../lib/store/uiStore";
import { useThemeStore } from "../../lib/store/themeStore";
import { MagneticButton } from "../primitives/MagneticButton";

const THEME_ICON: Record<string, string> = {
  dark: "☾",
  light: "☀",
  system: "◐",
};

const THEME_LABEL: Record<string, string> = {
  dark: "Dark",
  light: "Light",
  system: "System",
};

export const Navbar: React.FC = () => {
  const { toggleMobileMenu, mobileMenuOpen } = useUIStore();
  const themeMode = useThemeStore((s) => s.mode);
  const cycleTheme = useThemeStore((s) => s.cycle);
  const [scrolled, setScrolled] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduceMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setScrolled(window.scrollY > 40);
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navStyle = ({ isActive }: { isActive: boolean }): React.CSSProperties => ({
    textDecoration: "none",
    color: isActive
      ? scrolled
        ? "var(--navbar-ink-scrolled)"
        : "var(--gold)"
      : scrolled
        ? "var(--navbar-ink-scrolled)"
        : "var(--navbar-ink)",
    fontWeight: 800,
    fontSize: "1.15rem",
    letterSpacing: "0.5px",
    padding: "0.5rem 1.2rem",
    borderRadius: "0.5rem",
    background: isActive
      ? scrolled
        ? "var(--navbar-active-bg-scrolled)"
        : "var(--navbar-active-bg)"
      : "transparent",
    borderBottom: isActive ? "2px solid currentColor" : "2px solid transparent",
    transition: reduceMotion
      ? "none"
      : "color 0.3s ease, background 0.3s ease, border-color 0.3s ease",
    whiteSpace: "nowrap",
  });

  return (
    <header
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 999,
        background: scrolled ? "var(--navbar-bg-scrolled)" : "var(--navbar-bg)",
        backdropFilter: "blur(12px)",
        borderBottom: scrolled
          ? "1px solid var(--navbar-border-scrolled)"
          : "1px solid var(--navbar-border)",
        boxShadow: scrolled ? "var(--navbar-shadow)" : "none",
        padding: "0 2rem",
        height: "80px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "1rem",
        maxWidth: "100vw",
        overflow: "hidden", // ← prevents any child from pushing the header wider than the viewport
        willChange: "background-color, box-shadow",
        transition: reduceMotion
          ? "none"
          : "background-color 0.35s ease, border-bottom 0.35s ease, box-shadow 0.35s ease",
      }}
    >
      {/* === CREST + CLUB NAME === */}
      <NavLink
        to="/"
        style={{
          color: scrolled ? "var(--navbar-ink-scrolled)" : "var(--gold)",
          fontWeight: 900,
          fontSize: "1.7rem",
          letterSpacing: "-0.05em",
          display: "flex",
          alignItems: "center",
          gap: "0.6rem",
          textDecoration: "none",
          transition: reduceMotion ? "none" : "color 0.3s ease",
          flexShrink: 0,
        }}
      >
        <img
          src="/images/crest.png"
          alt="FC Royal crest"
          width={44}
          height={44}
          style={{ display: "block", height: "44px", width: "auto", flexShrink: 0 }}
        />
        <span>WHITE STARTS</span>
      </NavLink>

      {/* === DESKTOP NAV (hidden below 900px via CSS class) === */}
      <nav className="desktop-nav" style={{ display: "flex", gap: "0.5rem", flexShrink: 1, minWidth: 0 }}>
        <NavLink to="/" end style={navStyle}>Home</NavLink>
        <NavLink to="/squad" style={navStyle}>Squad</NavLink>
        <NavLink to="/matches" style={navStyle}>Matches</NavLink>
        <NavLink to="/news" style={navStyle}>News</NavLink>
        <NavLink to="/history" style={navStyle}>History</NavLink>
      </nav>

      {/* === RIGHT CLUSTER: THEME TOGGLE + SHOP + MOBILE MENU BUTTON === */}
      <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexShrink: 0 }}>
        <button
          type="button"
          onClick={cycleTheme}
          aria-label={`Theme: ${THEME_LABEL[themeMode]}. Click to change.`}
          title={`Theme: ${THEME_LABEL[themeMode]}`}
          style={{
            width: "38px",
            height: "38px",
            borderRadius: "0.5rem",
            border: scrolled
              ? "1px solid rgba(10, 31, 68, 0.25)"
              : "1px solid var(--navbar-border)",
            background: scrolled
              ? "rgba(10, 31, 68, 0.08)"
              : "rgba(255, 255, 255, 0.08)",
            color: scrolled ? "var(--navbar-ink-scrolled)" : "var(--navbar-ink)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "1.1rem",
            lineHeight: 1,
            flexShrink: 0,
            transition: reduceMotion
              ? "none"
              : "background 0.3s ease, color 0.3s ease, border-color 0.3s ease",
          }}
        >
          {THEME_ICON[themeMode]}
        </button>

        <div
          className="shop-cta"
          style={{
            background: scrolled ? "var(--royal-blue)" : "var(--gold)",
            borderRadius: "0.5rem",
            padding: "0.3rem 0.5rem",
            flexShrink: 0,
            transition: reduceMotion ? "none" : "background 0.3s ease",
          }}
        >
          <MagneticButton
            onClick={() => window.open("https://shop.example.com", "_blank")}
          >
            <span style={{ color: scrolled ? "var(--gold)" : "var(--royal-blue)" }}>
              Shop
            </span>
          </MagneticButton>
        </div>

        {/* Mobile menu button — shown only below 900px */}
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={toggleMobileMenu}
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenuOpen}
          style={{
            display: "none",
            width: "38px",
            height: "38px",
            borderRadius: "0.5rem",
            border: scrolled
              ? "1px solid rgba(10, 31, 68, 0.25)"
              : "1px solid var(--navbar-border)",
            background: scrolled
              ? "rgba(10, 31, 68, 0.08)"
              : "rgba(255, 255, 255, 0.08)",
            color: scrolled ? "var(--navbar-ink-scrolled)" : "var(--navbar-ink)",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "1.3rem",
            lineHeight: 1,
            flexShrink: 0,
            cursor: "pointer",
          }}
        >
          {mobileMenuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Responsive overrides — desktop nav collapses into the mobile button below 900px */}
      <style>{`
        @media (max-width: 900px) {
          .desktop-nav { display: none !important; }
          .shop-cta { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
        }
        @media (max-width: 480px) {
          header > a > span:last-child { display: none; } /* hide "BLUE EAGLES" text, keep crest */
        }
      `}</style>
    </header>
  );
};