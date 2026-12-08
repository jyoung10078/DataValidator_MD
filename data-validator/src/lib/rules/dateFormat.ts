import type { DataRecord, SchemaConfig, ValidationIssue, ValidationRule } from "../types";

/**
 * Default date column name fragments (case-insensitive).
 * Any header containing one of these substrings is treated as a date field
 * when no schemaConfig.dateFieldPatterns are provided.
 */
const DEFAULT_DATE_PATTERNS = ["date", "dob", "dos", "discharge", "admit"];

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/; // YYYY-MM-DD
const US_DATE_RE = /^\d{2}\/\d{2}\/\d{4}$/; // MM/DD/YYYY

function isDateColumn(header: string, patterns: string[]): boolean {
  const lower = header.toLowerCase();
  return patterns.some((p) => lower.includes(p.toLowerCase()));
}

function isValidDate(value: string): boolean {
  if (!ISO_DATE_RE.test(value) && !US_DATE_RE.test(value)) return false;
  const d = new Date(value);
  return !isNaN(d.getTime());
}

/**
 * Checks that any column whose name suggests it holds a date contains a
 * value in YYYY-MM-DD or MM/DD/YYYY format.
 *
 * Returns an issue for every failing date column in the record (not just
 * the first), so a record with two bad date fields produces two issues.
 *
 * When schemaConfig.dateFieldPatterns is non-empty those patterns are used
 * instead of the built-in defaults.
 *
 * Empty values are ignored here — the REQUIRED_FIELD rule handles those.
 */
export const dateFormatRule: ValidationRule = {
  id: "DATE_FORMAT",
  description: "Date fields must be in YYYY-MM-DD or MM/DD/YYYY format.",
  severity: "error",

  validate(
    record: DataRecord,
    rowIndex: number,
    headers: string[],
    schemaConfig?: SchemaConfig
  ): ValidationIssue[] {
    const patterns =
      schemaConfig && schemaConfig.dateFieldPatterns.length > 0
        ? schemaConfig.dateFieldPatterns
        : DEFAULT_DATE_PATTERNS;

    const issues: ValidationIssue[] = [];

    for (const header of headers) {
      if (!isDateColumn(header, patterns)) continue;
      const value = record[header];
      if (!value || value.trim() === "") continue; // skip empties
      if (!isValidDate(value.trim())) {
        issues.push({
          rowIndex,
          field: header,
          value,
          rule: "DATE_FORMAT",
          message: `"${header}" value "${value}" is not a recognized date format (expected YYYY-MM-DD or MM/DD/YYYY).`,
          severity: "error",
        });
      }
    }

    return issues;
  },
};
