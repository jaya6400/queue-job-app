"use client";

import React from "react";

interface ImportLog {
  _id: string;
  fileName: string;
  totalFetched: number;
  totalImported: number;
  newJobs: number;
  updatedJobs: number;
  failedJobs: number;
  timestamp: string;
}

interface Props {
  logs: ImportLog[];
}

const ImportHistoryTable: React.FC<Props> = ({ logs }) => {
  return (
    <div className="table-container">
      <h1 className="text-2xl font-bold mb-4 text-center">Import History</h1>

      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className="table-header">File Name</th>
            <th className="table-header text-center">Total</th>
            <th className="table-header text-center">New</th>
            <th className="table-header text-center">Updated</th>
            <th className="table-header text-center">Failed</th>
            <th className="table-header text-center">Timestamp</th>
          </tr>
        </thead>

        <tbody>
          {logs.length === 0 ? (
            <tr>
              <td
                colSpan={6}
                className="py-6 text-center text-gray-500 italic border-t"
              >
                No import logs available.
              </td>
            </tr>
          ) : (
            logs.map((log) => (
              <tr key={log._id} className="hover:bg-gray-50">
                <td className="table-cell">{log.fileName}</td>
                <td className="table-cell text-center">{log.totalImported}</td>
                <td className="table-cell text-center text-green-600 font-medium">
                  {log.newJobs}
                </td>
                <td className="table-cell text-center text-blue-600 font-medium">
                  {log.updatedJobs}
                </td>
                <td className="table-cell text-center text-red-600 font-medium">
                  {log.failedJobs}
                </td>
                <td className="table-cell text-center">
                  {new Date(log.timestamp).toLocaleString()}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ImportHistoryTable;
