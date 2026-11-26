// lib/utils.ts
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCurrencyFull(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function getRiskColor(risk: string): string {
  switch (risk) {
    case "critical": return "#ef4444";
    case "high": return "#f97316";
    case "medium": return "#eab308";
    case "low": return "#22c55e";
    default: return "#7272a0";
  }
}

export function getRiskBg(risk: string): string {
  switch (risk) {
    case "critical": return "rgba(239,68,68,0.1)";
    case "high": return "rgba(249,115,22,0.1)";
    case "medium": return "rgba(234,179,8,0.1)";
    case "low": return "rgba(34,197,94,0.1)";
    default: return "rgba(114,114,160,0.1)";
  }
}

export function getLeakLabel(type: string): string {
  const labels: Record<string, string> = {
    forgotten_trial: "Dead Trial",
    price_hike: "Price Hike",
    duplicate: "Duplicate",
    zombie_sub: "Zombie Sub",
    dark_pattern: "Dark Pattern",
    recurring_fee: "Hidden Fee",
  };
  return labels[type] ?? type;
}

export function truncate(str: string, n: number): string {
  return str.length > n ? str.slice(0, n - 1) + "…" : str;
}
