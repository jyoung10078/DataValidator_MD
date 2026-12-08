import type { ParsedFile, SchemaConfig, ValidationResult, ValidationRule } from "./types";
import { requiredFieldsRule, dateFormatRule, duplicateRowsRule } from "./rules";

/** The default rule set applied to every file. */
export const DEFAULT_RULES: ValidationRule[] = [
  requiredFieldsRule,
  dateFormatRule,
  duplicateRowsRule,
];

/**
 * Run a set of validation rules against a parsed file and return a
 * consolidated ValidationResult.
 *
 * Rules are run in order. Per-record rules fire once per record; file-level
 * rules (validateFile) fire once after all records are processed.
 *
 * An optional SchemaConfig narrows which fields are checked by scoped rules.
 */
export function validateFile(
  parsedFile: ParsedFile,
  rules: ValidationRule[] = DEFAULT_RULES,
  schemaConfig?: SchemaConfig
): ValidationResult {
  const issues: ValidationResult["issues"] = [];

  // Promote parse errors to file-level validation issues
  for (const msg of parsedFile.parseErrors) {
    issues.push({
      rowIndex: null,
      field: null,
      value: null,
      rule: "PARSE_ERROR",
      message: msg,
      severity: "error",
    });
  }

  // Per-record pass
  for (let i = 0; i < parsedFile.records.length; i++) {
    const record = parsedFile.records[i];
    for (const rule of rules) {
      const result = rule.validate(record, i, parsedFile.headers, schemaConfig);
      if (!result) continue;
      if (Array.isArray(result)) {
        issues.push(...result);
      } else {
        issues.push(result);
      }
    }
  }

  // File-level pass (e.g. duplicate detection)
  for (const rule of rules) {
    if (typeof rule.validateFile === "function") {
      const fileIssues = rule.validateFile(parsedFile.records, parsedFile.headers, schemaConfig);
      issues.push(...fileIssues);
    }
  }

  const summary = {
    errors: issues.filter((v) => v.severity === "error").length,
    warnings: issues.filter((v) => v.severity === "warning").length,
    info: issues.filter((v) => v.severity === "info").length,
  };

  return {
    fileName: parsedFile.fileName,
    totalRecords: parsedFile.records.length,
    issues,
    summary,
  };
}
