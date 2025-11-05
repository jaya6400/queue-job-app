import { Router } from "express";
import ImportLog from "../models/ImportLog";
import { importJobsFromFeed } from "../services/jobService";

const router = Router();

// Trigger import manually
router.post("/import", async (req, res) => {
  const { feedUrl } = req.body;
  if (!feedUrl) return res.status(400).json({ error: "feedUrl required" });

  await importJobsFromFeed(feedUrl);
  res.json({ message: "Import started", feedUrl });
});

// List import logs
router.get("/import-logs", async (_req, res) => {
  const logs = await ImportLog.find().sort({ createdAt: -1 }).limit(50);
  res.json(logs);
});

export default router;
