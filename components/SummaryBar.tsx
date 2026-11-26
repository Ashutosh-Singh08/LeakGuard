"use client";

import { AnalysisResult } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

export function SummaryBar({ result }: { result: AnalysisResult }) {
  const critical = result.leaks.filter((l) => l.risk === "critical").length;
  const high = result.leaks.filter((l) => l.risk === "high").length;

  const stats = [
    {
      label: "Annual Leak",
      value: formatCurrency(result.totalLeaked),
      sub: "total charged",
      color: "var(--danger)",
    },
    {
      label: "Recoverable",
      value: formatCurrency(result.potentialSavings),
      sub: "if cancelled now",
      color: "var(--success)",
    },
    {
      label: "Issues Found",
      value: `${result.leaks.length}`,
      sub: `${critical} critical · ${high} high`,
      color: "var(--accent)",
    },
    {
      label: "Transactions",
      value: `${result.totalTransactions}`,
      sub: "analysed",
      color: "var(--purple)",
    },
  ];

  return (
    <section
      aria-label="Analysis summary metrics"
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
        gap: 12,
        marginBottom: 28,
      }}
    >
      {stats.map((s) => (
        <div
          key={s.label}
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: 10,
            padding: "16px 18px",
            position: "relative",
            overflow: "hidden",
          }}
          className="animate-slide-up"
        >
          <div
            aria-hidden="true"
            style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: s.color, opacity: 0.6 }}
          />
          <div
            style={{
              fontSize: 10,
              color: "var(--text-dim)",
              fontFamily: "var(--mono)",
              letterSpacing: "0.08em",
              marginBottom: 6,
              textTransform: "uppercase",
            }}
          >
            {s.label}
          </div>
          <div style={{ fontSize: 24, fontWeight: 700, color: s.color, letterSpacing: "-0.03em", lineHeight: 1 }}>
            {s.value}
          </div>
          <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>{s.sub}</div>
        </div>
      ))}
    </section>
  );
}
