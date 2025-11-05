import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db";
import importRoutes from "./routes/importRoutes";
import testJobRoute from "./routes/testJob";
import { startCronJobs } from "./cron/cronJob";
import { jobWorker } from "./workers/jobWorker"; // initialize worker

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

startCronJobs();
app.use("/api", importRoutes);
app.use("/api", testJobRoute);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
