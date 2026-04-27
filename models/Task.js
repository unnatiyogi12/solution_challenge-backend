import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  need: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Need",
    required: true
  },

  status: {
    type: String,
    enum: ["pending", "completed"],
    default: "pending"
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model("Task", taskSchema);