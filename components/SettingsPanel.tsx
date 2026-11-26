"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

interface SettingsPanelProps {
  apiKey: string;
  onSave: (key: string) => void;
  onClose: () => void;
}

export function SettingsPanel({ apiKey, onSave, onClose }: SettingsPanelProps) {
  const [val, setVal] = useState(apiKey);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        background: "rgba(0,0,0,0.75)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border-bright)",
          borderRadius: 14,
          maxWidth: 480,
          width: "100%",
          padding: 24,
        }}
        className="animate-slide-up"
      >
        <h2 id="settings-modal-title" style={{ fontWeight: 600, fontSize: 16, marginBottom: 4 }}>
          Settings
        </h2>
        <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 20 }}>
          Configure your Gemini API key to run analysis.
        </div>

        <label
          htmlFor="gemini-api-key"
          style={{
            fontSize: 11,
            color: "var(--text-dim)",
            fontFamily: "var(--mono)",
            letterSpacing: "0.08em",
            display: "block",
            marginBottom: 8,
          }}
        >
          GEMINI API KEY
        </label>
        <div style={{ position: "relative", marginBottom: 8 }}>
          <input
            id="gemini-api-key"
            type={show ? "text" : "password"}
            value={val}
            onChange={(e) => setVal(e.target.value)}
            placeholder="AIzaSy..."
            style={{
              width: "100%",
              padding: "9px 36px 9px 12px",
              background: "var(--bg)",
              border: "1px solid var(--border-bright)",
              borderRadius: 7,
              color: "var(--text)",
              fontSize: 13,
              fontFamily: "var(--mono)",
            }}
          />
          <button
            type="button"
            onClick={() => setShow((x) => !x)}
            aria-label={show ? "Hide API key" : "Show API key"}
            aria-pressed={show}
            style={{
              position: "absolute",
              right: 10,
              top: "50%",
              transform: "translateY(-50%)",
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "var(--text-muted)",
            }}
          >
            {show ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
          </button>
        </div>
        <div style={{ fontSize: 11, color: "var(--text-dim)", marginBottom: 20 }}>
          Get a free key at{" "}
          <a
            href="https://aistudio.google.com/app/apikey"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "var(--accent)" }}
          >
            aistudio.google.com
          </a>
          . Your key is never stored on any server.
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            onClick={() => {
              onSave(val);
              onClose();
            }}
            style={{
              padding: "8px 20px",
              background: "var(--accent)",
              color: "#fff",
              border: "none",
              borderRadius: 7,
              fontWeight: 600,
              fontSize: 13,
              cursor: "pointer",
              flex: 1,
            }}
          >
            Save & Continue
          </button>
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: "8px 20px",
              background: "transparent",
              border: "1px solid var(--border)",
              color: "var(--text-muted)",
              borderRadius: 7,
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
