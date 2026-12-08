import type { DataRecord, ParsedFile, SupportedFileType } from "./types";

/**
 * Detect the file type from the extension.
 * Throws if the extension is not supported.
 */
export function detectFileType(fileName: string): SupportedFileType {
  const ext = fileName.split(".").pop()?.toLowerCase();
  if (ext === "csv") return "csv";
  if (ext === "txt") return "txt";
  throw new Error(
    `Unsupported file type ".${ext}". Only .csv and .txt are accepted.`
  );
}

/**
 * Split a CSV line into fields, respecting double-quoted values that may
 * contain commas or embedded quotes (RFC 4180 subset).
 */
export function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = "";
  let insideQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];

    if (insideQuotes) {
      if (ch === '"') {
        // Escaped quote: ""
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          insideQuotes = false;
        }
      } else {
        current += ch;
      }
    } else {
      if (ch === '"') {
        insideQuotes = true;
      } else if (ch === ",") {
        fields.push(current.trim());
        current = "";
      } else {
        current += ch;
      }
    }
  }

  fields.push(current.trim());
  return fields;
}

/**
 * Parse a pipe-delimited or tab-delimited TXT file.
 * Tries pipe first; falls back to tab.
 */
function parseTxtLine(line: string, delimiter: string): string[] {
  return line.split(delimiter).map((f) => f.trim());
}

function detectTxtDelimiter(headerLine: string): string {
  if (headerLine.includes("|")) return "|";
  if (headerLine.includes("\t")) return "\t";
  // Fall back to comma so a .txt file that is actually CSV still works
  return ",";
}

/**
 * Parse raw file content into a structured ParsedFile object.
 *
 * @param content  The full text content of the file.
 * @param fileName The original file name (used to detect type and for reporting).
 */
export function parseFileContent(content: string, fileName: string): ParsedFile {
  const fileType = detectFileType(fileName);
  const parseErrors: string[] = [];

  // Normalize line endings and split
  const lines = content
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n")
    .filter((l) => l.trim() !== "");

  if (lines.length === 0) {
    return {
      fileName,
      fileType,
      headers: [],
      records: [],
      parseErrors: ["File is empty."],
    };
  }

  // Choose the split strategy
  const splitLine =
    fileType === "csv"
      ? (line: string) => parseCsvLine(line)
      : (() => {
          const delimiter = detectTxtDelimiter(lines[0]);
          return (line: string) => parseTxtLine(line, delimiter);
        })();

  const headers = splitLine(lines[0]).map((h) => h.replace(/^"|"$/g, ""));

  if (headers.length === 0 || headers.every((h) => h === "")) {
    parseErrors.push("Could not detect column headers in the first row.");
    return { fileName, fileType, headers: [], records: [], parseErrors };
  }

  const records: DataRecord[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = splitLine(lines[i]);

    if (values.length !== headers.length) {
      parseErrors.push(
        `Row ${i} has ${values.length} field(s) but the header defines ${headers.length}. Row skipped.`
      );
      continue;
    }

    const record: DataRecord = {};
    headers.forEach((header, idx) => {
      record[header] = values[idx] ?? "";
    });
    records.push(record);
  }

  return { fileName, fileType, headers, records, parseErrors };
}
