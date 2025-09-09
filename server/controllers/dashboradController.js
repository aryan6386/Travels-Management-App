import Agent from "../models/Agent.js";
import Booking from "../models/Booking.js";

// ✅ Get dashboard stats (total agents & total bookings)
export const getDashboardStats = async (req, res) => {
  try {
    const totalAgents = await Agent.countDocuments();
    const totalBookings = await Booking.countDocuments();

    res.json({
      totalAgents,
      totalBookings,
    });
  } catch (error) {
    console.error("❌ Dashboard stats error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};
