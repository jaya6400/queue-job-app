import ImportHistoryTable from "../app/components/ImportHistoryTable";

async function getImportLogs() {
  // In real app, fetch from backend API
  // Example endpoint: http://localhost:4000/api/import-logs
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
  const res = await fetch(`${apiUrl}/api/import-logs`, { cache: "no-store" });  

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