//mock data
import ImportHistoryTable from "./components/ImportHistoryTable";

async function getImportLogs() {
  // 🧠 Backend not ready — use mock data instead of fetch
  return [
    {
      _id: "1",
      fileName: "https://jobicy.com/?feed=job_feed",
      totalFetched: 100,
      totalImported: 95,
      newJobs: 60,
      updatedJobs: 25,
      failedJobs: 10,
      timestamp: new Date().toISOString(),
    },
    {
      _id: "2",
      fileName: "https://www.higheredjobs.com/rss/articleFeed.cfm",
      totalFetched: 50,
      totalImported: 50,
      newJobs: 45,
      updatedJobs: 5,
      failedJobs: 0,
      timestamp: new Date().toISOString(),
    },
  ];
}

export default async function HomePage() {
  const logs = await getImportLogs();

  return (
    <main className="min-h-screen flex flex-col items-center justify-start p-8">
      <ImportHistoryTable logs={logs} />
    </main>
  );
}
