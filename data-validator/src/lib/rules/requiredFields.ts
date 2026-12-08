import type { DataRecord, ValidationIssue, ValidationRule } from "../types";

/**
 * Flags any cell that is present in the header but has an empty or
 * whitespace-only value.
 *
 * In practice you'll want to scope this to a specific list of required
 * columns once you know the schema. For now it fires on every blank cell
 * so you can see the shape of the data.
 */
export const requiredFieldsRule: ValidationRule = {
  id: "REQUIRED_FIELD",
  description: "Every field must have a non-empty value.",
  severity: "error",

  validate(
    record: DataRecord,
    rowIndex: number
  ): ValidationIssue | undefined {
    for (const [field, value] of Object.entries(record)) {
      if (value.trim() === "") {
        return {
          rowIndex,
          field,
          value,
          rule: "REQUIRED_FIELD",
          message: `Field "${field}" is empty.`,
          severity: "error",
        };
      }
    }
    return undefined;
  },
};
