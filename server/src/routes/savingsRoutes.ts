// server/src/routes/savingsRoutes.ts
import { Router } from "express";
import {
  getSavingsGoals,
  createSavingsGoal,
  updateSavingsProgress,
  deleteSavingsGoal,
} from "../controllers/savingsController.js";
import { authenticateToken } from "../middleware/auth.js";

const router = Router();

router.use(authenticateToken);

router.get("/", getSavingsGoals);
router.post("/", createSavingsGoal);
router.put("/:id/add", updateSavingsProgress);
router.delete("/:id", deleteSavingsGoal);

export default router;