// server/src/controllers/aiController.ts
import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth.js";
import { generateMonthlyAIReport } from "../services/aiReportService.js";
import prisma from "../config/db.js";

export const generateReport = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const { month, year } = req.body;
    if (!month || !year) {
      res.status(400).json({ error: "Month and year are required" });
      return;
    }

    const report = await generateMonthlyAIReport(userId, Number(month), Number(year));
    res.status(200).json({ message: "AI report generated successfully", report });
  } catch (error: any) {
    console.error("Error generating AI report:", error);
    res.status(500).json({ error: error.message || "Failed to generate AI report" });
  }
};

export const getLatestReport = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const report = await prisma.aIReport.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({ report });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch AI report" });
  }
};