import type { ValidationResult } from "./types";

/**
 * Converts a ValidationResult into a CSV string and triggers a browser
 * download. No library required — pure Blob URL approach.
 */
export function exportResultAsCsv(result: ValidationResult): void {
  const headers = ["File", "Row", "Field", "Rule", "Message", "Severity"];

  const rows = result.issues.map((issue) => [
    result.fileName,
    issue.rowIndex !== null ? String(issue.rowIndex + 1) : "",
    issue.field ?? "",
    issue.rule,
    issue.message.replace(/"/g, '""'), // escape embedded quotes
    issue.severity,
  ]);

  const csvLines = [headers, ...rows].map(
    (row) => row.map((cell) => `"${cell}"`).join(",")
  );
  const csvString = csvLines.join("\n");

  const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${result.fileName.replace(/\.[^.]+$/, "")}_validation_report.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

/**
 * Derive field-level breakdown from a ValidationResult's issues array.
 * Returns rows sorted by issue count descending.
 */
export interface FieldBreakdownRow {
  field: string;
  count: number;
  topRule: string;
  share: number; // 0–1 fraction of total issues
}

export function buildFieldBreakdown(result: ValidationResult): FieldBreakdownRow[] {
  const totalIssues = result.issues.length;
  if (totalIssues === 0) return [];

  const byField = new Map<string, { count: number; ruleCounts: Map<string, number> }>();

  for (const issue of result.issues) {
    const key = issue.field ?? "(file-level)";
    if (!byField.has(key)) {
      byField.set(key, { count: 0, ruleCounts: new Map() });
    }
    const entry = byField.get(key)!;
    entry.count++;
    entry.ruleCounts.set(issue.rule, (entry.ruleCounts.get(issue.rule) ?? 0) + 1);
  }

  return Array.from(byField.entries())
    .map(([field, { count, ruleCounts }]) => {
      const topRule = [...ruleCounts.entries()].sort((a, b) => b[1] - a[1])[0][0];
      return { field, count, topRule, share: count / totalIssues };
    })
    .sort((a, b) => b.count - a.count);
}

/**
 * Group issues by rule + field for the collapsed issue list.
 */
export interface IssueGroup {
  key: string;
  rule: string;
  field: string | null;
  severity: ValidationResult["issues"][number]["severity"];
  count: number;
  issues: ValidationResult["issues"];
}

export function groupIssues(result: ValidationResult): IssueGroup[] {
  const groups = new Map<string, IssueGroup>();

  for (const issue of result.issues) {
    const key = `${issue.rule}||${issue.field ?? ""}`;
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        rule: issue.rule,
        field: issue.field,
        severity: issue.severity,
        count: 0,
        issues: [],
      });
    }
    const g = groups.get(key)!;
    g.count++;
    g.issues.push(issue);
  }

  // Sort: errors first, then warnings, then info; within each by count desc
  const severityOrder = { error: 0, warning: 1, info: 2 };
  return [...groups.values()].sort(
    (a, b) =>
      severityOrder[a.severity] - severityOrder[b.severity] ||
      b.count - a.count
  );
}
