import type { DataRecord, SchemaConfig, ValidationIssue, ValidationRule } from "../types";

/**
 * Flags any cell that is present in the header but has an empty or
 * whitespace-only value.
 *
 * Returns an issue for every failing field in the record (not just the first).
 *
 * When schemaConfig.requiredFields is non-empty only those specific field
 * names are checked. Otherwise every field is checked (the original behavior).
 */
export const requiredFieldsRule: ValidationRule = {
  id: "REQUIRED_FIELD",
  description: "Required fields must have a non-empty value.",
  severity: "error",

  validate(
    record: DataRecord,
    rowIndex: number,
    _headers: string[],
    schemaConfig?: SchemaConfig
  ): ValidationIssue[] {
    const fieldsToCheck =
      schemaConfig && schemaConfig.requiredFields.length > 0
        ? schemaConfig.requiredFields
        : Object.keys(record);

    const issues: ValidationIssue[] = [];

    for (const field of fieldsToCheck) {
      const value = record[field] ?? "";
      if (value.trim() === "") {
        issues.push({
          rowIndex,
          field,
          value,
          rule: "REQUIRED_FIELD",
          message: `Field "${field}" is empty.`,
          severity: "error",
        });
      }
    }

    return issues;
  },
};
