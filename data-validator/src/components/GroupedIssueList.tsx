"use client";

import { useState } from "react";
import type { IssueGroup } from "@/lib/exportCsv";
import type { ValidationSeverity } from "@/lib/types";

interface Props {
  groups: IssueGroup[];
}

const severityStyles: Record<ValidationSeverity, string> = {
  error: "bg-red-100 text-red-700",
  warning: "bg-yellow-100 text-yellow-700",
  info: "bg-blue-100 text-blue-700",
};

type Filter = "all" | ValidationSeverity;

function SeverityBadge({ severity }: { severity: ValidationSeverity }) {
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${severityStyles[severity]}`}>
      {severity}
    </span>
  );
}

function GroupRow({ group }: { group: IssueGroup }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      {/* Summary row */}
      <tr
        className="hover:bg-gray-50 cursor-pointer select-none"
        onClick={() => setExpanded((v) => !v)}
      >
        <td className="px-4 py-3 w-6 text-gray-400 text-xs">
          {expanded ? "▼" : "▶"}
        </td>
        <td className="px-4 py-3 font-mono text-xs text-gray-600">{group.rule}</td>
        <td className="px-4 py-3 text-gray-700 font-medium">
          {group.field ?? <span className="italic text-gray-400">file-level</span>}
        </td>
        <td className="px-4 py-3">
          <SeverityBadge severity={group.severity} />
        </td>
        <td className="px-4 py-3 text-right">
          <span className="inline-flex items-center justify-center min-w-[2rem] px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 text-xs font-semibold">
            {group.count}
          </span>
        </td>
      </tr>

      {/* Expanded detail rows */}
      {expanded &&
        group.issues.map((issue, i) => (
          <tr key={i} className="bg-gray-50 border-t border-gray-100 text-xs">
            <td className="px-4 py-2 text-gray-300">└</td>
            <td className="px-4 py-2 text-gray-400">
              Row {issue.rowIndex !== null ? issue.rowIndex + 1 : "—"}
            </td>
            <td className="px-4 py-2 text-gray-500 col-span-2" colSpan={2}>
              {issue.message}
            </td>
            <td className="px-4 py-2 text-right text-gray-400">
              {issue.value ? (
                <code className="bg-gray-100 px-1 rounded">{issue.value}</code>
              ) : null}
            </td>
          </tr>
        ))}
    </>
  );
}

export function GroupedIssueList({ groups }: Props) {
  const [filter, setFilter] = useState<Filter>("all");

  const filtered =
    filter === "all" ? groups : groups.filter((g) => g.severity === filter);

  const counts = {
    all: groups.reduce((s, g) => s + g.count, 0),
    error: groups.filter((g) => g.severity === "error").reduce((s, g) => s + g.count, 0),
    warning: groups.filter((g) => g.severity === "warning").reduce((s, g) => s + g.count, 0),
    info: groups.filter((g) => g.severity === "info").reduce((s, g) => s + g.count, 0),
  };

  return (
    <div>
      {/* Filter bar */}
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mr-2">
          Issues
        </h3>
        {(["all", "error", "warning", "info"] as Filter[]).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              filter === f
                ? "bg-gray-800 text-white"
                : "bg-gray-100 text-gray-500 hover:bg-gray-200"
            }`}
          >
            {f === "all" ? `All (${counts.all})` : `${f} (${counts[f]})`}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-gray-400 italic py-2">
          No issues matching this filter.
        </p>
      ) : (
        <div className="rounded-lg border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-400 text-xs uppercase">
              <tr>
                <th className="px-4 py-2 w-6" />
                <th className="px-4 py-2 text-left">Rule</th>
                <th className="px-4 py-2 text-left">Field</th>
                <th className="px-4 py-2 text-left">Severity</th>
                <th className="px-4 py-2 text-right">Count</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((group) => (
                <GroupRow key={group.key} group={group} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
