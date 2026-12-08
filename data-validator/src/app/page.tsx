"use client";

import { useState, useRef } from "react";
import type { ValidationResult } from "@/lib/types";

type ApiResponse = ValidationResult | { error: string; fileName?: string };

function isError(r: ApiResponse): r is { error: string; fileName?: string } {
  return "error" in r;
} 

export default function HomePage() {
  const [results, setResults] = useState<ApiResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;

    const form = new FormData();
    for (const file of Array.from(files)) {
      form.append("files", file);
    }

    setLoading(true);
    setResults([]);

    try {
      const res = await fetch("/api/validate", { method: "POST", body: form });
      const data: ApiResponse[] = await res.json();
      setResults(data);
    } catch {
      setResults([{ error: "Network error — could not reach the server." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Data Validator</h1>
          <p className="mt-1 text-gray-500">
            Upload CSV or TXT files to run validation checks on medical / claims
            data.
          </p>
        </div>

        {/* Drop zone */}
        <div
          className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors ${
            dragOver
              ? "border-blue-500 bg-blue-50"
              : "border-gray-300 bg-white hover:border-blue-400"
          }`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            handleFiles(e.dataTransfer.files);
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".csv,.txt"
            multiple
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
          {loading ? (
            <p className="text-blue-600 font-medium">Validating…</p>
          ) : (
            <>
              <p className="text-gray-600 font-medium">
                Drop files here or click to browse
              </p>
              <p className="text-sm text-gray-400 mt-1">.csv and .txt accepted</p>
            </>
          )}
        </div>

        {/* Results */}
        {results.map((result, i) => (
          <ResultCard key={i} result={result} />
        ))}
      </div>
    </main>
  );
}

function ResultCard({ result }: { result: ApiResponse }) {
  if (isError(result)) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <p className="font-semibold text-red-700">
          {result.fileName ?? "File"}: {result.error}
        </p>
      </div>
    );
  }

  const { fileName, totalRecords, issues, summary } = result;

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* File header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <div>
          <h2 className="font-semibold text-gray-800">{fileName}</h2>
          <p className="text-sm text-gray-400">{totalRecords} records</p>
        </div>
        <div className="flex gap-3 text-sm font-medium">
          <span className="px-2 py-1 rounded bg-red-100 text-red-700">
            {summary.errors} error{summary.errors !== 1 ? "s" : ""}
          </span>
          <span className="px-2 py-1 rounded bg-yellow-100 text-yellow-700">
            {summary.warnings} warning{summary.warnings !== 1 ? "s" : ""}
          </span>
          <span className="px-2 py-1 rounded bg-blue-100 text-blue-700">
            {summary.info} info
          </span>
        </div>
      </div>

      {/* Issues table */}
      {issues.length === 0 ? (
        <p className="px-6 py-4 text-green-600 font-medium">
          ✓ No issues found.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
              <tr>
                <th className="px-4 py-2 text-left">Row</th>
                <th className="px-4 py-2 text-left">Field</th>
                <th className="px-4 py-2 text-left">Rule</th>
                <th className="px-4 py-2 text-left">Message</th>
                <th className="px-4 py-2 text-left">Severity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {issues.map((issue, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="px-4 py-2 text-gray-500">
                    {issue.rowIndex !== null ? issue.rowIndex + 1 : "—"}
                  </td>
                  <td className="px-4 py-2 text-gray-700">
                    {issue.field ?? "—"}
                  </td>
                  <td className="px-4 py-2 font-mono text-gray-500 text-xs">
                    {issue.rule}
                  </td>
                  <td className="px-4 py-2 text-gray-800">{issue.message}</td>
                  <td className="px-4 py-2">
                    <SeverityBadge severity={issue.severity} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function SeverityBadge({
  severity,
}: {
  severity: "error" | "warning" | "info";
}) {
  const styles = {
    error: "bg-red-100 text-red-700",
    warning: "bg-yellow-100 text-yellow-700",
    info: "bg-blue-100 text-blue-700",
  };
  return (
    <span
      className={`px-2 py-0.5 rounded text-xs font-medium ${styles[severity]}`}
    >
      {severity}
    </span>
  );
}
