import mongoose from "mongoose";

const NeedSchema = new mongoose.Schema({
  location: String,
  state: String,
  category: String,
  description: String,
  people_affected: Number,
  urgency: String
});

export default mongoose.model("Need", NeedSchema);