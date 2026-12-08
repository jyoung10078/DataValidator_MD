import { parseFileContent } from "@/lib/parser";
import { validateFile } from "@/lib/validator";

describe("validateFile — required fields rule", () => {
  it("produces no issues for a clean file", () => {
    const csv = `member_id,first_name,last_name,dob\n1001,John,Doe,1985-03-22`;
    const parsed = parseFileContent(csv, "clean.csv");
    const result = validateFile(parsed);
    expect(result.issues).toHaveLength(0);
    expect(result.summary.errors).toBe(0);
  });

  it("flags an empty required field", () => {
    const csv = `member_id,first_name,last_name\n1001,,Doe`;
    const parsed = parseFileContent(csv, "missing.csv");
    const result = validateFile(parsed);
    const issue = result.issues.find((i) => i.rule === "REQUIRED_FIELD");
    expect(issue).toBeDefined();
    expect(issue?.field).toBe("first_name");
    expect(issue?.rowIndex).toBe(0);
  });

  it("flags all empty fields in a record, not just the first", () => {
    const csv = `member_id,first_name,last_name\n1001,,`;
    const parsed = parseFileContent(csv, "missing.csv");
    const result = validateFile(parsed);
    const required = result.issues.filter((i) => i.rule === "REQUIRED_FIELD");
    // Both first_name and last_name are empty
    expect(required).toHaveLength(2);
  });
});

describe("validateFile — date format rule", () => {
  it("accepts ISO-format dates (YYYY-MM-DD)", () => {
    const csv = `member_id,dob\n1001,1985-03-22`;
    const parsed = parseFileContent(csv, "dates.csv");
    const result = validateFile(parsed);
    expect(result.issues.filter((i) => i.rule === "DATE_FORMAT")).toHaveLength(0);
  });

  it("accepts US-format dates (MM/DD/YYYY)", () => {
    const csv = `member_id,dob\n1001,03/22/1985`;
    const parsed = parseFileContent(csv, "dates.csv");
    const result = validateFile(parsed);
    expect(result.issues.filter((i) => i.rule === "DATE_FORMAT")).toHaveLength(0);
  });

  it("flags a malformed date", () => {
    const csv = `member_id,dob\n1001,22-03-1985`;
    const parsed = parseFileContent(csv, "baddates.csv");
    const result = validateFile(parsed);
    const issue = result.issues.find((i) => i.rule === "DATE_FORMAT");
    expect(issue).toBeDefined();
    expect(issue?.field).toBe("dob");
  });

  it("flags all bad date fields in a record, not just the first", () => {
    const csv = `member_id,service_date,dob\n1001,bad,also-bad`;
    const parsed = parseFileContent(csv, "baddates.csv");
    const result = validateFile(parsed);
    const dateFmt = result.issues.filter((i) => i.rule === "DATE_FORMAT");
    expect(dateFmt).toHaveLength(2);
  });
});

describe("validateFile — summary counts", () => {
  it("counts errors correctly", () => {
    // Two rows, each with an empty field and a bad date
    const csv = `member_id,first_name,dob\n1001,,bad-date\n1002,,also-bad`;
    const parsed = parseFileContent(csv, "counts.csv");
    const result = validateFile(parsed);
    expect(result.summary.errors).toBeGreaterThan(0);
    expect(result.totalRecords).toBe(2);
  });
});
