"use client";

import { useState } from "react";
import { ChevronDown, ExternalLink, FileText, TrendingDown } from "lucide-react";
import { LeakItem } from "@/lib/types";
import { formatCurrency, getLeakLabel, getRiskColor } from "@/lib/utils";

interface LeakCardProps {
  leak: LeakItem;
  apiKey: string;
  onDispute: (leak: LeakItem, letter: string) => void;
}

export function LeakCard({ leak, apiKey, onDispute }: LeakCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [disputeError, setDisputeError] = useState("");

  const riskColor = getRiskColor(leak.risk);
  const panelId = `leak-details-${leak.id}`;

  const handleDispute = async () => {
    setGenerating(true);
    setDisputeError("");
    try {
      const res = await fetch("/api/dispute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leak, apiKey }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to generate dispute letter");
      }
      if (data.letter) onDispute(leak, data.letter);
    } catch (err) {
      setDisputeError(err instanceof Error ? err.message : "Failed to generate dispute letter");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <article
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderLeft: `3px solid ${riskColor}`,
        borderRadius: 10,
        overflow: "hidden",
        transition: "border-color 0.2s",
      }}
      className="animate-slide-up"
    >
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => setExpanded((x) => !x)}
        style={{
          width: "100%",
          padding: "14px 18px",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: 12,
          background: "transparent",
          border: "none",
          color: "inherit",
          textAlign: "left",
        }}
      >
        <span
          style={{
            padding: "2px 8px",
            borderRadius: 4,
            fontSize: 9,
            fontWeight: 700,
            background: `${riskColor}18`,
            color: riskColor,
            fontFamily: "var(--mono)",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            flexShrink: 0,
          }}
        >
          {leak.risk}
        </span>

        <span style={{ flex: 1, minWidth: 0 }}>
          <span
            style={{
              display: "block",
              fontWeight: 600,
              fontSize: 14,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {leak.merchant}
          </span>
          <span style={{ display: "block", fontSize: 11, color: "var(--text-muted)", marginTop: 1 }}>
            {leak.summary}
          </span>
        </span>

        <span
          style={{
            padding: "2px 8px",
            background: "var(--surface-2)",
            border: "1px solid var(--border)",
            borderRadius: 4,
            fontSize: 10,
            color: "var(--text-muted)",
            flexShrink: 0,
          }}
        >
          {getLeakLabel(leak.leakType)}
        </span>

        <span style={{ textAlign: "right", flexShrink: 0 }}>
          <span
            style={{
              display: "block",
              fontWeight: 700,
              fontFamily: "var(--mono)",
              color: riskColor,
              fontSize: 15,
            }}
          >
            {formatCurrency(leak.yearlyAmount)}/yr
          </span>
          <span style={{ display: "block", fontSize: 10, color: "var(--text-dim)" }}>
            {formatCurrency(leak.monthlyAmount)}/mo
          </span>
        </span>

        <ChevronDown
          size={14}
          color="var(--text-dim)"
          aria-hidden="true"
          style={{ transform: expanded ? "rotate(180deg)" : "none", transition: "transform 0.2s", flexShrink: 0 }}
        />
      </button>

      {expanded && (
        <div
          id={panelId}
          style={{ borderTop: "1px solid var(--border)", padding: "16px 18px" }}
          className="animate-slide-up"
        >
          <div
            style={{
              padding: "12px 14px",
              background: "var(--surface-2)",
              borderRadius: 8,
              border: "1px solid var(--border)",
              marginBottom: 14,
              fontSize: 12.5,
              color: "var(--text-muted)",
              lineHeight: 1.7,
            }}
          >
            <div
              style={{
                fontSize: 9,
                color: "var(--accent)",
                fontFamily: "var(--mono)",
                letterSpacing: "0.1em",
                marginBottom: 6,
              }}
            >
              ⚡ AGENT ANALYSIS
            </div>
            {leak.agentNotes}
          </div>

          {leak.priceHikePercent && leak.priceHikePercent > 0 && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "8px 12px",
                background: "var(--warning-dim)",
                border: "1px solid rgba(234,179,8,0.2)",
                borderRadius: 6,
                marginBottom: 14,
                fontSize: 12,
              }}
            >
              <TrendingDown size={13} color="var(--warning)" aria-hidden="true" />
              <span style={{ color: "var(--warning)" }}>
                Price increased <strong>+{leak.priceHikePercent.toFixed(0)}%</strong> since first charge
              </span>
            </div>
          )}

          {leak.transactions.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <div
                style={{
                  fontSize: 10,
                  color: "var(--text-dim)",
                  fontFamily: "var(--mono)",
                  marginBottom: 8,
                  letterSpacing: "0.08em",
                }}
              >
                CHARGE HISTORY ({leak.transactions.length} transactions)
              </div>
              <div style={{ maxHeight: 120, overflowY: "auto", display: "flex", flexDirection: "column", gap: 4 }}>
                {leak.transactions.slice(0, 10).map((tx) => (
                  <div
                    key={tx.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "5px 8px",
                      background: "var(--bg)",
                      borderRadius: 5,
                      fontSize: 11,
                    }}
                  >
                    <span style={{ color: "var(--text-muted)", fontFamily: "var(--mono)" }}>{tx.date}</span>
                    <span
                      style={{
                        color: "var(--text-dim)",
                        flex: 1,
                        padding: "0 10px",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {tx.description}
                    </span>
                    <span style={{ fontFamily: "var(--mono)", color: "var(--text)", fontWeight: 500 }}>
                      ${tx.amount.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {disputeError && (
            <div role="alert" style={{ color: "var(--danger)", fontSize: 12, marginBottom: 10 }}>
              {disputeError}
            </div>
          )}

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <button
              type="button"
              onClick={handleDispute}
              disabled={generating || !apiKey}
              style={{
                padding: "7px 14px",
                background: generating ? "var(--surface-2)" : "var(--accent)",
                color: generating ? "var(--text-muted)" : "#fff",
                border: "none",
                borderRadius: 6,
                fontSize: 12,
                fontWeight: 600,
                cursor: generating || !apiKey ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <FileText size={12} aria-hidden="true" />
              {generating ? "Drafting..." : "Generate Dispute Letter"}
            </button>

            {leak.cancelUrl && (
              <a
                href={leak.cancelUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Cancel ${leak.merchant} (opens in new tab)`}
                style={{
                  padding: "7px 14px",
                  background: "var(--danger-dim)",
                  border: "1px solid rgba(239,68,68,0.3)",
                  color: "var(--danger)",
                  borderRadius: 6,
                  fontSize: 12,
                  fontWeight: 500,
                  textDecoration: "none",
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                }}
              >
                <ExternalLink size={11} aria-hidden="true" /> Cancel Now
              </a>
            )}

            <div style={{ marginLeft: "auto", display: "flex", gap: 10, fontSize: 11, color: "var(--text-dim)" }}>
              {leak.refundEligible && <span style={{ color: "var(--success)" }}>✓ Refund eligible</span>}
              <span>
                Cancel difficulty:{" "}
                <strong
                  style={{
                    color:
                      leak.cancelDifficulty === "easy"
                        ? "var(--success)"
                        : leak.cancelDifficulty === "very_hard"
                        ? "var(--danger)"
                        : "var(--warning)",
                  }}
                >
                  {leak.cancelDifficulty?.replace("_", " ")}
                </strong>
              </span>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
