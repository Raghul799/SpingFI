// server/src/services/healthCheckService.ts
import OpenAI from "openai";

export interface TransactionSummary {
  cleanMerchant: string;
  amount: number;
  type: "DEBIT" | "CREDIT";
  category: string;
  isUnnecessary: boolean;
  transactionDate: Date;
}

export interface HealthCheckInsight {
  totalSpent: number;
  unnecessarySpent: number;
  healthScore: number; // 0 - 100
  topCategories: { category: string; amount: number }[];
  moneyLeaks: { merchant: string; amount: number; reason: string }[];
  actionableTips: string[];
}

export const generateFinancialHealthCheck = async (
  transactions: TransactionSummary[]
): Promise<HealthCheckInsight> => {
  const apiKey = process.env.NVIDIA_API_KEY;
  if (!apiKey) {
    throw new Error("NVIDIA_API_KEY is missing in environment variables.");
  }

  const openai = new OpenAI({
    apiKey,
    baseURL: "https://integrate.api.nvidia.com/v1",
  });

  const prompt = `
Analyze the following user transactions for the month and calculate financial health metrics.

Transactions:
${JSON.stringify(transactions, null, 2)}

Return ONLY a valid JSON object matching strictly this structure:
{
  "totalSpent": number,
  "unnecessarySpent": number,
  "healthScore": number (0 to 100 based on savings and impulse spending ratio),
  "topCategories": [
    { "category": string, "amount": number }
  ],
  "moneyLeaks": [
    { "merchant": string, "amount": number, "reason": string }
  ],
  "actionableTips": [
    string (3 concise financial advice statements)
  ]
}
`;

  const response = await openai.chat.completions.create({
    model: "meta/llama-3.1-8b-instruct",
    messages: [
      {
        role: "system",
        content: "You are an expert financial advisor AI. Respond strictly with valid JSON.",
      },
      { role: "user", content: prompt },
    ],
    temperature: 0.2,
  });

  const text = response.choices[0]?.message?.content || "{}";
  const jsonText = text.replace(/```json/g, "").replace(/```/g, "").trim();

  return JSON.parse(jsonText) as HealthCheckInsight;
};