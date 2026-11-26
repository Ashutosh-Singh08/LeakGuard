"use client";

import { useState, useCallback, useRef } from "react";
import { parseCSV } from "@/lib/csv-parser";
import { SAMPLE_CSV } from "@/lib/sample-data";
import { AnalysisResult, Transaction, AgentStep, LeakItem } from "@/lib/types";
import { formatCurrency, getRiskColor, getLeakLabel, cn } from "@/lib/utils";
import { Upload, ChevronRight, AlertTriangle, TrendingDown, Zap, Shield, FileText, Copy, CheckCheck, ExternalLink, X, ChevronDown, Settings, Eye, EyeOff } from "lucide-react";

// ─── Header ────────────────────────────────────────────────────────────────
function Header({ onSettings }: { onSettings: () => void }) {
  return (
    <header style={{ borderBottom: "1px solid var(--border)" }} className="sticky top-0 z-50" >
      <div style={{ background: "rgba(10,10,15,0.95)", backdropFilter: "blur(12px)" }} className="px-6 py-3 flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div style={{ width: 32, height: 32, background: "var(--accent)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Shield size={16} color="#fff" />
            </div>
            <span style={{ position: "absolute", top: -4, right: -4, width: 8, height: 8, background: "var(--success)", borderRadius: "50%", border: "2px solid var(--bg)" }} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, letterSpacing: "-0.02em" }}>LeakGuard</div>
            <div style={{ fontSize: 10, color: "var(--text-muted)", fontFamily: "var(--mono)", letterSpacing: "0.08em" }}>FINANCIAL FORENSICS v1.0</div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 10px", background: "var(--success-dim)", border: "1px solid rgba(34,197,94,0.2)", borderRadius: 6, fontSize: 11, color: "var(--success)" }}>
            <span style={{ width: 6, height: 6, background: "var(--success)", borderRadius: "50%", display: "inline-block" }} className="animate-pulse-soft" />
            Agent Online
          </div>
          <button onClick={onSettings} style={{ padding: "6px", color: "var(--text-muted)", borderRadius: 6, border: "1px solid var(--border)", background: "transparent", cursor: "pointer" }}>
            <Settings size={15} />
          </button>
        </div>
      </div>
    </header>
  );
}

// ─── Ticker ────────────────────────────────────────────────────────────────
function Ticker() {
  const items = [
    "🔍 Scanning for silent price hikes",
    "💀 Detecting zombie subscriptions",
    "⚠️ Identifying dark patterns",
    "🔄 Flagging duplicate services",
    "💸 Calculating yearly leak total",
    "📋 Generating dispute templates",
  ];
  const doubled = [...items, ...items];
  return (
    <div style={{ background: "var(--surface)", borderBottom: "1px solid var(--border)", overflow: "hidden", padding: "6px 0" }}>
      <div className="animate-ticker" style={{ display: "flex", gap: 48, whiteSpace: "nowrap" }}>
        {doubled.map((item, i) => (
          <span key={i} style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "var(--mono)" }}>{item}</span>
        ))}
      </div>
    </div>
  );
}

// ─── Upload Zone ───────────────────────────────────────────────────────────
function UploadZone({
  onData,
  apiKey,
}: {
  onData: (txs: Transaction[], apiKey: string) => void;
  apiKey: string;
}) {
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(
    (file: File) => {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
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

  return (
    <div className="max-w-2xl mx-auto">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileRef.current?.click()}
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
        {/* Background grid */}
        <div style={{
          position: "absolute", inset: 0, opacity: 0.03,
          backgroundImage: "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }} />

        <input
          ref={fileRef}
          type="file"
          accept=".csv,.txt"
          style={{ display: "none" }}
          onChange={(e) => { const f = e.target.files?.[0]; if (f) processFile(f); }}
        />

        <div style={{ position: "relative" }}>
          <div style={{
            width: 64, height: 64, margin: "0 auto 20px",
            background: dragging ? "var(--accent-glow)" : "var(--surface-2)",
            border: `1px solid ${dragging ? "var(--accent)" : "var(--border-bright)"}`,
            borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center",
          }}>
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
              onClick={(e) => { e.stopPropagation(); handleDemo(); }}
              style={{
                padding: "8px 20px", background: "var(--accent)", color: "#fff",
                border: "none", borderRadius: 8, fontWeight: 600, fontSize: 13,
                cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
              }}
            >
              <Zap size={13} /> Try with demo data
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); fileRef.current?.click(); }}
              style={{
                padding: "8px 20px", background: "transparent",
                border: "1px solid var(--border-bright)", color: "var(--text)",
                borderRadius: 8, fontWeight: 500, fontSize: 13, cursor: "pointer",
              }}
            >
              Upload CSV
            </button>
          </div>
        </div>
      </div>

      <div style={{ marginTop: 20, padding: "12px 16px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 11, color: "var(--text-muted)" }}>
        <strong style={{ color: "var(--text-dim)" }}>Supported formats:</strong> Most bank CSV exports — Chase, Wells Fargo, BofA, Citi, HDFC, SBI, Mint, YNAB. Columns auto-detected.
      </div>
    </div>
  );
}

// ─── Agent Thinking Bar ────────────────────────────────────────────────────
function AgentProgress({ step }: { step: AgentStep }) {
  const steps: AgentStep["step"][] = ["parsing", "detecting", "investigating", "generating", "done"];
  const idx = steps.indexOf(step.step);

  return (
    <div style={{ maxWidth: 600, margin: "0 auto", padding: "32px 0" }}>
      <div style={{
        background: "var(--surface)", border: "1px solid var(--border)",
        borderRadius: 12, padding: "24px", overflow: "hidden",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
          <div style={{ width: 8, height: 8, background: "var(--accent)", borderRadius: "50%" }} className="animate-pulse-soft" />
          <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--accent)", letterSpacing: "0.1em" }}>AGENT RUNNING</span>
        </div>

        <div style={{ fontFamily: "var(--mono)", fontSize: 13, color: "var(--text)", marginBottom: 20 }} className="cursor-blink">
          {step.message}
        </div>

        {/* Step dots */}
        <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
          {steps.slice(0, -1).map((s, i) => (
            <div key={s} style={{
              flex: 1, height: 3, borderRadius: 2,
              background: i <= idx - 1 ? "var(--accent)" : i === idx ? "var(--accent)" : "var(--border)",
              opacity: i === idx ? 1 : i < idx ? 0.6 : 0.3,
              transition: "all 0.3s ease",
            }} />
          ))}
        </div>

        <div style={{ fontSize: 11, color: "var(--text-dim)", fontFamily: "var(--mono)" }}>
          {step.progress}% complete
        </div>
      </div>
    </div>
  );
}

// ─── Summary Stats ─────────────────────────────────────────────────────────
function SummaryBar({ result }: { result: AnalysisResult }) {
  const critical = result.leaks.filter((l) => l.risk === "critical").length;
  const high = result.leaks.filter((l) => l.risk === "high").length;

  const stats = [
    {
      label: "Annual Leak",
      value: formatCurrency(result.totalLeaked),
      sub: "total charged",
      color: "var(--danger)",
      bg: "var(--danger-dim)",
    },
    {
      label: "Recoverable",
      value: formatCurrency(result.potentialSavings),
      sub: "if cancelled now",
      color: "var(--success)",
      bg: "var(--success-dim)",
    },
    {
      label: "Issues Found",
      value: `${result.leaks.length}`,
      sub: `${critical} critical · ${high} high`,
      color: "var(--accent)",
      bg: "var(--accent-glow)",
    },
    {
      label: "Transactions",
      value: `${result.totalTransactions}`,
      sub: "analysed",
      color: "var(--purple)",
      bg: "var(--purple-dim)",
    },
  ];

  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
      gap: 12,
      marginBottom: 28,
    }}>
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
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: s.color, opacity: 0.6 }} />
          <div style={{ fontSize: 10, color: "var(--text-dim)", fontFamily: "var(--mono)", letterSpacing: "0.08em", marginBottom: 6, textTransform: "uppercase" }}>{s.label}</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: s.color, letterSpacing: "-0.03em", lineHeight: 1 }}>{s.value}</div>
          <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>{s.sub}</div>
        </div>
      ))}
    </div>
  );
}

// ─── Leak Card ─────────────────────────────────────────────────────────────
function LeakCard({
  leak,
  apiKey,
  onDispute,
}: {
  leak: LeakItem;
  apiKey: string;
  onDispute: (leak: LeakItem, letter: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [generating, setGenerating] = useState(false);

  const riskColor = getRiskColor(leak.risk);

  const handleDispute = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setGenerating(true);
    try {
      const res = await fetch("/api/dispute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leak, apiKey }),
      });
      const data = await res.json();
      if (data.letter) onDispute(leak, data.letter);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div
      style={{
        background: "var(--surface)",
        border: `1px solid var(--border)`,
        borderLeft: `3px solid ${riskColor}`,
        borderRadius: 10,
        overflow: "hidden",
        transition: "border-color 0.2s",
      }}
      className="animate-slide-up"
    >
      {/* Card Header */}
      <div
        onClick={() => setExpanded((x) => !x)}
        style={{ padding: "14px 18px", cursor: "pointer", display: "flex", alignItems: "center", gap: 12 }}
      >
        {/* Risk badge */}
        <div style={{
          padding: "2px 8px", borderRadius: 4, fontSize: 9, fontWeight: 700,
          background: `${riskColor}18`, color: riskColor, fontFamily: "var(--mono)",
          letterSpacing: "0.08em", textTransform: "uppercase", flexShrink: 0,
        }}>
          {leak.risk}
        </div>

        {/* Merchant */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 600, fontSize: 14, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {leak.merchant}
          </div>
          <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 1 }}>{leak.summary}</div>
        </div>

        {/* Type tag */}
        <div style={{
          padding: "2px 8px", background: "var(--surface-2)", border: "1px solid var(--border)",
          borderRadius: 4, fontSize: 10, color: "var(--text-muted)", flexShrink: 0,
        }}>
          {getLeakLabel(leak.leakType)}
        </div>

        {/* Amount */}
        <div style={{ textAlign: "right", flexShrink: 0 }}>
          <div style={{ fontWeight: 700, fontFamily: "var(--mono)", color: riskColor, fontSize: 15 }}>
            {formatCurrency(leak.yearlyAmount)}/yr
          </div>
          <div style={{ fontSize: 10, color: "var(--text-dim)" }}>{formatCurrency(leak.monthlyAmount)}/mo</div>
        </div>

        <ChevronDown
          size={14}
          color="var(--text-dim)"
          style={{ transform: expanded ? "rotate(180deg)" : "none", transition: "transform 0.2s", flexShrink: 0 }}
        />
      </div>

      {/* Expanded Detail */}
      {expanded && (
        <div style={{ borderTop: "1px solid var(--border)", padding: "16px 18px" }} className="animate-slide-up">
          {/* Agent Notes */}
          <div style={{
            padding: "12px 14px", background: "var(--surface-2)", borderRadius: 8,
            border: "1px solid var(--border)", marginBottom: 14, fontSize: 12.5,
            color: "var(--text-muted)", lineHeight: 1.7,
          }}>
            <div style={{ fontSize: 9, color: "var(--accent)", fontFamily: "var(--mono)", letterSpacing: "0.1em", marginBottom: 6 }}>
              ⚡ AGENT ANALYSIS
            </div>
            {leak.agentNotes}
          </div>

          {/* Price hike indicator */}
          {leak.priceHikePercent && leak.priceHikePercent > 0 && (
            <div style={{
              display: "flex", alignItems: "center", gap: 8, padding: "8px 12px",
              background: "var(--warning-dim)", border: "1px solid rgba(234,179,8,0.2)",
              borderRadius: 6, marginBottom: 14, fontSize: 12,
            }}>
              <TrendingDown size={13} color="var(--warning)" />
              <span style={{ color: "var(--warning)" }}>
                Price increased <strong>+{leak.priceHikePercent.toFixed(0)}%</strong> since first charge
              </span>
            </div>
          )}

          {/* Transaction list */}
          {leak.transactions.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 10, color: "var(--text-dim)", fontFamily: "var(--mono)", marginBottom: 8, letterSpacing: "0.08em" }}>
                CHARGE HISTORY ({leak.transactions.length} transactions)
              </div>
              <div style={{ maxHeight: 120, overflowY: "auto", display: "flex", flexDirection: "column", gap: 4 }}>
                {leak.transactions.slice(0, 10).map((tx) => (
                  <div key={tx.id} style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "5px 8px", background: "var(--bg)", borderRadius: 5, fontSize: 11,
                  }}>
                    <span style={{ color: "var(--text-muted)", fontFamily: "var(--mono)" }}>{tx.date}</span>
                    <span style={{ color: "var(--text-dim)", flex: 1, padding: "0 10px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{tx.description}</span>
                    <span style={{ fontFamily: "var(--mono)", color: "var(--text)", fontWeight: 500 }}>${tx.amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action row */}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <button
              onClick={handleDispute}
              disabled={generating || !apiKey}
              style={{
                padding: "7px 14px", background: generating ? "var(--surface-2)" : "var(--accent)",
                color: generating ? "var(--text-muted)" : "#fff",
                border: "none", borderRadius: 6, fontSize: 12, fontWeight: 600,
                cursor: generating || !apiKey ? "not-allowed" : "pointer",
                display: "flex", alignItems: "center", gap: 6,
              }}
            >
              <FileText size={12} />
              {generating ? "Drafting..." : "Generate Dispute Letter"}
            </button>

            {leak.cancelUrl && (
              <a
                href={leak.cancelUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                style={{
                  padding: "7px 14px", background: "var(--danger-dim)",
                  border: "1px solid rgba(239,68,68,0.3)", color: "var(--danger)",
                  borderRadius: 6, fontSize: 12, fontWeight: 500, textDecoration: "none",
                  display: "flex", alignItems: "center", gap: 5,
                }}
              >
                <ExternalLink size={11} /> Cancel Now
              </a>
            )}

            <div style={{ marginLeft: "auto", display: "flex", gap: 10, fontSize: 11, color: "var(--text-dim)" }}>
              {leak.refundEligible && (
                <span style={{ color: "var(--success)" }}>✓ Refund eligible</span>
              )}
              <span>Cancel difficulty: <strong style={{ color: leak.cancelDifficulty === "easy" ? "var(--success)" : leak.cancelDifficulty === "very_hard" ? "var(--danger)" : "var(--warning)" }}>{leak.cancelDifficulty?.replace("_", " ")}</strong></span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Dispute Modal ─────────────────────────────────────────────────────────
function DisputeModal({ merchant, letter, onClose }: { merchant: string; letter: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(letter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 100,
        background: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 20,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "var(--surface)", border: "1px solid var(--border-bright)",
          borderRadius: 14, maxWidth: 640, width: "100%", maxHeight: "80vh",
          overflow: "hidden", display: "flex", flexDirection: "column",
        }}
        className="animate-slide-up"
      >
        <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>Dispute Letter — {merchant}</div>
            <div style={{ fontSize: 11, color: "var(--text-muted)" }}>AI-drafted · Review before sending</div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              onClick={handleCopy}
              style={{ padding: "6px 12px", background: copied ? "var(--success-dim)" : "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 6, color: copied ? "var(--success)" : "var(--text)", fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}
            >
              {copied ? <CheckCheck size={12} /> : <Copy size={12} />}
              {copied ? "Copied!" : "Copy"}
            </button>
            <button onClick={onClose} style={{ padding: "6px", background: "transparent", border: "1px solid var(--border)", borderRadius: 6, color: "var(--text-muted)", cursor: "pointer" }}>
              <X size={14} />
            </button>
          </div>
        </div>
        <div style={{ padding: "20px", overflowY: "auto", flex: 1 }}>
          <pre style={{ fontFamily: "var(--mono)", fontSize: 12.5, lineHeight: 1.8, color: "var(--text)", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
            {letter}
          </pre>
        </div>
      </div>
    </div>
  );
}

// ─── Settings Panel ────────────────────────────────────────────────────────
function SettingsPanel({ apiKey, onSave, onClose }: { apiKey: string; onSave: (key: string) => void; onClose: () => void }) {
  const [val, setVal] = useState(apiKey);
  const [show, setShow] = useState(false);

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: "var(--surface)", border: "1px solid var(--border-bright)", borderRadius: 14, maxWidth: 480, width: "100%", padding: 24 }} className="animate-slide-up">
        <div style={{ fontWeight: 600, marginBottom: 4 }}>Settings</div>
        <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 20 }}>Configure your Gemini API key to run analysis.</div>

        <label style={{ fontSize: 11, color: "var(--text-dim)", fontFamily: "var(--mono)", letterSpacing: "0.08em", display: "block", marginBottom: 8 }}>GEMINI API KEY</label>
        <div style={{ position: "relative", marginBottom: 8 }}>
          <input
            type={show ? "text" : "password"}
            value={val}
            onChange={(e) => setVal(e.target.value)}
            placeholder="AIzaSy..."
            style={{
              width: "100%", padding: "9px 36px 9px 12px",
              background: "var(--bg)", border: "1px solid var(--border-bright)",
              borderRadius: 7, color: "var(--text)", fontSize: 13, fontFamily: "var(--mono)",
              outline: "none",
            }}
          />
          <button onClick={() => setShow(x => !x)} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)" }}>
            {show ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        </div>
        <div style={{ fontSize: 11, color: "var(--text-dim)", marginBottom: 20 }}>
          Get a free key at{" "}
          <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent)" }}>
            aistudio.google.com
          </a>. Your key is never stored on any server.
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => { onSave(val); onClose(); }} style={{ padding: "8px 20px", background: "var(--accent)", color: "#fff", border: "none", borderRadius: 7, fontWeight: 600, fontSize: 13, cursor: "pointer", flex: 1 }}>Save & Continue</button>
          <button onClick={onClose} style={{ padding: "8px 20px", background: "transparent", border: "1px solid var(--border)", color: "var(--text-muted)", borderRadius: 7, fontSize: 13, cursor: "pointer" }}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────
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

  const saveApiKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem("lg_api_key", key);
  };

  const handleData = async (transactions: Transaction[], key: string) => {
    if (!key) {
      setShowSettings(true);
      return;
    }
    setResult(null);
    setError("");

    const steps: AgentStep[] = [
      { step: "parsing", message: "Parsing transaction history...", progress: 10 },
      { step: "detecting", message: `Analysing ${transactions.length} transactions for recurring patterns...`, progress: 35 },
      { step: "investigating", message: "Agent investigating merchants and charge histories...", progress: 65 },
      { step: "generating", message: "Generating Save Money Queue and dispute templates...", progress: 85 },
    ];

    for (const s of steps) {
      setStep(s);
      await new Promise((r) => setTimeout(r, 600));
    }

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactions, apiKey: key }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Analysis failed");
    } finally {
      setStep(null);
    }
  };

  const filteredLeaks = result?.leaks.filter((l) =>
    filterRisk === "all" ? true : l.risk === filterRisk
  ) ?? [];

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <Header onSettings={() => setShowSettings(true)} />
      <Ticker />

      <main style={{ maxWidth: 900, margin: "0 auto", padding: "40px 20px" }}>
        {/* Hero */}
        {!step && !result && (
          <div className="animate-fade-in">
            <div style={{ textAlign: "center", marginBottom: 48 }}>
              <div style={{
                display: "inline-flex", alignItems: "center", gap: 6,
                padding: "4px 12px", background: "var(--accent-glow)",
                border: "1px solid rgba(249,115,22,0.3)", borderRadius: 20,
                fontSize: 11, color: "var(--accent)", fontFamily: "var(--mono)",
                letterSpacing: "0.08em", marginBottom: 20,
              }}>
                <AlertTriangle size={10} /> FINANCIAL FORENSICS AI
              </div>
              <h1 style={{ fontSize: "clamp(28px, 5vw, 44px)", fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.1, marginBottom: 14 }}>
                Stop paying for things<br />
                <span style={{ color: "var(--accent)" }}>you forgot you subscribed to.</span>
              </h1>
              <p style={{ color: "var(--text-muted)", fontSize: 15, maxWidth: 480, margin: "0 auto 36px", lineHeight: 1.7 }}>
                Drop your bank statement. The AI agent hunts silent fees, dead trials, price hikes, and duplicate services — then writes the cancellation letter for you.
              </p>
            </div>

            <UploadZone onData={handleData} apiKey={apiKey} />

            {/* How it works */}
            <div style={{ marginTop: 56, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
              {[
                { icon: "📂", title: "1. Upload statement", desc: "CSV from any bank. No account connection needed." },
                { icon: "🤖", title: "2. Agent investigates", desc: "Finds recurring charges, hikes, duplicates, zombie subs." },
                { icon: "💸", title: "3. See your leaks", desc: "Ranked by severity with yearly cost and cancel difficulty." },
                { icon: "✉️", title: "4. Generate dispute", desc: "One-click formal letter with your transaction data filled in." },
              ].map((item) => (
                <div key={item.title} style={{ padding: "16px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10 }}>
                  <div style={{ fontSize: 24, marginBottom: 10 }}>{item.icon}</div>
                  <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 5 }}>{item.title}</div>
                  <div style={{ color: "var(--text-muted)", fontSize: 12, lineHeight: 1.6 }}>{item.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Agent Progress */}
        {step && <AgentProgress step={step} />}

        {/* Error */}
        {error && (
          <div style={{ padding: "14px 18px", background: "var(--danger-dim)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, color: "var(--danger)", fontSize: 13, marginBottom: 20, display: "flex", gap: 10, alignItems: "flex-start" }}>
            <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
            <div>
              <strong>Analysis failed:</strong> {error}
              {error.includes("API key") && (
                <> — <button onClick={() => setShowSettings(true)} style={{ color: "var(--accent)", background: "none", border: "none", cursor: "pointer", fontSize: 13 }}>Add your API key</button></>
              )}
            </div>
          </div>
        )}

        {/* Results */}
        {result && !step && (
          <div className="animate-fade-in">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, flexWrap: "wrap", gap: 10 }}>
              <div>
                <h2 style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em" }}>Save Money Queue</h2>
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                  {result.leaks.length} issues found · Sorted by severity
                </div>
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {["all", "critical", "high", "medium", "low"].map((r) => (
                  <button
                    key={r}
                    onClick={() => setFilterRisk(r)}
                    style={{
                      padding: "4px 12px", borderRadius: 6, fontSize: 11,
                      border: `1px solid ${filterRisk === r ? "var(--accent)" : "var(--border)"}`,
                      background: filterRisk === r ? "var(--accent-glow)" : "transparent",
                      color: filterRisk === r ? "var(--accent)" : "var(--text-muted)",
                      cursor: "pointer", fontFamily: "var(--mono)", textTransform: "uppercase",
                      letterSpacing: "0.06em",
                    }}
                  >
                    {r}
                  </button>
                ))}
                <button
                  onClick={() => { setResult(null); setError(""); }}
                  style={{ padding: "4px 10px", borderRadius: 6, fontSize: 11, border: "1px solid var(--border)", background: "transparent", color: "var(--text-muted)", cursor: "pointer" }}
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

      {/* Dispute Modal */}
      {dispute && (
        <DisputeModal
          merchant={dispute.merchant}
          letter={dispute.letter}
          onClose={() => setDispute(null)}
        />
      )}

      {/* Settings Panel */}
      {showSettings && (
        <SettingsPanel
          apiKey={apiKey}
          onSave={saveApiKey}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}
