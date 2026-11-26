"use client";

import { AgentStep } from "@/lib/types";

export function AgentProgress({ step }: { step: AgentStep }) {
  const steps: AgentStep["step"][] = ["parsing", "detecting", "investigating", "generating", "done"];
  const idx = steps.indexOf(step.step);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="AI agent analysis progress"
      style={{ maxWidth: 600, margin: "0 auto", padding: "32px 0" }}
    >
      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: 12,
          padding: "24px",
          overflow: "hidden",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
          <div
            aria-hidden="true"
            style={{ width: 8, height: 8, background: "var(--accent)", borderRadius: "50%" }}
            className="animate-pulse-soft"
          />
          <span
            style={{
              fontFamily: "var(--mono)",
              fontSize: 11,
              color: "var(--accent)",
              letterSpacing: "0.1em",
            }}
          >
            AGENT RUNNING
          </span>
        </div>

        <div
          style={{ fontFamily: "var(--mono)", fontSize: 13, color: "var(--text)", marginBottom: 20 }}
          className="cursor-blink"
        >
          {step.message}
        </div>

        <div
          role="progressbar"
          aria-valuenow={step.progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Analysis ${step.progress}% complete`}
          style={{ display: "flex", gap: 6, marginBottom: 16 }}
        >
          {steps.slice(0, -1).map((s, i) => (
            <div
              key={s}
              style={{
                flex: 1,
                height: 3,
                borderRadius: 2,
                background: i <= idx ? "var(--accent)" : "var(--border)",
                opacity: i === idx ? 1 : i < idx ? 0.6 : 0.3,
                transition: "all 0.3s ease",
              }}
            />
          ))}
        </div>

        <div style={{ fontSize: 11, color: "var(--text-dim)", fontFamily: "var(--mono)" }}>
          {step.progress}% complete
        </div>
      </div>
    </div>
  );
}
