import express from "express";
import {
  getAllAgents,
  createAgent,
  updateAgent,
  deleteAgent,
  getAgentById,
} from "../controllers/agentController.js";
import Agent from "../models/Agent.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// 👉 Total Agents count
router.get("/count", verifyToken, async (req, res) => {
  try {
    const totalAgents = await Agent.countDocuments();
    res.json({ totalAgents });
  } catch (error) {
    res.status(500).json({ message: "Server error while counting agents" });
  }
});

// 👉 CRUD routes
router.get("/", verifyToken, getAllAgents);
router.post("/", verifyToken, createAgent);
router.put("/:id", verifyToken, updateAgent);
router.delete("/:id", verifyToken, deleteAgent);


router.get("/:id", verifyToken, getAgentById);

export default router;
