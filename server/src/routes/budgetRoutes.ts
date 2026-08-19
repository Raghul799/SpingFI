// server/src/routes/budgetRoutes.ts
import { Router } from "express";
import { getBudgets, updateBudget } from "../controllers/budgetController.js";
import { authenticateToken } from "../middleware/auth.js";

const router = Router();

// Protect all budget routes with JWT authentication
router.use(authenticateToken);

router.get("/", getBudgets);
router.put("/", updateBudget);

export default router;
