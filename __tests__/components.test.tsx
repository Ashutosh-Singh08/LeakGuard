import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Header } from "@/components/Header";
import { LeakCard } from "@/components/LeakCard";
import { DisputeModal } from "@/components/DisputeModal";
import { SettingsPanel } from "@/components/SettingsPanel";
import { SummaryBar } from "@/components/SummaryBar";
import { UploadZone } from "@/components/UploadZone";
import { AnalysisResult, LeakItem } from "@/lib/types";

const sampleLeak: LeakItem = {
  id: "leak-1",
  merchant: "Adobe Creative Cloud",
  leakType: "price_hike",
  risk: "critical",
  monthlyAmount: 59.99,
  yearlyAmount: 719.88,
  transactions: [{ id: "tx-1", date: "2024-05-10", description: "ADOBE CREATIVE CLOUD", amount: 59.99 }],
  firstSeen: "2024-01-10",
  lastSeen: "2024-06-10",
  priceHikePercent: 9,
  cancelDifficulty: "very_hard",
  refundEligible: true,
  cancelUrl: "https://account.adobe.com/plans",
  summary: "Price hiked from $54.99 to $59.99.",
  agentNotes: "Recurring Creative Cloud subscription with an early-termination fee.",
};

describe("LeakGuard UI Components", () => {
  it("Header renders skip link and accessible settings button", () => {
    const onSettings = vi.fn();
    render(<Header onSettings={onSettings} />);
    expect(screen.getByText("Skip to main content")).toHaveAttribute("href", "#main-content");
    fireEvent.click(screen.getByRole("button", { name: /open api key settings/i }));
    expect(onSettings).toHaveBeenCalledOnce();
  });

  it("UploadZone triggers demo data parsing on button click", () => {
    const onData = vi.fn();
    render(<UploadZone onData={onData} apiKey="test-key" />);
    fireEvent.click(screen.getByRole("button", { name: /try with demo data/i }));
    expect(onData).toHaveBeenCalledOnce();
    const [txs, key] = onData.mock.calls[0];
    expect(txs.length).toBeGreaterThan(50);
    expect(key).toBe("test-key");
  });

  it("SummaryBar displays formatted leak metrics", () => {
    const result: AnalysisResult = {
      totalLeaked: 720,
      potentialSavings: 720,
      leaks: [sampleLeak],
      totalTransactions: 12,
      analysisDate: "2024-07-01T00:00:00Z",
      topRiskMerchants: ["Adobe Creative Cloud"],
    };
    render(<SummaryBar result={result} />);
    expect(screen.getAllByText("$720")).toHaveLength(2);
    expect(screen.getByText("12")).toBeInTheDocument();
  });

  it("LeakCard toggles aria-expanded and shows agent analysis details", () => {
    render(<LeakCard leak={sampleLeak} apiKey="test-key" onDispute={vi.fn()} />);
    const toggle = screen.getByRole("button", { name: /adobe creative cloud/i });
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(/early-termination fee/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /cancel adobe creative cloud/i })).toHaveAttribute(
      "href",
      "https://account.adobe.com/plans"
    );
  });

  it("DisputeModal uses dialog semantics and closes on Escape", () => {
    const onClose = vi.fn();
    render(<DisputeModal merchant="Adobe" letter="SUBJECT: Cancel" onClose={onClose} />);
    expect(screen.getByRole("dialog")).toHaveAttribute("aria-modal", "true");
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("SettingsPanel associates label with input and saves key", () => {
    const onSave = vi.fn();
    const onClose = vi.fn();
    render(<SettingsPanel apiKey="" onSave={onSave} onClose={onClose} />);
    const input = screen.getByLabelText(/gemini api key/i);
    expect(input).toHaveAttribute("type", "password");

    fireEvent.click(screen.getByRole("button", { name: /show api key/i }));
    expect(input).toHaveAttribute("type", "text");

    fireEvent.change(input, { target: { value: "AIza-test-123" } });
    fireEvent.click(screen.getByRole("button", { name: /save & continue/i }));
    expect(onSave).toHaveBeenCalledWith("AIza-test-123");
    expect(onClose).toHaveBeenCalledOnce();
  });
});
