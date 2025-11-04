import ImportHistoryTable from "../app/components/ImportHistoryTable";

async function getImportLogs() {
  // In real app, fetch from backend API
  // Example endpoint: http://localhost:4000/api/import-logs
  const res = await fetch("http://localhost:4000/api/import-logs", {
    cache: "no-store", // disable caching for dev
  });

  if (!res.ok) {
    return [];
  }

  return res.json();
}

export default async function HomePage() {
  const logs = await getImportLogs();

  return (
    <main className="min-h-screen flex flex-col items-center justify-start p-8">
      <ImportHistoryTable logs={logs} />
    </main>
  );
}