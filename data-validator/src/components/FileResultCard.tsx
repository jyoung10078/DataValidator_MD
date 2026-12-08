"use client";

import { useState } from "react";
import type { ValidationResult } from "@/lib/types";
import { buildFieldBreakdown, groupIssues } from "@/lib/exportCsv";
import { HealthScoreRing } from "./HealthScoreRing";
import { FieldBreakdownTable } from "./FieldBreakdownTable";
import { GroupedIssueList } from "./GroupedIssueList";
import { ExportButton } from "./ExportButton";

interface Props {
  result: ValidationResult;
}

function plural(n: number, word: string) {
  return `${n} ${word}${n !== 1 ? "s" : ""}`;
}

export function FileResultCard({ result }: Props) {
  const [expanded, setExpanded] = useState(true);

  const { fileName, totalRecords, issues, summary } = result;

  // Records that have no issues at all
  const affectedRows = new Set(
    issues.filter((i) => i.rowIndex !== null).map((i) => i.rowIndex)
  );
  const cleanRecords = totalRecords - affectedRows.size;
  const hasIssues = issues.length > 0;

  const breakdown = buildFieldBreakdown(result);
  const groups = groupIssues(result);

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Card header — always visible */}
      <div
        className="flex items-center gap-4 px-6 py-4 border-b border-gray-100 cursor-pointer select-none hover:bg-gray-50 transition-colors"
        onClick={() => setExpanded((v) => !v)}
      >
        {/* Health ring */}
        <HealthScoreRing cleanRecords={cleanRecords} totalRecords={totalRecords} />

        {/* File info */}
        <div className="flex-1 min-w-0">
          <h2 className="font-semibold text-gray-900 truncate">{fileName}</h2>
          <p className="text-sm text-gray-400 mt-0.5">
            {plural(totalRecords, "record")} —{" "}
            {hasIssues ? plural(issues.length, "issue") : "no issues"}
          </p>
        </div>

        {/* Severity pills */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {summary.errors > 0 && (
            <span className="px-2 py-1 rounded-lg text-xs font-semibold bg-red-100 text-red-700">
              {plural(summary.errors, "error")}
            </span>
          )}
          {summary.warnings > 0 && (
            <span className="px-2 py-1 rounded-lg text-xs font-semibold bg-yellow-100 text-yellow-700">
              {plural(summary.warnings, "warning")}
            </span>
          )}
          {summary.info > 0 && (
            <span className="px-2 py-1 rounded-lg text-xs font-semibold bg-blue-100 text-blue-700">
              {summary.info} info
            </span>
          )}
          {!hasIssues && (
            <span className="px-2 py-1 rounded-lg text-xs font-semibold bg-green-100 text-green-700">
              Clean
            </span>
          )}
          <ExportButton result={result} />
          <span className="text-gray-300 text-sm ml-1">{expanded ? "▲" : "▼"}</span>
        </div>
      </div>

      {/* Expanded body */}
      {expanded && (
        <div className="px-6 py-6 space-y-8">
          {!hasIssues ? (
            <div className="flex flex-col items-center py-6 text-green-600 gap-2">
              <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="font-semibold text-lg">All records passed</p>
              <p className="text-sm text-green-500">No issues found in this file.</p>
            </div>
          ) : (
            <>
              {breakdown.length > 0 && <FieldBreakdownTable rows={breakdown} />}
              <GroupedIssueList groups={groups} />
            </>
          )}
        </div>
      )}
    </div>
  );
}
