import type { DataRecord, ValidationIssue, ValidationRule } from "../types";

/**
 * Detects rows that are exact duplicates of an earlier row (all field values
 * identical). The first occurrence is kept clean; every subsequent duplicate
 * is flagged with a DUPLICATE_ROW error.
 *
 * This rule operates at the file level (validateFile) because it needs to
 * compare rows against each other.
 */
export const duplicateRowsRule: ValidationRule = {
  id: "DUPLICATE_ROW",
  description: "Rows must be unique across all fields.",
  severity: "error",

  // Per-record method is required by the interface but unused for this rule.
  validate(): undefined {
    return undefined;
  },

  validateFile(records: DataRecord[]): ValidationIssue[] {
    const seen = new Map<string, number>(); // serialized row → first rowIndex
    const issues: ValidationIssue[] = [];

    for (let i = 0; i < records.length; i++) {
      // Stable serialization: sort keys so column order doesn't matter
      const key = JSON.stringify(
        Object.fromEntries(
          Object.entries(records[i]).sort(([a], [b]) => a.localeCompare(b))
        )
      );

      if (seen.has(key)) {
        const firstRow = seen.get(key)! + 1; // convert to 1-based for messaging
        issues.push({
          rowIndex: i,
          field: null,
          value: null,
          rule: "DUPLICATE_ROW",
          message: `Row ${i + 1} is an exact duplicate of row ${firstRow}.`,
          severity: "error",
        });
      } else {
        seen.set(key, i);
      }
    }

    return issues;
  },
};
