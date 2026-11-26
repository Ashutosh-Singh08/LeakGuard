"use client";

export function Ticker() {
  const items = [
    "Scanning for silent price hikes",
    "Detecting zombie subscriptions",
    "Identifying dark patterns",
    "Flagging duplicate services",
    "Calculating yearly leak total",
    "Generating dispute templates",
  ];
  const doubled = [...items, ...items];

  return (
    <div
      aria-hidden="true"
      style={{
        background: "var(--surface)",
        borderBottom: "1px solid var(--border)",
        overflow: "hidden",
        padding: "6px 0",
      }}
    >
      <div className="animate-ticker" style={{ display: "flex", gap: 48, whiteSpace: "nowrap" }}>
        {doubled.map((item, i) => (
          <span key={i} style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "var(--mono)" }}>
            • {item}
          </span>
        ))}
      </div>
    </div>
  );
}
