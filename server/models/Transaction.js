import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema({
  agentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Agent",
    required: true,
  },
  type: {
    type: String,
    enum: ["credit", "debit"],
    required: true,
  },
  description: String,
  amount: {
    type: Number,
    required: true,
  },
  transactionDate: { // 👈 transaction date
    type: Date,
    default:null,
  },
  travelDate: { // 👈 new field for travel date
    type: Date,
    default :null,
  }
});

export default mongoose.model("Transaction", transactionSchema);
