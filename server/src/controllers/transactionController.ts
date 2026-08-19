// server/src/controllers/transactionController.ts
import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth.js";
import prisma from "../config/db.js";
import { categorizeTransaction, askAIAdvisor } from "../services/aiService.js";
import { parseBankStatementPDF } from "../services/statementParserService.js";
import { generateFinancialHealthCheck } from "../services/healthCheckService.js";
import { z } from "zod";

const createTransactionSchema = z.object({
  amount: z.number().positive("Amount must be greater than zero"),
  type: z.enum(["DEBIT", "CREDIT"]),
  rawDescription: z.string().min(1, "Raw description is required"),
  source: z.enum([
    "STATEMENT_UPLOAD",
    "SMS_LISTENER",
    "EMAIL_PARSER",
    "MANUAL_ENTRY",
    "UPI_NOTIFICATION",
  ]),
  transactionDate: z.string().datetime().or(z.string()),
});

export const createTransaction = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const validatedData = createTransactionSchema.parse(req.body);

    const aiAnalysis = await categorizeTransaction(
      validatedData.rawDescription,
      validatedData.amount
    );

    const validPaymentMethods = ["UPI", "CARD", "NET_BANKING", "CASH", "UNKNOWN"];
    let method = (aiAnalysis.paymentMethod || "UNKNOWN").toUpperCase();
    if (method === "POS") method = "CARD";
    if (!validPaymentMethods.includes(method)) method = "UNKNOWN";

    const transaction = await prisma.transaction.create({
      data: {
        userId,
        amount: validatedData.amount,
        type: validatedData.type,
        category: aiAnalysis.category,
        rawDescription: validatedData.rawDescription,
        cleanMerchant: aiAnalysis.cleanMerchant,
        paymentMethod: method as any,
        source: validatedData.source,
        isUnnecessary: aiAnalysis.isUnnecessary,
        transactionDate: new Date(validatedData.transactionDate),
      },
    });

    res.status(201).json({
      message: "Transaction logged and categorized successfully",
      transaction,
    });
  } catch (error: any) {
    if (error.name === "ZodError") {
      res.status(400).json({ error: error.errors[0].message });
      return;
    }
    console.error("Error creating transaction:", error);
    res.status(500).json({ error: "Failed to log transaction" });
  }
};

export const getUserTransactions = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const transactions = await prisma.transaction.findMany({
      where: { userId },
      orderBy: { transactionDate: "desc" },
    });

    res.status(200).json({ transactions });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch transactions" });
  }
};

export const uploadStatement = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    if (!req.file) {
      res.status(400).json({ error: "PDF statement file is required" });
      return;
    }

    const parsedTransactions = await parseBankStatementPDF(req.file.buffer);

    if (parsedTransactions.length === 0) {
      res.status(400).json({ error: "No valid transactions detected in statement" });
      return;
    }

    const validPaymentMethods = ["UPI", "CARD", "NET_BANKING", "CASH", "UNKNOWN"];

    const createdTransactions = await Promise.all(
      parsedTransactions.map((tx) => {
        let method = (tx.paymentMethod || "UNKNOWN").toUpperCase();
        if (method === "POS" || method === "ATM") method = "CARD";
        if (method === "NEFT" || method === "IMPS" || method === "RTGS" || method === "ACH") {
          method = "NET_BANKING";
        }
        if (!validPaymentMethods.includes(method)) method = "UNKNOWN";

        return prisma.transaction.create({
          data: {
            userId,
            amount: Number(tx.amount),
            type: tx.type === "CREDIT" ? "CREDIT" : "DEBIT",
            category: tx.category || "Misc",
            rawDescription: tx.rawDescription,
            cleanMerchant: tx.cleanMerchant || tx.rawDescription.slice(0, 30),
            paymentMethod: method as any,
            source: "STATEMENT_UPLOAD",
            isUnnecessary: Boolean(tx.isUnnecessary),
            transactionDate: new Date(tx.transactionDate || Date.now()),
          },
        });
      })
    );

    res.status(201).json({
      message: `Successfully processed and logged ${createdTransactions.length} transactions`,
      count: createdTransactions.length,
      transactions: createdTransactions,
    });
  } catch (error: any) {
    console.error("Error parsing statement:", error);
    res.status(500).json({ error: error.message || "Failed to process bank statement" });
  }
};

export const getHealthCheck = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const transactions = await prisma.transaction.findMany({
      where: { userId },
      orderBy: { transactionDate: "desc" },
    });

    if (transactions.length === 0) {
      res.status(400).json({ error: "No transactions found to analyze." });
      return;
    }

    const formattedTransactions = transactions.map((t) => ({
      cleanMerchant: t.cleanMerchant,
      amount: t.amount,
      type: t.type as "DEBIT" | "CREDIT",
      category: t.category,
      isUnnecessary: t.isUnnecessary,
      transactionDate: t.transactionDate,
    }));

    const insights = await generateFinancialHealthCheck(formattedTransactions);

    res.status(200).json({ insights });
  } catch (error: any) {
    console.error("Health check error:", error);
    res.status(500).json({ error: error.message || "Failed to generate health insights" });
  }
};

export const updateTransaction = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.id;
    const id = req.params.id as string;
    const { category, isUnnecessary } = req.body;

    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const updated = await prisma.transaction.updateMany({
      where: { id, userId },
      data: {
        ...(category !== undefined && { category }),
        ...(isUnnecessary !== undefined && { isUnnecessary }),
      },
    });

    if (updated.count === 0) {
      res.status(404).json({ error: "Transaction not found" });
      return;
    }

    res.status(200).json({ message: "Transaction updated successfully" });
  } catch (error: any) {
    console.error("Update error:", error);
    res.status(500).json({ error: "Failed to update transaction" });
  }
};

export const deleteTransaction = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.id;
    const id = req.params.id as string;

    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const deleted = await prisma.transaction.deleteMany({
      where: { id, userId },
    });

    if (deleted.count === 0) {
      res.status(404).json({ error: "Transaction not found" });
      return;
    }

    res.status(200).json({ message: "Transaction deleted successfully" });
  } catch (error: any) {
    console.error("Delete error:", error);
    res.status(500).json({ error: "Failed to delete transaction" });
  }
};

export const askAdvisor = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { query } = req.body;

    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    if (!query) {
      res.status(400).json({ error: "Query is required" });
      return;
    }

    const transactions = await prisma.transaction.findMany({
      where: { userId },
      orderBy: { transactionDate: "desc" },
      take: 50,
    });

    const summary = transactions.map((t) => ({
      merchant: t.cleanMerchant,
      amount: t.amount,
      type: t.type,
      category: t.category,
      date: t.transactionDate.toISOString().split("T")[0],
      isLeak: t.isUnnecessary,
    }));

    const reply = await askAIAdvisor(query, summary);
    res.status(200).json({ reply });
  } catch (error: any) {
    console.error("Advisor error:", error);
    res.status(500).json({ error: "Failed to fetch response from AI advisor" });
  }
};

export const clearMonthData = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const { month, year } = req.query;
    if (!month || !year) {
      res.status(400).json({ error: "Month and year parameters are required" });
      return;
    }

    const m = Number(month);
    const y = Number(year);

    if (isNaN(m) || isNaN(y) || m < 1 || m > 12) {
      res.status(400).json({ error: "Invalid month or year parameters" });
      return;
    }

    const startDate = new Date(y, m - 1, 1);
    const endDate = new Date(y, m, 0, 23, 59, 59);

    await prisma.$transaction([
      prisma.transaction.deleteMany({
        where: {
          userId,
          transactionDate: {
            gte: startDate,
            lte: endDate,
          },
        },
      }),
      prisma.aIReport.deleteMany({
        where: {
          userId,
          month: m,
          year: y,
        },
      }),
    ]);

    res.status(200).json({ message: `Successfully cleared data for ${startDate.toLocaleString('default', { month: 'long' })} ${y}.` });
  } catch (error: any) {
    console.error("Error clearing month data:", error);
    res.status(500).json({ error: "Failed to clear data for the specified month." });
  }
};