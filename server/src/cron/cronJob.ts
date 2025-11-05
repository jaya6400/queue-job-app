import cron from "node-cron";
import { importAllFeeds } from "../services/jobService";

export const startCronJobs = () => {
  console.log("⏰ Starting job import cron...");

  // Run job every hour 
  cron.schedule("0 * * * *", async () => { // for testing: use * * * * * (runs job every minute)
    console.log("🕐 Running job import every hour..."); 
    await importAllFeeds();
  });
};

