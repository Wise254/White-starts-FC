import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../lib/auth/useAuth";

export const RequireAdmin: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ padding: "10rem 2rem", textAlign: "center", minHeight: "70vh" }}>
        <p style={{ color: "var(--text-muted)", letterSpacing: "0.15em", textTransform: "uppercase", fontFamily: "var(--font-heading)", fontSize: "0.85rem" }}>
          Checking access…
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};