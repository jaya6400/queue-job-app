import mongoose from "mongoose";

const importLogSchema = new mongoose.Schema(
  {
    fileName: String,
    totalFetched: Number,
    totalImported: Number,
    newJobs: Number,
    updatedJobs: Number,
    failedJobs: Number,
    failedReasons: [String],
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model("ImportLog", importLogSchema);
