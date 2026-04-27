import fs from "fs";
import csv from "csv-parser";
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: "./.env" });

mongoose.connect(process.env.MONGO_URI);

// 🧩 Schema define (simple)
const NeedSchema = new mongoose.Schema({
  location: String,
  state: String,
  category: String,
  description: String,
  people_affected: Number,
  urgency: String
});

const Need = mongoose.model("Need", NeedSchema);

let data = [];

fs.createReadStream("final_dataset.csv")
  .pipe(csv())
  .on("data", (row) => {
    data.push({
      location: row.location,
      state: row.state,
      category: row.category,
      description: row.description,
      people_affected: Number(row.people_affected),
      urgency: row.urgency
    });
  })
  .on("end", async () => {
    await Need.insertMany(data);
    console.log("Data Imported ✅");
    process.exit();
  });