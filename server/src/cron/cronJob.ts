import cron from "node-cron";
import { importAllFeeds } from "../services/jobService";

export const startCronJobs = () => {
  console.log("⏰ Starting job import cron...");

  // Every minute 
  cron.schedule("* * * * *", async () => {
    console.log("🕐 Running per minute job import...");
    await importAllFeeds();
  });
};

