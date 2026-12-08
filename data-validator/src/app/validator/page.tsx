"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { ValidationResult } from "@/lib/types";
import { useSessionResults } from "@/hooks/useSessionResults";
import { useSchemaConfig } from "@/hooks/useSchemaConfig";
import { SchemaConfigPanel } from "@/components/SchemaConfigPanel";
import { FileResultCard } from "@/components/FileResultCard";
import { Spinner } from "@/components/Spinner";

type ApiResponse = ValidationResult | { error: string; fileName?: string };

function isError(r: ApiResponse): r is { error: string; fileName?: string } {
  return "error" in r;
}

function isValidationResult(r: ApiResponse): r is ValidationResult {
  return !isError(r);
}

/** Aggregate summary across all successful results for the page-level bar. */
function buildAggregate(results: ApiResponse[]) {
  const successes = results.filter(isValidationResult);
  return {
    files: successes.length,
    records: successes.reduce((s, r) => s + r.totalRecords, 0),
    errors: successes.reduce((s, r) => s + r.summary.errors, 0),
    warnings: successes.reduce((s, r) => s + r.summary.warnings, 0),
  };
}

export default function HomePage() {
  const { results, updateResults, clearResults } = useSessionResults();
  const schemaHook = useSchemaConfig();
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;

    const form = new FormData();
    for (const file of Array.from(files)) {
      form.append("files", file);
    }

    // Attach schema config if the user has configured anything
    const { config } = schemaHook;
    if (config.requiredFields.length > 0 || config.dateFieldPatterns.length > 0) {
      form.append("schemaConfig", JSON.stringify(config));
    }

    setLoading(true);
    updateResults([]);

    try {
      const res = await fetch("/api/validate", { method: "POST", body: form });
      const data: ApiResponse[] = await res.json();
      updateResults(data);
    } catch {
      updateResults([{ error: "Network error — could not reach the server." }]);
    } finally {
      setLoading(false);
    }
  }

  const agg = buildAggregate(results);
  const hasResults = results.length > 0;

  return (
    <>
      {/* Schema config drawer */}
      <SchemaConfigPanel
        hook={schemaHook}
        open={configOpen}
        onClose={() => setConfigOpen(false)}
      />

      <main className="min-h-screen bg-gray-50">
        {/* Top nav bar */}
        <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between">
          <div>
            <Link href="/" className="text-xs text-gray-400 hover:text-gray-600 transition-colors mb-1 flex items-center gap-1">
              <svg className="w-3 h-3" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 12L6 8l4-4" />
              </svg>
              Back
            </Link>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">
              DataValidator
            </h1>
            <p className="text-xs text-gray-400 mt-0.5">
              Medical &amp; claims data quality checks
            </p>
          </div>
          <div className="flex items-center gap-3">
            {hasResults && (
              <button
                onClick={clearResults}
                className="text-sm text-gray-400 hover:text-red-500 transition-colors"
              >
                Clear results
              </button>
            )}
            <button
              onClick={() => setConfigOpen(true)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:border-gray-400 transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="8" cy="8" r="2" />
                <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3.05 3.05l1.42 1.42M11.53 11.53l1.42 1.42M3.05 12.95l1.42-1.42M11.53 4.47l1.42-1.42" strokeLinecap="round" />
              </svg>
              Schema config
              {(schemaHook.config.requiredFields.length > 0 || schemaHook.config.dateFieldPatterns.length > 0) && (
                <span className="w-2 h-2 rounded-full bg-blue-500" />
              )}
            </button>
          </div>
        </header>

        <div className="max-w-5xl mx-auto px-8 py-8 space-y-6">
          {/* Upload zone */}
          <div
            className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${
              dragOver
                ? "border-blue-500 bg-blue-50 scale-[1.01]"
                : "border-gray-300 bg-white hover:border-blue-400 hover:bg-blue-50/30"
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
              <div className="flex justify-center">
                <Spinner label="Validating files…" />
              </div>
            ) : (
              <>
                <div className="flex justify-center mb-3">
                  <svg className="w-10 h-10 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75z" />
                  </svg>
                </div>
                <p className="text-gray-600 font-medium">Drop files here or click to browse</p>
                <p className="text-sm text-gray-400 mt-1">.csv and .txt accepted — multiple files at once</p>
              </>
            )}
          </div>

          {/* Aggregate summary bar — shown when multiple files are present */}
          {hasResults && agg.files > 1 && (
            <div className="rounded-2xl border border-gray-200 bg-white px-6 py-4 flex items-center gap-6 shadow-sm flex-wrap">
              <span className="text-sm font-semibold text-gray-700">
                {agg.files} files
              </span>
              <span className="text-sm text-gray-500">
                {agg.records.toLocaleString()} total records
              </span>
              <div className="flex items-center gap-3 ml-auto flex-wrap">
                {agg.errors > 0 && (
                  <span className="px-2 py-1 rounded-lg text-xs font-semibold bg-red-100 text-red-700">
                    {agg.errors} error{agg.errors !== 1 ? "s" : ""}
                  </span>
                )}
                {agg.warnings > 0 && (
                  <span className="px-2 py-1 rounded-lg text-xs font-semibold bg-yellow-100 text-yellow-700">
                    {agg.warnings} warning{agg.warnings !== 1 ? "s" : ""}
                  </span>
                )}
                {agg.errors === 0 && agg.warnings === 0 && (
                  <span className="px-2 py-1 rounded-lg text-xs font-semibold bg-green-100 text-green-700">
                    All clean
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Per-file results */}
          {results.map((result, i) =>
            isError(result) ? (
              <div
                key={i}
                className="rounded-2xl border border-red-200 bg-red-50 px-6 py-4"
              >
                <p className="font-semibold text-red-700">
                  {result.fileName ?? "File"}: {result.error}
                </p>
              </div>
            ) : (
              <FileResultCard key={i} result={result} />
            )
          )}
        </div>
      </main>
    </>
  );
}
