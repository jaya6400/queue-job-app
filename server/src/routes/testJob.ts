import { Router } from "express";
import { Queue } from "bullmq";
import { redisConnection } from "../workers/jobWorker";

const router = Router();
const jobQueue = new Queue("jobQueue", { connection: redisConnection });

router.get("/enqueue-test-job", async (req, res) => {
  const jobs = [
    { job_id: "1", title: "Software Engineer" },
    { job_id: "2", title: "Backend Developer" },
  ];

  await jobQueue.add("testImport", { jobs, fileName: "sample.csv" });
  res.send({ message: "✅ Test job enqueued!" });
});

export default router;
