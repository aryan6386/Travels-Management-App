import express from "express";
import {
  createBooking,
  getAllBookings,
  getBookingById,
  getBookingsByAgent,
  getBookingCount,
  updateBooking,
  deleteBooking,
  getUpcomingBookings,
} from "../controllers/bookingController.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// Booking count
router.get("/count", verifyToken, getBookingCount);

// Upcoming bookings (must be before /:id)
router.get("/upcoming", verifyToken, getUpcomingBookings);

// All bookings (admin)
router.get("/", verifyToken, getAllBookings);

// Bookings by Agent
router.get("/agent/:agentId", verifyToken, getBookingsByAgent);

// Single booking
router.get("/:id", verifyToken, getBookingById);

// Create booking
router.post("/", verifyToken, createBooking);

// Update booking
router.put("/:id", verifyToken, updateBooking);

// Delete booking
router.delete("/:id", verifyToken, deleteBooking);
router.get("/today", async (req, res) => {
  try {
    // Start of today (local)
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    // End of today (local)
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const bookings = await Booking.find({
      bookingDate: { $gte: startOfDay, $lte: endOfDay },
    }).populate("agent", "name");

    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
