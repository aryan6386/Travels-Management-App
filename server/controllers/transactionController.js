// backend/controllers/transactionController.js

import Transaction from "../models/Transaction.js";
import Booking from "../models/Booking.js";

/**
 * GET /api/transactions/:agentId
 * Fetch all transactions for a specific agent
 */
export const getTransactionsByAgent = async (req, res) => {
  try {
    const txns = await Transaction.find({ agentId: req.params.agentId })
      .sort({ travelDate: -1 }) // latest first
      .lean();

    res.json(txns);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching transactions", error: err.message });
  }
};

/**
 * POST /api/transactions
 * Create a new transaction
 */
// controllers/transactionController.js

export const createTransaction = async (req, res) => {
  try {
    const { agentId, amount, type, description, transactionDate, travelDate } = req.body;

    if (!agentId || !amount || !type) {
      return res.status(400).json({ message: "Agent, amount, and type are required" });
    }

    const transaction = new Transaction({
      agentId,
      amount,
      type,
      description: description || "",
      transactionDate: transactionDate ? new Date(transactionDate) : new Date(), // ✅ transaction created/record date
      travelDate: travelDate ? new Date(travelDate) : null, // ✅ store travel date if provided
    });

    await transaction.save();
    res.status(201).json(transaction);
  } catch (error) {
    console.error("❌ Transaction save error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// controllers/transactionController.js

export const updateTransaction = async (req, res) => {
  try {
    const { id } = req.params; // transactionId
    const { description, amount, transactionDate, travelDate } = req.body;

    const existingTransaction = await Transaction.findById(id);
    if (!existingTransaction)
      return res.status(404).json({ message: "Transaction not found" });

    // Update transaction fields
    existingTransaction.description = description || existingTransaction.description;
    existingTransaction.amount = amount !== undefined ? Number(amount) : existingTransaction.amount;
    existingTransaction.transactionDate = transactionDate
      ? new Date(transactionDate)
      : existingTransaction.transactionDate;
    if (existingTransaction.type === "debit") {
      existingTransaction.travelDate = travelDate ? new Date(travelDate) : existingTransaction.travelDate;
    }

    const updatedTransaction = await existingTransaction.save();

    // ✅ Correctly update linked booking
    const linkedBooking = await Booking.findOne({ transactionId: updatedTransaction._id });
    if (linkedBooking) {
      await Booking.findByIdAndUpdate(
        linkedBooking._id,
        {
          description: updatedTransaction.description,
          amount: updatedTransaction.amount,
          travelDate: updatedTransaction.travelDate,
          transactionDate: updatedTransaction.transactionDate,
        },
        { new: true }
      );
    }

    res.json(updatedTransaction);
  } catch (err) {
    console.error("❌ Error updating transaction:", err);
    res.status(500).json({ message: err.message });
  }
};
export const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params; // transactionId

    // 1️⃣ Find transaction
    const transaction = await Transaction.findById(id);
    if (!transaction) return res.status(404).json({ message: "Transaction not found" });

    // 2️⃣ Delete linked booking if debit
    if (transaction.type === "debit") {
      await Booking.deleteOne({ transactionId: transaction._id });
      // OR, if you prefer to keep the booking but unlink it:
      // await Booking.findOneAndUpdate({ transactionId: transaction._id }, { transactionId: null });
    }

    // 3️⃣ Delete transaction
    await Transaction.findByIdAndDelete(id);

    res.json({ message: "Transaction and linked booking deleted successfully" });
  } catch (err) {
    console.error("❌ Error deleting transaction:", err);
    res.status(500).json({ message: err.message });
  }
};
// Bulk delete transactions
export const deleteMultipleTransactions = async (req, res) => {
  try {
    const { ids } = req.body;

    if (!ids || ids.length === 0) {
      return res.status(400).json({ message: "No transactions selected" });
    }

    // 1️⃣ Delete linked bookings first
    await Booking.deleteMany({ transactionId: { $in: ids } });

    // 2️⃣ Delete transactions
    await Transaction.deleteMany({ _id: { $in: ids } });

    res.status(200).json({ message: "Transactions and related bookings deleted successfully" });
  } catch (error) {
    console.error("Error deleting multiple transactions:", error);
    res.status(500).json({ message: "Error deleting transactions", error });
  }
};
