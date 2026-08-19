// server/src/routes/transactionRoutes.ts
import { Router } from "express";
import multer from "multer";
import {
  createTransaction,
  getUserTransactions,
  uploadStatement,
  getHealthCheck,
  updateTransaction,
  deleteTransaction,
  askAdvisor,
  clearMonthData,
} from "../controllers/transactionController.js";
import { authenticateToken } from "../middleware/auth.js";

const router = Router();

// Configure Multer to keep the file in memory buffer
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

// Protect all transaction routes with JWT authentication
router.use(authenticateToken);

router.post("/", createTransaction);
router.get("/", getUserTransactions);

// Route for generating AI financial health insights
router.get("/health-check", getHealthCheck);

// File upload route for PDF bank statements
router.post("/upload", upload.single("file"), uploadStatement);

// Clear transactions for a specific month
router.delete("/clear-month", clearMonthData);

// Update and Delete transaction routes
router.put("/:id", updateTransaction);
router.delete("/:id", deleteTransaction);

// Interactive AI Chat Assistant Endpoint
router.post("/ask", askAdvisor);

export default router;