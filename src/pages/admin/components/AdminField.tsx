import React from "react";

const labelStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "0.35rem",
  fontSize: "0.72rem",
  color: "var(--text-muted)",
  textTransform: "uppercase",
  letterSpacing: "0.12em",
  fontWeight: 700,
};

const inputStyle: React.CSSProperties = {
  padding: "0.65rem 0.9rem",
  borderRadius: "0.5rem",
  border: "1px solid rgba(255,255,255,0.15)",
  background: "rgba(255,255,255,0.05)",
  color: "var(--text-light)",
  fontSize: "0.95rem",
  fontFamily: "var(--font-body)",
  outline: "none",
  width: "100%",
};

export const AdminTextField: React.FC<{
  label: string;
  value: string | number;
  onChange: (v: string) => void;
  type?: "text" | "number" | "datetime-local" | "date" | "email" | "password";
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
}> = ({ label, value, onChange, type = "text", required, placeholder, disabled }) => (
  <label style={labelStyle}>
    {label}
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      required={required}
      placeholder={placeholder}
      disabled={disabled}
      style={inputStyle}
    />
  </label>
);

export const AdminSelectField: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  disabled?: boolean;
}> = ({ label, value, onChange, options, disabled }) => (
  <label style={labelStyle}>
    {label}
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      style={{ ...inputStyle, cursor: "pointer" }}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value} style={{ background: "var(--royal-blue)", color: "white" }}>
          {o.label}
        </option>
      ))}
    </select>
  </label>
);

export const AdminTextArea: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  disabled?: boolean;
}> = ({ label, value, onChange, rows = 4, disabled }) => (
  <label style={labelStyle}>
    {label}
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      rows={rows}
      disabled={disabled}
      style={{ ...inputStyle, resize: "vertical", minHeight: "80px" }}
    />
  </label>
);

export const AdminButton: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  variant?: "primary" | "secondary" | "danger";
  disabled?: boolean;
  fullWidth?: boolean;
}> = ({ children, onClick, type = "button", variant = "primary", disabled, fullWidth }) => {
  const palette = {
    primary: { bg: "var(--gold)", color: "var(--royal-blue)", border: "none" },
    secondary: { bg: "transparent", color: "var(--text-light)", border: "1px solid rgba(255,255,255,0.2)" },
    danger: { bg: "transparent", color: "#FF6B6B", border: "1px solid rgba(255,107,107,0.4)" },
  }[variant];

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: "0.65rem 1.25rem",
        borderRadius: "0.5rem",
        fontWeight: 800,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        fontSize: "0.78rem",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.5 : 1,
        transition: "opacity 0.15s ease",
        background: palette.bg,
        color: palette.color,
        border: palette.border,
        width: fullWidth ? "100%" : "auto",
      }}
    >
      {children}
    </button>
  );
};