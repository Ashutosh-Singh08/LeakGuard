"use client";

import { useEffect, useState } from "react";
import { CheckCheck, Copy, X } from "lucide-react";

interface DisputeModalProps {
  merchant: string;
  letter: string;
  onClose: () => void;
}

export function DisputeModal({ merchant, letter, onClose }: DisputeModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(letter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dispute-modal-title"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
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
          maxWidth: 640,
          width: "100%",
          maxHeight: "80vh",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
        className="animate-slide-up"
      >
        <div
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid var(--border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <h2 id="dispute-modal-title" style={{ fontWeight: 600, fontSize: 14 }}>
              Dispute Letter — {merchant}
            </h2>
            <div style={{ fontSize: 11, color: "var(--text-muted)" }}>AI-drafted · Review before sending</div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              onClick={handleCopy}
              aria-live="polite"
              style={{
                padding: "6px 12px",
                background: copied ? "var(--success-dim)" : "var(--surface-2)",
                border: "1px solid var(--border)",
                borderRadius: 6,
                color: copied ? "var(--success)" : "var(--text)",
                fontSize: 12,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 5,
              }}
            >
              {copied ? <CheckCheck size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
              {copied ? "Copied!" : "Copy"}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dispute letter modal"
              style={{
                padding: "6px",
                background: "transparent",
                border: "1px solid var(--border)",
                borderRadius: 6,
                color: "var(--text-muted)",
                cursor: "pointer",
              }}
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
        <div style={{ padding: "20px", overflowY: "auto", flex: 1 }}>
          <pre
            style={{
              fontFamily: "var(--mono)",
              fontSize: 12.5,
              lineHeight: 1.8,
              color: "var(--text)",
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
            }}
          >
            {letter}
          </pre>
        </div>
      </div>
    </div>
  );
}
