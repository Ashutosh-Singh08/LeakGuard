// app/api/dispute/route.ts
import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { LeakItem } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const { leak, apiKey } = await req.json() as { leak: LeakItem; apiKey?: string };
    
    const key = apiKey || process.env.GEMINI_API_KEY;
    if (!key) {
      return NextResponse.json({ error: "No API key." }, { status: 400 });
    }

    const genAI = new GoogleGenerativeAI(key);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const transactions = leak.transactions
      .map((t) => `  - ${t.date}: $${t.amount.toFixed(2)} (${t.description})`)
      .join("\n");

    const prompt = `Write a formal but firm cancellation/dispute letter for this subscription issue.

Merchant: ${leak.merchant}
Issue: ${leak.leakType} - ${leak.summary}
Charges: 
${transactions}
Total charged: $${leak.yearlyAmount.toFixed(2)}
Refund eligible: ${leak.refundEligible}

Requirements:
- Professional but assertive tone (not aggressive)
- Reference specific transaction dates and amounts from above
- Cite relevant consumer protection rights (be general, not jurisdiction-specific)
- Request: account cancellation + refund of last ${leak.refundEligible ? "3 months" : "1 month"} charges
- Include subject line at the top formatted as "SUBJECT: ..."
- 3-4 paragraphs max
- End with "Sincerely, [Your Name]"
- Do NOT include any placeholder brackets except [Your Name], [Your Account Email], [Date]

Write the letter now:`;

    const result = await model.generateContent(prompt);
    const letter = result.response.text().trim();

    return NextResponse.json({ letter });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to generate letter";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
