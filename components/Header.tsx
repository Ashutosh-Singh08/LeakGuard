"use client";

import { Settings, Shield } from "lucide-react";

interface HeaderProps {
  onSettings: () => void;
}

export function Header({ onSettings }: HeaderProps) {
  return (
    <header style={{ borderBottom: "1px solid var(--border)" }} className="sticky top-0 z-50">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <div
        style={{ background: "rgba(10,10,15,0.95)", backdropFilter: "blur(12px)" }}
        className="px-6 py-3 flex items-center justify-between max-w-7xl mx-auto"
      >
        <div className="flex items-center gap-3">
          <div className="relative" aria-hidden="true">
            <div
              style={{
                width: 32,
                height: 32,
                background: "var(--accent)",
                borderRadius: 8,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Shield size={16} color="#fff" />
            </div>
            <span
              style={{
                position: "absolute",
                top: -4,
                right: -4,
                width: 8,
                height: 8,
                background: "var(--success)",
                borderRadius: "50%",
                border: "2px solid var(--bg)",
              }}
            />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, letterSpacing: "-0.02em" }}>LeakGuard</div>
            <div
              style={{
                fontSize: 10,
                color: "var(--text-muted)",
                fontFamily: "var(--mono)",
                letterSpacing: "0.08em",
              }}
            >
              FINANCIAL FORENSICS v1.0
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div
            role="status"
            aria-label="Agent status: Online"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "4px 10px",
              background: "var(--success-dim)",
              border: "1px solid rgba(34,197,94,0.2)",
              borderRadius: 6,
              fontSize: 11,
              color: "var(--success)",
            }}
          >
            <span
              aria-hidden="true"
              style={{
                width: 6,
                height: 6,
                background: "var(--success)",
                borderRadius: "50%",
                display: "inline-block",
              }}
              className="animate-pulse-soft"
            />
            Agent Online
          </div>
          <button
            type="button"
            onClick={onSettings}
            aria-label="Open API key settings"
            style={{
              padding: "6px",
              color: "var(--text-muted)",
              borderRadius: 6,
              border: "1px solid var(--border)",
              background: "transparent",
              cursor: "pointer",
            }}
          >
            <Settings size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
