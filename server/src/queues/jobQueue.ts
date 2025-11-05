import { Queue } from "bullmq";
import { redisConnection } from "../workers/jobWorker";

export const jobQueue = new Queue("jobQueue", {
  connection: redisConnection,
});
