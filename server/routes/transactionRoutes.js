// routes/transactionRoutes.js
import express from "express";
import {
  getTransactionsByAgent,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  deleteMultipleTransactions, 
} from "../controllers/transactionController.js";

const router = express.Router();

// Get transactions by agent
router.get("/:agentId", getTransactionsByAgent);

// Create transaction
router.post("/", createTransaction);

// Update transaction
router.put("/:id", updateTransaction);

router.delete("/bulk-delete", deleteMultipleTransactions);

// Delete transaction
router.delete("/:id", deleteTransaction);

export default router;
