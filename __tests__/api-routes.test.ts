import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mockGenerateContent = vi.fn();

vi.mock("@google/generative-ai", () => ({
  GoogleGenerativeAI: vi.fn().mockImplementation(function () {
    return {
      getGenerativeModel: vi.fn().mockReturnValue({
        generateContent: mockGenerateContent,
      }),
    };
  }),
}));

import { POST as analyzePOST } from "@/app/api/analyze/route";
import { POST as disputePOST } from "@/app/api/dispute/route";

function makeRequest(url: string, body: unknown): NextRequest {
  return new NextRequest(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("API Routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    delete process.env.GEMINI_API_KEY;
  });

  it("POST /api/analyze returns 400 when transactions are missing", async () => {
    const res = await analyzePOST(makeRequest("http://localhost/api/analyze", { transactions: [], apiKey: "k" }));
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toMatch(/No transactions/i);
  });

  it("POST /api/analyze returns 400 when API key is missing", async () => {
    const res = await analyzePOST(
      makeRequest("http://localhost/api/analyze", {
        transactions: [{ id: "t1", date: "2024-01-01", description: "NETFLIX", amount: 15.99 }],
      })
    );
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toMatch(/API key/i);
  });

  it("POST /api/analyze parses Gemini JSON and computes totals", async () => {
    mockGenerateContent.mockResolvedValueOnce({
      response: {
        text: () =>
          JSON.stringify([
            {
              merchant: "Netflix",
              leakType: "price_hike",
              risk: "critical",
              monthlyAmount: 22.99,
              yearlyAmount: 275.88,
              firstSeen: "2024-01-05",
              lastSeen: "2024-06-05",
              transactionIds: ["t1", "t2"],
              priceHikePercent: 43.8,
              cancelDifficulty: "easy",
              refundEligible: false,
              cancelUrl: "https://netflix.com/cancelplan",
              summary: "Price jumped from $15.99 to $22.99.",
              agentNotes: "Recurring streaming charge with a 44% price hike.",
            },
          ]),
      },
    });

    const res = await analyzePOST(
      makeRequest("http://localhost/api/analyze", {
        apiKey: "test-key",
        transactions: [
          { id: "t1", date: "2024-01-05", description: "NETFLIX.COM", amount: 15.99 },
          { id: "t2", date: "2024-06-05", description: "NETFLIX.COM", amount: 22.99 },
        ],
      })
    );

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.totalTransactions).toBe(2);
    expect(data.totalLeaked).toBeCloseTo(275.88);
    expect(data.potentialSavings).toBeCloseTo(275.88);
    expect(data.leaks).toHaveLength(1);
    expect(data.leaks[0].merchant).toBe("Netflix");
    expect(data.leaks[0].transactions).toHaveLength(2);
  });

  it("POST /api/analyze returns 500 if model returns invalid JSON", async () => {
    mockGenerateContent.mockResolvedValueOnce({
      response: { text: () => "not valid json at all" },
    });

    const res = await analyzePOST(
      makeRequest("http://localhost/api/analyze", {
        apiKey: "test-key",
        transactions: [{ id: "t1", date: "2024-01-05", description: "NETFLIX", amount: 15.99 }],
      })
    );
    expect(res.status).toBe(500);
  });

  it("POST /api/dispute returns 400 without API key and 200 with generated letter", async () => {
    const leak = {
      id: "l1",
      merchant: "Adobe",
      leakType: "dark_pattern",
      risk: "critical",
      monthlyAmount: 54.99,
      yearlyAmount: 659.88,
      transactions: [{ id: "t1", date: "2024-01-10", description: "ADOBE", amount: 54.99 }],
      firstSeen: "2024-01-10",
      lastSeen: "2024-06-10",
      refundEligible: true,
      summary: "Early termination fee trap",
      agentNotes: "Hard to cancel",
    };

    const badRes = await disputePOST(makeRequest("http://localhost/api/dispute", { leak }));
    expect(badRes.status).toBe(400);

    mockGenerateContent.mockResolvedValueOnce({
      response: { text: () => "SUBJECT: Cancellation Request\n\nPlease cancel my account." },
    });

    const okRes = await disputePOST(makeRequest("http://localhost/api/dispute", { leak, apiKey: "test-key" }));
    expect(okRes.status).toBe(200);
    const data = await okRes.json();
    expect(data.letter).toContain("SUBJECT: Cancellation Request");
  });
});
