// server/src/services/aiReportService.ts
import OpenAI from "openai";
import prisma from "../config/db.js";

export const generateMonthlyAIReport = async (userId: string, month: number, year: number) => {
  const apiKey = process.env.NVIDIA_API_KEY;
  if (!apiKey) {
    throw new Error("NVIDIA_API_KEY is missing in environment variables.");
  }

  const openai = new OpenAI({
    apiKey,
    baseURL: "https://integrate.api.nvidia.com/v1",
  });

  // Fetch user transactions for the given month and year
  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0, 23, 59, 59);

  const transactions = await prisma.transaction.findMany({
    where: {
      userId,
      transactionDate: {
        gte: startDate,
        lte: endDate,
      },
    },
  });

  if (transactions.length === 0) {
    throw new Error("No transactions found for the specified month.");
  }

  const totalSpent = transactions
    .filter((t) => t.type === "DEBIT")
    .reduce((sum, t) => sum + t.amount, 0);

  const unnecessarySpent = transactions
    .filter((t) => t.type === "DEBIT" && t.isUnnecessary)
    .reduce((sum, t) => sum + t.amount, 0);

  const prompt = `
Analyze this monthly transaction summary and generate a detailed financial report:
- Total Debits: ₹${totalSpent}
- Total Discretionary/Unnecessary Debits (Money Leaks): ₹${unnecessarySpent}
- Total Transaction Count: ${transactions.length}
- Sample Transactions: ${JSON.stringify(
    transactions.slice(0, 15).map((t) => ({
      merchant: t.cleanMerchant,
      category: t.category,
      amount: t.amount,
      isUnnecessary: t.isUnnecessary,
    }))
  )}

Return strictly a JSON object with:
1. "moneyLeakScore": A float (0 to 100) indicating severity of unnecessary spending (higher = more leaks).
2. "financialHealthScore": A float (0 to 100) assessing overall financial discipline (higher = healthier).
3. "predictedNextMonth": Projected spending for next month based on current trends.
4. "insightsSummary": An object containing:
   - "topLeakCategory": The category with the most unnecessary spending.
   - "keyAdvice": Array of 3 actionable financial advice strings.
   - "summaryText": A short human-friendly summary paragraph.

Respond ONLY with valid JSON. No markdown blocks.
`;

  const response = await openai.chat.completions.create({
    model: "meta/llama-3.1-8b-instruct",
    messages: [
      {
        role: "system",
        content: "You are a precise financial JSON analyst. Respond only in valid raw JSON format.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    temperature: 0.2,
  });

  const text = response.choices[0]?.message?.content || "";
  const jsonText = text.replace(/```json/g, "").replace(/```/g, "").trim();
  const reportData = JSON.parse(jsonText);

  // Save or update AI Report in Neon DB via Prisma
  const report = await prisma.aIReport.upsert({
    where: {
      userId_month_year: { userId, month, year },
    },
    update: {
      moneyLeakScore: reportData.moneyLeakScore,
      financialHealthScore: reportData.financialHealthScore,
      predictedNextMonth: reportData.predictedNextMonth,
      insightsSummary: reportData.insightsSummary,
    },
    create: {
      userId,
      month,
      year,
      moneyLeakScore: reportData.moneyLeakScore,
      financialHealthScore: reportData.financialHealthScore,
      predictedNextMonth: reportData.predictedNextMonth,
      insightsSummary: reportData.insightsSummary,
    },
  });

  return report;
};