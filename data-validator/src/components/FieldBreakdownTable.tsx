"use client";

import type { FieldBreakdownRow } from "@/lib/exportCsv";

interface Props {
  rows: FieldBreakdownRow[];
}

export function FieldBreakdownTable({ rows }: Props) {
  if (rows.length === 0) return null;

  const maxCount = rows[0].count; // already sorted desc

  return (
    <div>
      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
        Issues by field
      </h3>
      <div className="rounded-lg border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-400 text-xs uppercase">
            <tr>
              <th className="px-4 py-2 text-left">Field</th>
              <th className="px-4 py-2 text-left">Top rule</th>
              <th className="px-4 py-2 text-left w-48">Distribution</th>
              <th className="px-4 py-2 text-right">Issues</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {rows.map((row) => (
              <tr key={row.field} className="hover:bg-gray-50">
                <td className="px-4 py-2 font-medium text-gray-800">
                  {row.field}
                </td>
                <td className="px-4 py-2 font-mono text-xs text-gray-500">
                  {row.topRule}
                </td>
                <td className="px-4 py-2">
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden w-full">
                    <div
                      className="h-full bg-red-400 rounded-full transition-all"
                      style={{ width: `${(row.count / maxCount) * 100}%` }}
                    />
                  </div>
                </td>
                <td className="px-4 py-2 text-right font-semibold text-gray-700">
                  {row.count}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
