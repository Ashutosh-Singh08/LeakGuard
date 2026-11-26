// lib/csv-parser.ts
import Papa from "papaparse";
import { Transaction } from "./types";

function parseDate(raw: string): string {
  if (!raw) return new Date().toISOString().split("T")[0];
  const cleaned = raw.trim().replace(/\//g, "-");
  const d = new Date(cleaned);
  if (!isNaN(d.getTime())) return d.toISOString().split("T")[0];
  return raw.trim();
}

function parseAmount(raw: string | number): number {
  if (typeof raw === "number") return Math.abs(raw);
  const cleaned = raw.replace(/[^0-9.\-]/g, "");
  return Math.abs(parseFloat(cleaned) || 0);
}

function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID().slice(0, 12);
  }
  return Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6);
}

export function parseCSV(csvText: string): Transaction[] {
  const result = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: true,
  });

  const rows = result.data;
  if (!rows.length) return [];

  const headers = Object.keys(rows[0]).map((h) => h.toLowerCase().trim());

  const dateCol = headers.find((h) =>
    /date|time|txn|transaction/.test(h)
  ) ?? headers[0];

  const descCol = headers.find((h) =>
    /desc|merchant|name|narr|particulars|detail|note|payee|vendor/.test(h)
  ) ?? headers[1];

  const amtCol = headers.find((h) =>
    /amount|amt|debit|credit|sum|value|charge/.test(h)
  ) ?? headers[2];

  const originalHeaders = Object.keys(rows[0]);
  const getKey = (lower: string) =>
    originalHeaders.find((h) => h.toLowerCase().trim() === lower) ?? lower;

  const transactions: Transaction[] = rows
    .map((row: Record<string, string>) => {
      const amount = parseAmount(row[getKey(amtCol)] ?? row[amtCol] ?? "0");
      const description = (row[getKey(descCol)] ?? row[descCol] ?? "Unknown").trim();
      const date = parseDate(row[getKey(dateCol)] ?? row[dateCol] ?? "");

      if (!amount || !description) return null;

      return {
        id: generateId(),
        date,
        description,
        amount,
        category: inferCategory(description),
      } as Transaction;
    })
    .filter(Boolean) as Transaction[];

  return transactions;
}

function inferCategory(desc: string): string {
  const d = desc.toLowerCase();
  if (/netflix|spotify|hulu|disney|prime|youtube|apple.*tv/.test(d)) return "Streaming";
  if (/gym|fitness|planet fitness|anytime fitness/.test(d)) return "Fitness";
  if (/adobe|figma|notion|slack|zoom|dropbox|github|atlassian/.test(d)) return "SaaS";
  if (/aws|azure|gcp|digital ocean|linode|vercel|heroku/.test(d)) return "Cloud";
  if (/insurance|geico|state farm|allstate/.test(d)) return "Insurance";
  if (/amazon|ebay|shopify/.test(d)) return "Shopping";
  if (/uber|lyft|doordash|grubhub|instacart|postmates/.test(d)) return "Delivery";
  if (/phone|att|verizon|t-mobile|sprint|comcast|spectrum/.test(d)) return "Utilities";
  if (/\bbank\b|\bfee\b|service charge|maintenance/.test(d)) return "Bank Fees";
  return "Other";
}
