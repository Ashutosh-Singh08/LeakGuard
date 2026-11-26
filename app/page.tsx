"use client";

import { useMemo, useRef, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { AgentProgress } from "@/components/AgentProgress";
import { DisputeModal } from "@/components/DisputeModal";
import { Header } from "@/components/Header";
import { LeakCard } from "@/components/LeakCard";
import { SettingsPanel } from "@/components/SettingsPanel";
import { SummaryBar } from "@/components/SummaryBar";
import { Ticker } from "@/components/Ticker";
import { UploadZone } from "@/components/UploadZone";
import { AgentStep, AnalysisResult, Transaction } from "@/lib/types";

const RISK_FILTERS = ["all", "critical", "high", "medium", "low"] as const;

export default function Home() {
  const [apiKey, setApiKey] = useState(() => {
    if (typeof window !== "undefined") return localStorage.getItem("lg_api_key") ?? "";
    return "";
  });
  const [step, setStep] = useState<AgentStep | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState("");
  const [dispute, setDispute] = useState<{ merchant: string; letter: string } | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [filterRisk, setFilterRisk] = useState<string>("all");
  const abortRef = useRef<AbortController | null>(null);

  const saveApiKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem("lg_api_key", key);
  };

  const handleData = async (transactions: Transaction[], key: string) => {
    if (!key) {
      setShowSettings(true);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setResult(null);
    setError("");

    const steps: AgentStep[] = [
      { step: "parsing", message: "Parsing transaction history...", progress: 10 },
      { step: "detecting", message: `Analysing ${transactions.length} transactions for recurring patterns...`, progress: 35 },
      { step: "investigating", message: "Agent investigating merchants and charge histories...", progress: 65 },
      { step: "generating", message: "Generating Save Money Queue and dispute templates...", progress: 85 },
    ];

    for (const s of steps) {
      if (controller.signal.aborted) return;
      setStep(s);
      await new Promise((r) => setTimeout(r, 400));
    }

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactions, apiKey: key }),
        signal: controller.signal,
      });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || "Analysis failed");
      setResult(data);
    } catch (e: unknown) {
      if (e instanceof Error && e.name === "AbortError") return;
      setError(e instanceof Error ? e.message : "Analysis failed");
    } finally {
      setStep(null);
    }
  };

  const filteredLeaks = useMemo(
    () =>
      result?.leaks.filter((l) => (filterRisk === "all" ? true : l.risk === filterRisk)) ?? [],
    [result, filterRisk]
  );

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <Header onSettings={() => setShowSettings(true)} />
      <Ticker />

      <main id="main-content" style={{ maxWidth: 900, margin: "0 auto", padding: "40px 20px" }}>
        {!step && !result && (
          <div className="animate-fade-in">
            <div style={{ textAlign: "center", marginBottom: 48 }}>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "4px 12px",
                  background: "var(--accent-glow)",
                  border: "1px solid rgba(249,115,22,0.3)",
                  borderRadius: 20,
                  fontSize: 11,
                  color: "var(--accent)",
                  fontFamily: "var(--mono)",
                  letterSpacing: "0.08em",
                  marginBottom: 20,
                }}
              >
                <AlertTriangle size={10} aria-hidden="true" /> FINANCIAL FORENSICS AI
              </div>
              <h1
                style={{
                  fontSize: "clamp(28px, 5vw, 44px)",
                  fontWeight: 800,
                  letterSpacing: "-0.04em",
                  lineHeight: 1.1,
                  marginBottom: 14,
                }}
              >
                Stop paying for things
                <br />
                <span style={{ color: "var(--accent)" }}>you forgot you subscribed to.</span>
              </h1>
              <p
                style={{
                  color: "var(--text-muted)",
                  fontSize: 15,
                  maxWidth: 480,
                  margin: "0 auto 36px",
                  lineHeight: 1.7,
                }}
              >
                Drop your bank statement. The AI agent hunts silent fees, dead trials, price hikes, and duplicate
                services — then writes the cancellation letter for you.
              </p>
            </div>

            <UploadZone onData={handleData} apiKey={apiKey} />

            <section
              aria-label="How LeakGuard works"
              style={{
                marginTop: 56,
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: 16,
              }}
            >
              {[
                { icon: "📂", title: "1. Upload statement", desc: "CSV from any bank. No account connection needed." },
                { icon: "🤖", title: "2. Agent investigates", desc: "Finds recurring charges, hikes, duplicates, zombie subs." },
                { icon: "💸", title: "3. See your leaks", desc: "Ranked by severity with yearly cost and cancel difficulty." },
                { icon: "✉️", title: "4. Generate dispute", desc: "One-click formal letter with your transaction data filled in." },
              ].map((item) => (
                <div
                  key={item.title}
                  style={{
                    padding: "16px",
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: 10,
                  }}
                >
                  <div aria-hidden="true" style={{ fontSize: 24, marginBottom: 10 }}>
                    {item.icon}
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 5 }}>{item.title}</div>
                  <div style={{ color: "var(--text-muted)", fontSize: 12, lineHeight: 1.6 }}>{item.desc}</div>
                </div>
              ))}
            </section>
          </div>
        )}

        {step && <AgentProgress step={step} />}

        {error && (
          <div
            role="alert"
            style={{
              padding: "14px 18px",
              background: "var(--danger-dim)",
              border: "1px solid rgba(239,68,68,0.3)",
              borderRadius: 8,
              color: "var(--danger)",
              fontSize: 13,
              marginBottom: 20,
              display: "flex",
              gap: 10,
              alignItems: "flex-start",
            }}
          >
            <AlertTriangle size={15} aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }} />
            <div>
              <strong>Analysis failed:</strong> {error}
              {error.includes("API key") && (
                <>
                  {" "}
                  —{" "}
                  <button
                    type="button"
                    onClick={() => setShowSettings(true)}
                    style={{
                      color: "var(--accent)",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      fontSize: 13,
                      textDecoration: "underline",
                    }}
                  >
                    Add your API key
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {result && !step && (
          <div className="animate-fade-in">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 20,
                flexWrap: "wrap",
                gap: 10,
              }}
            >
              <div>
                <h2 style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em" }}>Save Money Queue</h2>
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                  {result.leaks.length} issues found · Sorted by severity
                </div>
              </div>
              <div role="group" aria-label="Filter leaks by risk level" style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {RISK_FILTERS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={filterRisk === r}
                    onClick={() => setFilterRisk(r)}
                    style={{
                      padding: "4px 12px",
                      borderRadius: 6,
                      fontSize: 11,
                      border: `1px solid ${filterRisk === r ? "var(--accent)" : "var(--border)"}`,
                      background: filterRisk === r ? "var(--accent-glow)" : "transparent",
                      color: filterRisk === r ? "var(--accent)" : "var(--text-muted)",
                      cursor: "pointer",
                      fontFamily: "var(--mono)",
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                    }}
                  >
                    {r}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setResult(null);
                    setError("");
                  }}
                  style={{
                    padding: "4px 10px",
                    borderRadius: 6,
                    fontSize: 11,
                    border: "1px solid var(--border)",
                    background: "transparent",
                    color: "var(--text-muted)",
                    cursor: "pointer",
                  }}
                >
                  ↩ New scan
                </button>
              </div>
            </div>

            <SummaryBar result={result} />

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {filteredLeaks.map((leak) => (
                <LeakCard
                  key={leak.id}
                  leak={leak}
                  apiKey={apiKey}
                  onDispute={(l, letter) => setDispute({ merchant: l.merchant, letter })}
                />
              ))}
              {filteredLeaks.length === 0 && (
                <div style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)", fontSize: 13 }}>
                  No {filterRisk} risk issues found.
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {dispute && (
        <DisputeModal merchant={dispute.merchant} letter={dispute.letter} onClose={() => setDispute(null)} />
      )}

      {showSettings && (
        <SettingsPanel apiKey={apiKey} onSave={saveApiKey} onClose={() => setShowSettings(false)} />
      )}
    </div>
  );
}
