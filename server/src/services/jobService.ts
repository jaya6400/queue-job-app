import axios from "axios";
import xml2js from "xml2js";
import { jobQueue } from "../queues/jobQueue";
import https from "https";

// ✅ Feed URLs provided in the assignment
export const FEED_URLS = [
  "https://jobicy.com/?feed=job_feed",
  "https://jobicy.com/?feed=job_feed&job_categories=smm&job_types=full-time",
  "https://jobicy.com/?feed=job_feed&job_categories=seller&job_types=full-time&search_region=france",
  "https://jobicy.com/?feed=job_feed&job_categories=design-multimedia",
  "https://jobicy.com/?feed=job_feed&job_categories=data-science",
  "https://jobicy.com/?feed=job_feed&job_categories=copywriting",
  "https://jobicy.com/?feed=job_feed&job_categories=business",
  "https://jobicy.com/?feed=job_feed&job_categories=management",
  "https://www.higheredjobs.com/rss/articleFeed.cfm",
];

// ✅ XML parser setup
const parser = new xml2js.Parser({ explicitArray: false });

// ✅ HTTPS agent (for Docker, avoids SSL issues)
const agent = new https.Agent({
  rejectUnauthorized: false,
});

// ✅ Import one feed
export const importJobsFromFeed = async (feedUrl: string) => {
  try {
    console.log(`📥 Fetching feed: ${feedUrl}`);

    const res = await axios.get(feedUrl, {
      responseType: "text", // force plain text
      httpsAgent: agent,
      timeout: 20000,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0 Safari/537.36",
        Accept: "application/rss+xml, application/xml, text/xml, */*;q=0.9",
      },
    });

    // Parse XML → JSON
    const xmlData = res.data;
    const jsonData = await parser.parseStringPromise(xmlData);

    // Handle both Jobicy and HigherEdJobs structures
    const items =
      jsonData?.rss?.channel?.item ||
      jsonData?.feed?.entry ||
      [];

    const jobs = Array.isArray(items) ? items : [items];

    // Normalize job format
    const normalized = jobs.map((j: any) => ({
      job_id: j.guid?._ || j.guid || j.link,
      title: j.title?._ || j.title || "Untitled Job",
      company: j["dc:creator"] || j.author?.name || "Unknown",
      description: j.description || j.summary || "",
      location: j.location || j["geo:location"] || "N/A",
      url: typeof j.link === "string" ? j.link : j.link?.href || "",
      source: feedUrl,
    }));

    // Push into BullMQ queue
    await jobQueue.add("import", { jobs: normalized, fileName: feedUrl });
    console.log(`✅ Queued ${normalized.length} jobs from ${feedUrl}`);
  } catch (err: any) {
    if (err.response) {
      console.error(
        `❌ [${feedUrl}] HTTP ${err.response.status}: ${err.response.statusText}`
      );
    } else if (err.request) {
      console.error(`❌ [${feedUrl}] No response received:`, feedUrl);
    } else {
      console.error(`❌ [${feedUrl}] Error:`, err.message);
    }
  }
};

// ✅ Import all feeds (for cron job)
export const importAllFeeds = async () => {
  for (const feed of FEED_URLS) {
    await importJobsFromFeed(feed);
  }
};
