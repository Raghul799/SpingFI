// server/src/controllers/savingsController.ts
import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth.js";
import prisma from "../config/db.js";
import { z } from "zod";

const createGoalSchema = z.object({
  title: z.string().min(1, "Goal title is required"),
  targetAmount: z.number().positive("Target amount must be greater than zero"),
  currentAmount: z.number().min(0).optional(),
  deadline: z.string().optional(),
});

export const getSavingsGoals = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const goals = await prisma.goal.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({ goals });
  } catch (error) {
    console.error("Error fetching savings goals:", error);
    res.status(500).json({ error: "Failed to fetch savings goals" });
  }
};

export const createSavingsGoal = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const validatedData = createGoalSchema.parse(req.body);

    const goal = await prisma.goal.create({
      data: {
        userId,
        title: validatedData.title,
        targetAmount: validatedData.targetAmount,
        currentAmount: validatedData.currentAmount || 0,
        deadline: validatedData.deadline
          ? new Date(validatedData.deadline)
          : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Default to 30 days from now if omitted
      },
    });

    res.status(201).json({ message: "Savings goal created successfully", goal });
  } catch (error: any) {
    if (error.name === "ZodError") {
      res.status(400).json({ error: error.errors[0].message });
      return;
    }
    console.error("Error creating savings goal:", error);
    res.status(500).json({ error: "Failed to create savings goal" });
  }
};

export const updateSavingsProgress = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.id;
    const id = req.params.id as string;
    const { addAmount } = req.body;

    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    if (!addAmount || typeof addAmount !== "number") {
      res.status(400).json({ error: "Valid addAmount is required" });
      return;
    }

    const existing = await prisma.goal.findFirst({
      where: { id, userId },
    });

    if (!existing) {
      res.status(404).json({ error: "Savings goal not found" });
      return;
    }

    const updatedGoal = await prisma.goal.update({
      where: { id },
      data: {
        currentAmount: { increment: addAmount },
      },
    });

    res.status(200).json({ message: "Savings progress updated", goal: updatedGoal });
  } catch (error) {
    console.error("Error updating savings goal:", error);
    res.status(500).json({ error: "Failed to update savings goal" });
  }
};

export const deleteSavingsGoal = async (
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

    const deleted = await prisma.goal.deleteMany({
      where: { id, userId },
    });

    if (deleted.count === 0) {
      res.status(404).json({ error: "Savings goal not found" });
      return;
    }

    res.status(200).json({ message: "Savings goal deleted successfully" });
  } catch (error) {
    console.error("Error deleting savings goal:", error);
    res.status(500).json({ error: "Failed to delete savings goal" });
  }
};