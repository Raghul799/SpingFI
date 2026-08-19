// server/src/routes/aiRoutes.ts
import { Router } from "express";
import { generateReport, getLatestReport } from "../controllers/aiController.js";
import { authenticateToken } from "../middleware/auth.js";

const router = Router();

router.use(authenticateToken);

router.post("/generate", generateReport);
router.get("/latest", getLatestReport);

export default router;