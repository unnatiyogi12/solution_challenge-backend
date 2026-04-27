import Need from "../models/Need.js";

export const getNeeds = async (req, res) => {
  try {
    const data = await Need.find();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};