"use client";

import { useState, useCallback, useRef } from "react";
import { Upload, Zap } from "lucide-react";
import { parseCSV } from "@/lib/csv-parser";
import { SAMPLE_CSV } from "@/lib/sample-data";
import { Transaction } from "@/lib/types";

interface UploadZoneProps {
  onData: (txs: Transaction[], apiKey: string) => void;
  apiKey: string;
}

export function UploadZone({ onData, apiKey }: UploadZoneProps) {
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(
    (file: File) => {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = (e.target?.result as string) ?? "";
        const txs = parseCSV(text);
        onData(txs, apiKey);
      };
      reader.readAsText(file);
    },
    [onData, apiKey]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleDemo = () => {
    setFileName("sample_statement.csv");
    const txs = parseCSV(SAMPLE_CSV);
    onData(txs, apiKey);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fileRef.current?.click();
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload bank statement CSV or TXT file. Press Enter or Space to browse."
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileRef.current?.click()}
        onKeyDown={handleKeyDown}
        style={{
          border: `2px dashed ${dragging ? "var(--accent)" : "var(--border-bright)"}`,
          borderRadius: 12,
          padding: "56px 32px",
          textAlign: "center",
          cursor: "pointer",
          background: dragging ? "var(--accent-glow)" : "var(--surface)",
          transition: "all 0.2s ease",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            opacity: 0.03,
            backgroundImage:
              "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        <input
          ref={fileRef}
          id="csv-upload"
          type="file"
          accept=".csv,.txt"
          aria-label="Choose bank statement CSV or TXT file"
          style={{ display: "none" }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) processFile(f);
          }}
        />

        <div style={{ position: "relative" }}>
          <div
            aria-hidden="true"
            style={{
              width: 64,
              height: 64,
              margin: "0 auto 20px",
              background: dragging ? "var(--accent-glow)" : "var(--surface-2)",
              border: `1px solid ${dragging ? "var(--accent)" : "var(--border-bright)"}`,
              borderRadius: 16,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Upload size={24} color={dragging ? "var(--accent)" : "var(--text-muted)"} />
          </div>

          <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8 }}>
            {fileName || "Drop your bank statement here"}
          </div>
          <div style={{ color: "var(--text-muted)", fontSize: 13, marginBottom: 24 }}>
            CSV or TXT export from any bank or credit card · Your data never leaves your device
          </div>

          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleDemo();
              }}
              style={{
                padding: "8px 20px",
                background: "var(--accent)",
                color: "#fff",
                border: "none",
                borderRadius: 8,
                fontWeight: 600,
                fontSize: 13,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <Zap size={13} aria-hidden="true" /> Try with demo data
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                fileRef.current?.click();
              }}
              style={{
                padding: "8px 20px",
                background: "transparent",
                border: "1px solid var(--border-bright)",
                color: "var(--text)",
                borderRadius: 8,
                fontWeight: 500,
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              Upload CSV
            </button>
          </div>
        </div>
      </div>

      <div
        style={{
          marginTop: 20,
          padding: "12px 16px",
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: 8,
          fontSize: 11,
          color: "var(--text-muted)",
        }}
      >
        <strong style={{ color: "var(--text)" }}>Supported formats:</strong> Most bank CSV exports — Chase, Wells
        Fargo, BofA, Citi, HDFC, SBI, Mint, YNAB. Columns auto-detected.
      </div>
    </div>
  );
}
