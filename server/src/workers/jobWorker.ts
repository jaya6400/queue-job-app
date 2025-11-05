import { Worker, Job } from "bullmq";
import IORedis from "ioredis";
import JobModel from "../models/Job";
import ImportLog from "../models/ImportLog";

export const redisConnection = new IORedis({
  host: process.env.REDIS_HOST || "redis",
  port: Number(process.env.REDIS_PORT) || 6379,
  maxRetriesPerRequest: null, // ✅ Required by BullMQ
});

export const jobWorker = new Worker(
  "jobQueue",
  async (job: Job) => {
    const { jobs, fileName } = job.data;

    let totalFetched = jobs.length;
    let newJobs = 0;
    let updatedJobs = 0;
    let failedJobs = 0;
    const failedReasons: string[] = [];

    for (const j of jobs) {
      try {
        const existing = await JobModel.findOne({ job_id: j.job_id });
        if (existing) {
          await JobModel.updateOne({ job_id: j.job_id }, j);
          updatedJobs++;
        } else {
          await JobModel.create(j);
          newJobs++;
        }
      } catch (err: any) {
        failedJobs++;
        failedReasons.push(err.message);
      }
    }

    await ImportLog.create({
      fileName,
      totalFetched,
      totalImported: totalFetched - failedJobs,
      newJobs,
      updatedJobs,
      failedJobs,
      failedReasons,
    });

    console.log(`✅ Imported from ${fileName}: ${totalFetched} jobs`);
  },
  { connection: redisConnection, concurrency: 3 }
);

jobWorker.on("failed", (job, err) => {
  console.error(`❌ Job ${job} failed:`, err);
});
