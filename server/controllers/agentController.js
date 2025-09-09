import Agent from "../models/Agent.js";
import Booking from "../models/Booking.js";
import Transaction from "../models/Transaction.js";

// ✅ Get all agents
export const getAllAgents = async (req, res) => {
  try {
    const agents = await Agent.find();
    res.json(agents);
  } catch (error) {
    console.error("Error fetching agents:", error);
    res.status(500).json({ message: "Failed to fetch agents" });
  }
};

// ✅ Create new agent
export const createAgent = async (req, res) => {
  try {
    const newAgent = new Agent(req.body);
    await newAgent.save();
    res.status(201).json(newAgent);
  } catch (error) {
    console.error("Error creating agent:", error);
    res.status(500).json({ message: "Failed to create agent" });
  }
};

// ✅ Update agent
export const updateAgent = async (req, res) => {
  try {
    const agent = await Agent.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!agent) {
      return res.status(404).json({ message: "Agent not found" });
    }
    res.json(agent);
  } catch (error) {
    console.error("Error updating agent:", error);
    res.status(500).json({ message: "Failed to update agent" });
  }
};


// controllers/agentController.js
export const deleteAgent = async (req, res) => {
  try {
    const agentId = req.params.id;
    console.log("🟢 Delete request for agent:", agentId);

    // Check if agent exists
    const agent = await Agent.findById(agentId);
    if (!agent) {
      console.log("❌ Agent not found");
      return res.status(404).json({ message: "Agent not found" });
    }

    // Check bookings
    const bookingsCount = await Booking.countDocuments({ agentId });
    console.log("📌 Bookings found:", bookingsCount);
    if (bookingsCount > 0) {
      return res.status(400).json({
        message: "Cannot delete agent with active bookings. Please delete their bookings first.",
      });
    }

    // Check transactions
    const transactionsCount = await Transaction.countDocuments({ agentId });
    console.log("📌 Transactions found:", transactionsCount);
    if (transactionsCount > 0) {
      return res.status(400).json({
        message: "Cannot delete agent with active transactions. Please delete their transactions first.",
      });
    }

    // Safe delete
    await Agent.findByIdAndDelete(agentId);
    console.log("✅ Agent deleted successfully");

    res.json({ message: "Agent deleted successfully" });
  } catch (error) {
    console.error("🔥 Delete agent error:", error);
    res.status(500).json({ message: "Server error while deleting agent", error: error.message });
  }
};
// ✅ Get single agent by ID
export const getAgentById = async (req, res) => {
  try {
    const agent = await Agent.findById(req.params.id);
    if (!agent) {
      return res.status(404).json({ message: "Agent not found" });
    }
    res.json(agent);
  } catch (error) {
    console.error("Error fetching agent:", error);
    res.status(500).json({ message: "Failed to fetch agent" });
  }
};

// ✅ Get total agent count
export const getAgentCount = async (req, res) => {
  try {
    const totalAgents = await Agent.countDocuments();
    res.json({ totalAgents });
  } catch (error) {
    console.error("Error fetching agent count:", error);
    res.status(500).json({ message: "Server Error" });
  }
};
