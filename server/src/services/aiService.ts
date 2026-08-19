// server/src/services/aiService.ts
import OpenAI from "openai";

export interface CategorizedTransaction {
  cleanMerchant: string;
  category: string;
  isUnnecessary: boolean;
  paymentMethod: "UPI" | "CARD" | "NET_BANKING" | "CASH" | "UNKNOWN";
}

// Helper to instantiate NVIDIA API client
const getNvidiaClient = () => {
  const apiKey = process.env.NVIDIA_API_KEY;
  if (!apiKey) {
    console.warn("NVIDIA_API_KEY missing in .env file.");
    return null;
  }
  return new OpenAI({
    apiKey: apiKey,
    baseURL: "https://integrate.api.nvidia.com/v1",
  });
};

export const categorizeTransaction = async (
  rawDescription: string,
  amount: number
): Promise<CategorizedTransaction> => {
  const openai = getNvidiaClient();

  if (!openai) {
    return {
      cleanMerchant: rawDescription,
      category: "Misc",
      isUnnecessary: false,
      paymentMethod: "UNKNOWN",
    };
  }

  try {
    const prompt = `
Analyze the following financial transaction description and return a JSON object with strictly these fields:
1. "cleanMerchant": Clean, human-readable merchant or recipient name (e.g., "SWIGGY*BANGALORE" -> "Swiggy", "UPI-AMAZON PAY" -> "Amazon").
2. "category": Choose the single best fit from ["Food & Dining", "Shopping", "Entertainment", "Utilities", "Transportation", "Healthcare", "Subscriptions", "Salary/Income", "Transfer", "Misc"].
3. "isUnnecessary": Boolean true/false indicating if this looks like a discretionary/impulse/non-essential expense (e.g. food delivery, gaming, cinema, impulse shopping = true; groceries, rent, power bills = false).
4. "paymentMethod": One of ["UPI", "CARD", "NET_BANKING", "CASH", "UNKNOWN"].

Transaction Raw Description: "${rawDescription}"
Amount: ${amount}

Respond strictly with valid JSON.
`;

    const response = await openai.chat.completions.create({
      model: "meta/llama-3.1-8b-instruct",
      messages: [
        {
          role: "system",
          content: "You are a precise financial transaction categorizer. Respond only in valid raw JSON format.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.2,
      max_tokens: 300,
    });

    const text = response.choices[0]?.message?.content || "";
    const jsonText = text.replace(/```json/g, "").replace(/```/g, "").trim();

    return JSON.parse(jsonText) as CategorizedTransaction;
  } catch (error) {
    console.error("Error in NVIDIA AI Categorization Service:", error);
    return {
      cleanMerchant: rawDescription,
      category: "Misc",
      isUnnecessary: false,
      paymentMethod: "UNKNOWN",
    };
  }
};

export const askAIAdvisor = async (
  query: string,
  transactionsSummary: any[]
): Promise<string> => {
  const openai = getNvidiaClient();

  if (!openai) {
    return "NVIDIA_API_KEY is not configured on the server.";
  }

  try {
    const response = await openai.chat.completions.create({
      model: "meta/llama-3.1-8b-instruct",
      messages: [
        {
          role: "system",
          content: `You are SpringFi AI, a sharp, empathetic personal financial assistant.
You have access to the user's recent categorized transaction history:
${JSON.stringify(transactionsSummary, null, 2)}

Provide concise, helpful responses in clean Markdown. Calculate totals if requested, or pinpoint money leaks when relevant. Keep your tone encouraging.`,
        },
        {
          role: "user",
          content: query,
        },
      ],
      temperature: 0.3,
      max_tokens: 500,
    });

    return (
      response.choices[0]?.message?.content ||
      "I couldn't process your financial question right now. Please try again."
    );
  } catch (error) {
    console.error("Error in askAIAdvisor (NVIDIA):", error);
    return "Sorry, I ran into an error analyzing your financial data with NVIDIA API.";
  }
};