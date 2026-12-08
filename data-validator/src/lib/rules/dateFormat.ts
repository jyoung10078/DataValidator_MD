import type { DataRecord, ValidationIssue, ValidationRule } from "../types";

/**
 * Common date column name fragments (case-insensitive).
 * Any header containing one of these substrings is treated as a date field.
 */
const DATE_FIELD_PATTERNS = ["date", "dob", "dos", "discharge", "admit"];

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/; // YYYY-MM-DD
const US_DATE_RE = /^\d{2}\/\d{2}\/\d{4}$/; // MM/DD/YYYY

function isDateColumn(header: string): boolean {
  const lower = header.toLowerCase();
  return DATE_FIELD_PATTERNS.some((p) => lower.includes(p));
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
 * Empty values are ignored here — the REQUIRED_FIELD rule handles those.
 */
export const dateFormatRule: ValidationRule = {
  id: "DATE_FORMAT",
  description: "Date fields must be in YYYY-MM-DD or MM/DD/YYYY format.",
  severity: "error",

  validate(
    record: DataRecord,
    rowIndex: number,
    headers: string[]
  ): ValidationIssue | undefined {
    for (const header of headers) {
      if (!isDateColumn(header)) continue;
      const value = record[header];
      if (!value || value.trim() === "") continue; // skip empties
      if (!isValidDate(value.trim())) {
        return {
          rowIndex,
          field: header,
          value,
          rule: "DATE_FORMAT",
          message: `"${header}" value "${value}" is not a recognized date format (expected YYYY-MM-DD or MM/DD/YYYY).`,
          severity: "error",
        };
      }
    }
    return undefined;
  },
};
