import Booking from '../models/Booking.js';
import Transaction from '../models/Transaction.js';
import mongoose from 'mongoose';

export const getAgentLedger = async (req, res) => {
  const { agentId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(agentId)) {
    return res.status(400).json({ msg: 'Invalid agent ID' });
  }

  try {
    const bookings = await Booking.find({ agentId: new mongoose.Types.ObjectId(agentId) });
    const transactions = await Transaction.find({ agentId: new mongoose.Types.ObjectId(agentId) });

    const entries = [];

    bookings.forEach(b => {
      entries.push({
        type: 'debit',
        docNo: b.docNo,
        description: b.description,
        amount: b.amount,
        date: new Date(b.date)
      });
    });

    transactions.forEach(t => {
      entries.push({
        type: t.type,
        docNo: t.docNo,
        description: t.description,
        amount: t.amount,
        date: new Date(t.date)
      });
    });

    // Sort all by date
    entries.sort((a, b) => a.date - b.date);

    // Running balance calculation
    let balance = 0;
    const ledger = entries.map(entry => {
      if (entry.type === 'debit') {
        balance += entry.amount;
      } else {
        balance -= entry.amount;
      }
      return { ...entry, balance };
    });

    res.json(ledger);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};
