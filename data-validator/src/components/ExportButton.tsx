"use client";

import { exportResultAsCsv } from "@/lib/exportCsv";
import type { ValidationResult } from "@/lib/types";

interface Props {
  result: ValidationResult;
}

export function ExportButton({ result }: Props) {
  return (
    <button
      onClick={() => exportResultAsCsv(result)}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium transition-colors"
      title="Download issues as CSV"
    >
      <svg
        className="w-4 h-4"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="M8 2v8M5 7l3 3 3-3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M3 12h10" strokeLinecap="round" />
      </svg>
      Export CSV
    </button>
  );
}
