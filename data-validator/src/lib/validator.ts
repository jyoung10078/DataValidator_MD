import type { ParsedFile, ValidationResult, ValidationRule } from "./types";
import { requiredFieldsRule, dateFormatRule } from "./rules";

/** The default rule set applied to every file. */
export const DEFAULT_RULES: ValidationRule[] = [
  requiredFieldsRule,
  dateFormatRule,
];

/**
 * Run a set of validation rules against a parsed file and return a
 * consolidated ValidationResult.
 *
 * Rules are run in order. The first failing rule per record is reported
 * (one issue per rule per record). To collect all failures per record,
 * change the inner loop to not break early.
 */
export function validateFile(
  parsedFile: ParsedFile,
  rules: ValidationRule[] = DEFAULT_RULES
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

  for (let i = 0; i < parsedFile.records.length; i++) {
    const record = parsedFile.records[i];
    for (const rule of rules) {
      const issue = rule.validate(record, i, parsedFile.headers);
      if (issue) {
        issues.push(issue);
      }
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
