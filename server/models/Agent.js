import mongoose from 'mongoose';
import Booking from './Booking.js';
import Transaction from "../models/Transaction.js"; // <- THIS WAS MISSING

const agentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: String,
  email: String,
  address: String,
  openingBalance: { type: Number, required: true },
  credit: { type: Number, default: 0 },
  debit: { type: Number, default: 0 }
});

// Pre-hook to delete all bookings of this agent before deleting agent
agentSchema.pre("findOneAndDelete", async function (next) {
  try {
    const agent = await this.model.findOne(this.getQuery());

    if (!agent) return next(); // agent not found

    // Check for existing bookings
    const bookingsCount = await Booking.countDocuments({ agentId: agent._id });
    if (bookingsCount > 0) {
      const error = new Error("Cannot delete agent: Delete all bookings first.");
      error.statusCode = 400;
      return next(error);
    }

    // Check for existing transactions
    const transactionsCount = await Transaction.countDocuments({ agent: agent._id });
    if (transactionsCount > 0) {
      const error = new Error("Cannot delete agent: Delete all transactions first.");
      error.statusCode = 400;
      return next(error);
    }

    next(); // safe to delete
  } catch (err) {
    console.error("Error in agent pre-hook:", err);
    next(err);
  }
});

export default mongoose.model('Agent', agentSchema);
