// app/api/analyze/route.ts
import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { Transaction, LeakItem, AnalysisResult, LeakType, TransactionRisk } from "@/lib/types";

const SYSTEM_PROMPT = `You are LeakGuard, a financial forensics AI agent. You receive a list of bank transactions and must identify money leaks. 

Your job:
1. Find ALL recurring charges (subscriptions, memberships, fees)
2. Detect price hikes (same merchant, increasing amount over time)
3. Flag duplicate services (e.g., both Dropbox AND Google Drive)
4. Identify zombie subscriptions (charged but likely unused)
5. Spot dark patterns (hard to cancel, buried fees)

For each leak found, return a JSON array. Each item:
{
  "merchant": "clean merchant name",
  "leakType": one of: "forgotten_trial" | "price_hike" | "duplicate" | "zombie_sub" | "dark_pattern" | "recurring_fee",
  "risk": one of: "critical" | "high" | "medium" | "low",
  "monthlyAmount": number (average monthly cost),
  "yearlyAmount": number (total yearly cost),
  "firstSeen": "YYYY-MM-DD",
  "lastSeen": "YYYY-MM-DD",
  "transactionIds": ["id1","id2"],
  "priceHikePercent": number or null,
  "cancelDifficulty": "easy"|"medium"|"hard"|"very_hard",
  "refundEligible": boolean,
  "cancelUrl": "url or null",
  "summary": "one sentence plain-English description of the problem",
  "agentNotes": "2-3 sentences: what this is, why it's risky, what to do"
}

Rules:
- risk=critical if >$50/yr wasted, high if $20-50, medium $5-20, low <$5
- If a merchant appears with increasing amounts, flag as price_hike and set priceHikePercent
- If two services serve the same purpose (Dropbox+Drive, Netflix+Hulu), flag both as duplicate
- For zombie_sub: services that exist but user likely forgot (Coursera, unused gym, old cloud services)
- agentNotes must be specific to THIS merchant, not generic
- cancelUrl: provide real known cancellation URLs when known

Return ONLY a valid JSON array, no markdown, no explanation.`;

function groupByMerchant(transactions: Transaction[]): Record<string, Transaction[]> {
  const groups: Record<string, Transaction[]> = {};
  
  for (const tx of transactions) {
    const key = normalizeMerchant(tx.description);
    if (!groups[key]) groups[key] = [];
    groups[key].push(tx);
  }
  
  return groups;
}

function normalizeMerchant(desc: string): string {
  return desc
    .toLowerCase()
    .replace(/[0-9]{4,}/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 40);
}

function generateId(): string {
  return Math.random().toString(36).slice(2, 10);
}

export async function POST(req: NextRequest) {
  try {
    const { transactions, apiKey } = await req.json() as {
      transactions: Transaction[];
      apiKey?: string;
    };

    if (!transactions?.length) {
      return NextResponse.json({ error: "No transactions provided" }, { status: 400 });
    }

    const key = apiKey || process.env.GEMINI_API_KEY;
    if (!key) {
      return NextResponse.json({ error: "No API key. Set GEMINI_API_KEY or provide one in settings." }, { status: 400 });
    }

    // Build transaction summary for the prompt
    const groups = groupByMerchant(transactions);
    const summary = Object.entries(groups)
      .filter(([, txs]) => txs.length >= 1)
      .map(([merchant, txs]) => {
        const amounts = txs.map((t) => t.amount).sort((a, b) => a - b);
        const dates = txs.map((t) => t.date).sort();
        return {
          merchant,
          occurrences: txs.length,
          amounts,
          totalSpent: amounts.reduce((s, a) => s + a, 0),
          firstSeen: dates[0],
          lastSeen: dates[dates.length - 1],
          rawDescriptions: [...new Set(txs.map((t) => t.description))].slice(0, 3),
          transactionIds: txs.map((t) => t.id),
        };
      });

    const prompt = `Analyze these ${transactions.length} bank transactions across ${Object.keys(groups).length} merchants. Find money leaks:\n\n${JSON.stringify(summary, null, 2)}`;

    const genAI = new GoogleGenerativeAI(key);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction: SYSTEM_PROMPT,
    });

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    // Extract JSON from response
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error("Agent returned invalid JSON");
    }

    const rawLeaks = JSON.parse(jsonMatch[0]) as Array<Record<string, unknown>>;

    // Enrich leaks with full transaction objects
    const leaks: LeakItem[] = rawLeaks.map((raw) => {
      const txIds = (raw.transactionIds as string[]) || [];
      const matchedTxs = transactions.filter((t) => txIds.includes(t.id));

      // Build price history if applicable
      const priceHistory = matchedTxs
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((t) => ({ date: t.date, amount: t.amount }));

      return {
        id: generateId(),
        merchant: raw.merchant as string,
        leakType: raw.leakType as LeakType,
        risk: raw.risk as TransactionRisk,
        monthlyAmount: Number(raw.monthlyAmount) || 0,
        yearlyAmount: Number(raw.yearlyAmount) || 0,
        transactions: matchedTxs,
        firstSeen: raw.firstSeen as string,
        lastSeen: raw.lastSeen as string,
        priceHistory,
        priceHikePercent: raw.priceHikePercent as number | undefined,
        cancelUrl: raw.cancelUrl as string | undefined,
        cancelDifficulty: raw.cancelDifficulty as LeakItem["cancelDifficulty"],
        refundEligible: Boolean(raw.refundEligible),
        summary: raw.summary as string,
        agentNotes: raw.agentNotes as string,
      };
    });

    // Sort by yearly amount descending
    leaks.sort((a, b) => b.yearlyAmount - a.yearlyAmount);

    const totalLeaked = leaks.reduce((s, l) => s + l.yearlyAmount, 0);
    const potentialSavings = leaks
      .filter((l) => l.risk === "critical" || l.risk === "high")
      .reduce((s, l) => s + l.yearlyAmount, 0);

    const analysisResult: AnalysisResult = {
      totalLeaked,
      potentialSavings,
      leaks,
      totalTransactions: transactions.length,
      analysisDate: new Date().toISOString(),
      topRiskMerchants: leaks
        .filter((l) => l.risk === "critical" || l.risk === "high")
        .slice(0, 3)
        .map((l) => l.merchant),
    };

    return NextResponse.json(analysisResult);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Analysis failed";
    console.error("[analyze]", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
