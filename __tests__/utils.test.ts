import { describe, expect, it } from "vitest";
import {
  formatCurrency,
  formatCurrencyFull,
  getLeakLabel,
  getRiskBg,
  getRiskColor,
  truncate,
} from "@/lib/utils";

describe("utils", () => {
  it("formats currency values", () => {
    expect(formatCurrency(1234.56)).toBe("$1,235");
    expect(formatCurrencyFull(1234.5)).toBe("$1,234.50");
  });

  it("maps risk levels to expected colors and backgrounds", () => {
    expect(getRiskColor("critical")).toBe("#ef4444");
    expect(getRiskColor("high")).toBe("#f97316");
    expect(getRiskColor("medium")).toBe("#eab308");
    expect(getRiskColor("low")).toBe("#22c55e");
    expect(getRiskColor("unknown")).toBe("#7272a0");

    expect(getRiskBg("critical")).toContain("239,68,68");
    expect(getRiskBg("unknown")).toContain("114,114,160");
  });

  it("maps leak types to human-readable labels", () => {
    expect(getLeakLabel("forgotten_trial")).toBe("Dead Trial");
    expect(getLeakLabel("price_hike")).toBe("Price Hike");
    expect(getLeakLabel("duplicate")).toBe("Duplicate");
    expect(getLeakLabel("zombie_sub")).toBe("Zombie Sub");
    expect(getLeakLabel("dark_pattern")).toBe("Dark Pattern");
    expect(getLeakLabel("recurring_fee")).toBe("Hidden Fee");
    expect(getLeakLabel("custom")).toBe("custom");
  });

  it("truncates long strings cleanly", () => {
    expect(truncate("hello", 10)).toBe("hello");
    expect(truncate("hello world", 6)).toBe("hello…");
  });
});
