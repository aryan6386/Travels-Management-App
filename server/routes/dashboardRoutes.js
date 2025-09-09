import express from "express";
import Agent from "../models/Agent.js";
import Booking from "../models/Booking.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// 👉 Dashboard counts
router.get("/counts", verifyToken, async (req, res) => {
  try {
    const totalAgents = await Agent.countDocuments();
    const totalBookings = await Booking.countDocuments();

    res.json({ totalAgents, totalBookings });
  } catch (error) {
    res.status(500).json({ message: "Server error while fetching dashboard counts" });
  }
});

export default router;
