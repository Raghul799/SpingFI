// server/src/services/statementParserService.ts
import pdfParse from "pdf-parse-fork";
import OpenAI from "openai";

export interface ParsedAndCategorizedTransaction {
  rawDescription: string;
  cleanMerchant: string;
  amount: number;
  type: "DEBIT" | "CREDIT";
  category: string;
  paymentMethod: "UPI" | "CARD" | "NET_BANKING" | "CASH" | "UNKNOWN";
  isUnnecessary: boolean;
  transactionDate: string;
}

export const parseBankStatementPDF = async (
  fileBuffer: Buffer
): Promise<ParsedAndCategorizedTransaction[]> => {
  const apiKey = process.env.NVIDIA_API_KEY;
  if (!apiKey) {
    throw new Error("NVIDIA_API_KEY is not defined in environment variables");
  }

  // Initialize OpenAI SDK with NVIDIA NIM endpoint
  const openai = new OpenAI({
    apiKey,
    baseURL: "https://integrate.api.nvidia.com/v1",
  });

  // Extract raw text from uploaded PDF
  const pdfData = await pdfParse(fileBuffer);
  const rawText = pdfData.text;

  if (!rawText || rawText.trim().length === 0) {
    throw new Error("Unable to extract text from PDF statement.");
  }

  // Extract and categorize transactions in a single prompt
  const prompt = `
Analyze the following bank statement text and extract all financial transactions.
Return ONLY a valid JSON array of objects with strictly these fields:
1. "rawDescription": Original line/description from text.
2. "cleanMerchant": Human-readable merchant or recipient (e.g. "Swiggy", "Amazon").
3. "amount": Positive numeric value.
4. "type": Either "DEBIT" or "CREDIT".
5. "category": Choose one from ["Food & Dining", "Shopping", "Entertainment", "Utilities", "Transportation", "Healthcare", "Subscriptions", "Salary/Income", "Transfer", "Misc"].
6. "paymentMethod": One of ["UPI", "CARD", "NET_BANKING", "CASH", "UNKNOWN"].
7. "isUnnecessary": Boolean true/false (mark true if discretionary/impulse expense like dining out, extra shopping; false for bills/rent/groceries).
8. "transactionDate": ISO date format (YYYY-MM-DD).

Statement Text:
"${rawText.slice(0, 15000)}"
`;

  const response = await openai.chat.completions.create({
    model: "meta/llama-3.1-8b-instruct",
    messages: [
      {
        role: "system",
        content: "You are a precise financial JSON extraction assistant. Return valid JSON arrays only.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    temperature: 0.1,
  });

  const responseText = response.choices[0]?.message?.content || "[]";
  const jsonText = responseText.replace(/```json/g, "").replace(/```/g, "").trim();

  try {
    return JSON.parse(jsonText) as ParsedAndCategorizedTransaction[];
  } catch (error) {
    console.error("Failed to parse JSON response from NVIDIA NIM:", responseText);
    return [];
  }
};