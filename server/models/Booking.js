import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  agentId: { type: mongoose.Schema.Types.ObjectId, ref: "Agent", required: true },
  amount: { type: Number, required: true },
  description: { type: String },
  travelDate: { type: Date, required: true }, // user selects
  transactionId: { type: mongoose.Schema.Types.ObjectId, ref: "Transaction" },
},
{timestamps : true});

export default mongoose.model("Booking", bookingSchema);
