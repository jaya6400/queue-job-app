import axios from "axios";
import xml2js from "xml2js";
import { jobQueue } from "../queues/jobQueue";

const parser = new xml2js.Parser({ explicitArray: false });

export const importJobsFromFeed = async (feedUrl: string) => {
  try {
    const res = await axios.get(feedUrl);
    const jsonData = await parser.parseStringPromise(res.data);

    // Jobicy or HigherEdJobs RSS may differ — adjust mapping as needed
    const items = jsonData.rss.channel.item;
    const jobs = Array.isArray(items) ? items : [items];

    // Normalize structure
    const normalized = jobs.map((j: any) => ({
      job_id: j.guid || j.link,
      title: j.title,
      company: j["dc:creator"] || "Unknown",
      description: j.description,
      location: j.location || "N/A",
      url: j.link,
      source: feedUrl,
    }));

    await jobQueue.add("import", { jobs: normalized, fileName: feedUrl });
    console.log(`📥 Queued ${normalized.length} jobs from ${feedUrl}`);
  } catch (err) {
    console.error(`❌ Error fetching ${feedUrl}:`, err);
  }
};
