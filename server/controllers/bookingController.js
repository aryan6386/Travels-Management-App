import Booking from "../models/Booking.js";
import Transaction from "../models/Transaction.js";

// controllers/bookingController.js

export const createBooking = async (req, res) => {
  try {
    const { agentId, description, amount, travelDate, transactionDate } = req.body;

    if (!agentId || !amount) {
      return res.status(400).json({ message: "Agent and amount are required" });
    }

    // Save booking
    const booking = new Booking({
      agentId,
      description,
      amount,
      travelDate: travelDate ? new Date(travelDate) : new Date(),
    });
    const savedBooking = await booking.save();

    // Save linked transaction
    const transaction = new Transaction({
      agentId,
      amount,
      type: "debit",
      description,
      bookingId: savedBooking._id,
      transactionDate: transactionDate ? new Date(transactionDate) : new Date(),
      travelDate: travelDate ? new Date(travelDate) : null,
    });
    const savedTransaction = await transaction.save();

    // Link transactionId to booking
    savedBooking.transactionId = savedTransaction._id;
    await savedBooking.save();

    res.status(201).json({ booking: savedBooking, transaction: savedTransaction });
  } catch (error) {
    console.error("❌ Error creating booking:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
// ✅ Get all bookings
export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("agentId", "name")  // fetch only agent's name
      .sort({ travelDate: -1 });

    res.status(200).json(bookings);
  } catch (error) {
    console.error("❌ Error fetching all bookings:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Get booking by ID
export const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate("agentId", "name");
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    res.json(booking);
  } catch (error) {
    console.error("❌ Fetch booking error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
// ✅ Get bookings by Agent ID
export const getBookingsByAgent = async (req, res) => {
  try {
    const { agentId } = req.params;

    // Use 'agent' field, not 'agentId'
    const bookings = await Booking.find({ agentId: agentId }).sort({ travelDate: -1 });

    res.status(200).json(bookings);
  } catch (error) {
    console.error("Error fetching bookings by agent:", error);
    res.status(500).json({ message: "Server error" });
  }
};
// ✅ Update booking + update linked transaction
export const updateBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, description, travelDate, transactionDate } = req.body;

    const updateData = {};
    if (amount !== undefined) updateData.amount = Number(amount);
    if (description) updateData.description = description;
    if (travelDate) updateData.travelDate = new Date(travelDate);
    if (transactionDate) updateData.transactionDate = new Date(transactionDate);

    const updatedBooking = await Booking.findByIdAndUpdate(id, updateData, { new: true });
    if (!updatedBooking) return res.status(404).json({ message: "Booking not found" });

    // Update linked transaction if exists
    if (updatedBooking.transactionId) {
      await Transaction.findByIdAndUpdate(updatedBooking.transactionId, {
        amount: updatedBooking.amount,
        description: updatedBooking.description,
        travelDate: updatedBooking.travelDate,
        transactionDate: updatedBooking.transactionDate,
      });
    }

    res.json(updatedBooking);
  } catch (err) {
    console.error("Error updating booking:", err);
    res.status(500).json({ message: err.message });
  }
};

// ✅ Delete booking + linked transaction
export const deleteBooking = async (req, res) => {
  try {
    const { id } = req.params; // bookingId

    const booking = await Booking.findById(id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    // Delete linked transaction
    if (booking.transactionId) {
      await Transaction.findByIdAndDelete(booking.transactionId);
    }

    // Delete booking
    await Booking.findByIdAndDelete(id);

    res.json({ message: "Booking and linked transaction deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getBookingCount = async (req, res) => {
  try {
    const totalBookings = await Booking.countDocuments();
    res.json({ totalBookings });
  } catch (error) {
    res.status(500).json({ message: "Error fetching booking count" });
  }
};
export const getUpcomingBookings = async (req, res) => {
  try {
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const dayAfterTomorrow = new Date(today);
    dayAfterTomorrow.setUTCDate(today.getUTCDate() + 2);
    dayAfterTomorrow.setUTCHours(23, 59, 59, 999);

    const bookings = await Booking.find({
      travelDate: { $gte: today, $lte: dayAfterTomorrow },
    })
      .populate("agentId", "name")
      .sort({ travelDate: 1 });

    if (!bookings.length) {
      return res.json({ message: "No upcoming bookings" });
    }

    res.json(bookings);
  } catch (err) {
    console.error("❌ Backend Error (getUpcomingBookings):", err);
    res.status(500).json({ message: err.message });
  }
};
