// server/src/controllers/budgetController.ts
import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth.js";
import prisma from "../config/db.js";
import { z } from "zod";

const DEFAULT_BUDGETS: Record<string, number> = {
  Shopping: 5000,
  Entertainment: 2000,
  Transfer: 15000,
  Utilities: 3000,
  Misc: 2000,
};

const updateBudgetSchema = z.object({
  category: z.string().min(1, "Category is required"),
  allocated: z.number().nonnegative("Allocated budget limit must be a positive number"),
  month: z.number().min(1).max(12, "Invalid month"),
  year: z.number().min(2000, "Invalid year"),
});

export const getBudgets = async (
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
      res.status(400).json({ error: "Month and year query parameters are required" });
      return;
    }

    const m = Number(month);
    const y = Number(year);

    if (isNaN(m) || isNaN(y) || m < 1 || m > 12) {
      res.status(400).json({ error: "Invalid month or year values" });
      return;
    }

    // Fetch existing budgets for specified month/year
    let budgets = await prisma.budget.findMany({
      where: { userId, month: m, year: y },
    });

    // Auto-initialize if no budgets exist for this month/year
    if (budgets.length === 0) {
      // 1. Try to copy from previous month
      const prevMonth = m === 1 ? 12 : m - 1;
      const prevYear = m === 1 ? y - 1 : y;

      const previousBudgets = await prisma.budget.findMany({
        where: { userId, month: prevMonth, year: prevYear },
      });

      if (previousBudgets.length > 0) {
        // Clone previous budgets to new month
        const newBudgetsData = previousBudgets.map((b) => ({
          userId,
          category: b.category,
          allocated: b.allocated,
          month: m,
          year: y,
        }));

        await prisma.budget.createMany({
          data: newBudgetsData,
        });

        budgets = await prisma.budget.findMany({
          where: { userId, month: m, year: y },
        });
      } else {
        // 2. Initialize with default system budgets
        const defaultBudgetsData = Object.entries(DEFAULT_BUDGETS).map(([category, allocated]) => ({
          userId,
          category,
          allocated,
          month: m,
          year: y,
        }));

        await prisma.budget.createMany({
          data: defaultBudgetsData,
        });

        budgets = await prisma.budget.findMany({
          where: { userId, month: m, year: y },
        });
      }
    }

    // Convert array to category-value map for easier frontend consumption
    const budgetMap: Record<string, number> = {};
    budgets.forEach((b) => {
      budgetMap[b.category] = b.allocated;
    });

    res.status(200).json({ budgets: budgetMap });
  } catch (error: any) {
    console.error("Error fetching budgets:", error);
    res.status(500).json({ error: "Failed to retrieve monthly budgets" });
  }
};

export const updateBudget = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const validated = updateBudgetSchema.parse(req.body);

    const budget = await prisma.budget.upsert({
      where: {
        userId_category_month_year: {
          userId,
          category: validated.category,
          month: validated.month,
          year: validated.year,
        },
      },
      update: {
        allocated: validated.allocated,
      },
      create: {
        userId,
        category: validated.category,
        allocated: validated.allocated,
        month: validated.month,
        year: validated.year,
      },
    });

    res.status(200).json({ message: "Budget limit updated successfully", budget });
  } catch (error: any) {
    if (error.name === "ZodError") {
      res.status(400).json({ error: error.errors[0].message });
      return;
    }
    console.error("Error updating budget:", error);
    res.status(500).json({ error: "Failed to update budget limit" });
  }
};
