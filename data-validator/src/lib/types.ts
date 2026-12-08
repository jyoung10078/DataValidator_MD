// Core domain types for the Data Validator

export type SupportedFileType = "csv" | "txt";

/** A single parsed row: column name → raw string value */
export type DataRecord = Record<string, string>;

/** The result of parsing a file into structured rows */
export interface ParsedFile {
  fileName: string;
  fileType: SupportedFileType;
  headers: string[];
  records: DataRecord[];
  parseErrors: string[];
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

export type ValidationSeverity = "error" | "warning" | "info";

export interface ValidationIssue {
  /** Row index (0-based) in the records array; null for file-level issues */
  rowIndex: number | null;
  /** Column name involved, if applicable */
  field: string | null;
  /** Raw cell value that triggered the issue */
  value: string | null;
  rule: string;
  message: string;
  severity: ValidationSeverity;
}

export interface ValidationResult {
  fileName: string;
  totalRecords: number;
  issues: ValidationIssue[];
  /** Convenience counts */
  summary: {
    errors: number;
    warnings: number;
    info: number;
  };
}

// ---------------------------------------------------------------------------
// Validation rules
// ---------------------------------------------------------------------------

export interface ValidationRule {
  /** Unique identifier shown in reports */
  id: string;
  description: string;
  severity: ValidationSeverity;
  /**
   * Run against every record. Return an issue if the record fails,
   * undefined otherwise.
   */
  validate(
    record: DataRecord,
    rowIndex: number,
    headers: string[]
  ): ValidationIssue | undefined;
}
