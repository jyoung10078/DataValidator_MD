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
   * Run against every record. Return one or more issues if the record fails,
   * undefined or empty array otherwise.
   */
  validate(
    record: DataRecord,
    rowIndex: number,
    headers: string[],
    schemaConfig?: SchemaConfig
  ): ValidationIssue | ValidationIssue[] | undefined;
  /**
   * Optional file-level check run once after all per-record passes.
   * Use this for rules that need to inspect the full record set (e.g. duplicates).
   */
  validateFile?(
    records: DataRecord[],
    headers: string[],
    schemaConfig?: SchemaConfig
  ): ValidationIssue[];
}

// ---------------------------------------------------------------------------
// Schema configuration (persisted in localStorage on the client)
// ---------------------------------------------------------------------------

/**
 * User-defined schema config that scopes validation to specific fields.
 * When requiredFields is non-empty, only those fields are checked for presence.
 * When dateFieldPatterns is non-empty, only columns matching those patterns are
 * checked for date format (instead of the built-in pattern list).
 */
export interface SchemaConfig {
  requiredFields: string[];
  dateFieldPatterns: string[];
}
