import React from "react";

export const Footer: React.FC = () => {
  return (
    <footer style={{ background: "var(--footer-bg)", color: "var(--footer-fg)", padding: "3rem 2rem", marginTop: "4rem" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "2rem" }}>

        <div>
          <h3 style={{ fontWeight: 800, marginBottom: "1rem" }}>⚽ OUR CLUB</h3>
          <p style={{ color: "var(--footer-muted)", fontSize: "0.875rem" }}>
            The official website of White Starts FC.
          </p>
        </div>

        <div>
          <h4 style={{ fontWeight: 600, marginBottom: "1rem" }}>Explore</h4>
          <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: "0.5rem", color: "var(--footer-muted)", fontSize: "0.875rem" }}>
            <li><a href="/squad" style={{ color: "inherit", textDecoration: "none" }}>Squad</a></li>
            <li><a href="/matches" style={{ color: "inherit", textDecoration: "none" }}>Fixtures</a></li>
            <li><a href="/table" style={{ color: "inherit", textDecoration: "none" }}>League Table</a></li>
            <li><a href="https://www.facebook.com/share/g/1HEzjHxe9V/"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "inherit", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "0.5rem" }}
                  >
            <span>Facebook Channel</span>
            </a>
          </li>
          </ul>
        </div>

        <div>
          <h4 style={{ fontWeight: 600, marginBottom: "1rem" }}>Club</h4>
          <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: "0.5rem", color: "var(--footer-muted)", fontSize: "0.875rem" }}>
            <li><a href="/news" style={{ color: "inherit", textDecoration: "none" }}>Latest News</a></li>
            <li><a href="/management" style={{ color: "inherit", textDecoration: "none" }}>Management</a></li>
            <li><a href="/history" style={{ color: "inherit", textDecoration: "none" }}>Club History</a></li>
            <li><a href="/contact" style={{ color: "inherit", textDecoration: "none" }}>Contact Us</a></li>
          </ul>
        </div>

        <div>
          <h4 style={{ fontWeight: 600, marginBottom: "1rem" }}>Legal</h4>
          <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: "0.5rem", color: "var(--footer-muted)", fontSize: "0.875rem" }}>
            <li><a href="/privacy" style={{ color: "inherit", textDecoration: "none" }}>Privacy Policy</a></li>
            <li><a href="/terms" style={{ color: "inherit", textDecoration: "none" }}>Terms of Service</a></li>
            <li><a href="/cookies" style={{ color: "inherit", textDecoration: "none" }}>Cookie Policy</a></li>
          </ul>
        </div>

      </div>

      <div style={{ maxWidth: "1200px", margin: "3rem auto 0", paddingTop: "2rem", borderTop: "1px solid var(--footer-border)", textAlign: "center", color: "var(--footer-muted)", fontSize: "0.875rem" }}>
        © {new Date().getFullYear()} White Starts FC@. All rights reserved.
      </div>
    </footer>
  );
};