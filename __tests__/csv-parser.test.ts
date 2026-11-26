import { describe, expect, it } from "vitest";
import { parseCSV } from "@/lib/csv-parser";
import { SAMPLE_CSV } from "@/lib/sample-data";

describe("parseCSV", () => {
  it("parses standard bank CSV rows and infers categories", () => {
    const csv = [
      "Date,Description,Amount",
      "2024-01-05,NETFLIX.COM 12345,15.99",
      "2024-01-10,ADOBE CREATIVE CLOUD,54.99",
      "2024-01-25,PLANET FITNESS 1234,24.99",
      "2024-01-28,MONTHLY BANK MAINTENANCE FEE,12.00",
    ].join("\n");

    const txs = parseCSV(csv);
    expect(txs).toHaveLength(4);
    expect(txs[0]).toMatchObject({
      date: "2024-01-05",
      description: "NETFLIX.COM 12345",
      amount: 15.99,
      category: "Streaming",
    });
    expect(txs[1].category).toBe("SaaS");
    expect(txs[2].category).toBe("Fitness");
    expect(txs[3].category).toBe("Bank Fees");
  });

  it("handles flexible column headers and currency/negative amounts", () => {
    const csv = [
      "Txn Date,Particulars,Debit",
      "2024/03/01,SPOTIFY USA,-$9.99",
      "2024/03/05,LOCAL COFFEE SHOP,\"$4.50\"",
    ].join("\n");

    const txs = parseCSV(csv);
    expect(txs).toHaveLength(2);
    expect(txs[0].amount).toBe(9.99);
    expect(txs[0].category).toBe("Streaming");
    expect(txs[1].amount).toBe(4.5);
    expect(txs[1].category).toBe("Other");
  });

  it("skips rows with zero or missing amounts and returns empty array for empty CSV", () => {
    expect(parseCSV("")).toEqual([]);
    const csv = [
      "Date,Description,Amount",
      "2024-01-01,VALID CHARGE,10.00",
      "2024-01-02,ZERO CHARGE,0",
    ].join("\n");

    const txs = parseCSV(csv);
    expect(txs).toHaveLength(1);
    expect(txs[0].description).toBe("VALID CHARGE");
  });

  it("parses the bundled SAMPLE_CSV cleanly", () => {
    const txs = parseCSV(SAMPLE_CSV);
    expect(txs.length).toBeGreaterThan(50);
    expect(txs.every((t) => t.id && t.date && t.description && t.amount > 0)).toBe(true);
  });
});
