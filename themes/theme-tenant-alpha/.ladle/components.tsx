import type { GlobalProvider } from "@ladle/react";
import "../tokens.css";

export const Provider: GlobalProvider = ({ children }) => (
  <div
    data-brand="tenant-alpha"
    style={{
      minHeight: "100vh",
      padding: "2rem",
      background: "var(--color-background, #f8fafc)",
      color: "var(--color-text, #0f172a)",
      fontFamily: "system-ui, sans-serif",
      display: "flex",
      alignItems: "flex-start",
      gap: "1rem",
    }}
  >
    {children}
  </div>
);
