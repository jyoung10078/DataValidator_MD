import { buildFieldBreakdown, groupIssues } from "@/lib/exportCsv";
import type { ValidationResult } from "@/lib/types";

const makeResult = (overrides: Partial<ValidationResult> = {}): ValidationResult => ({
  fileName: "test.csv",
  totalRecords: 10,
  issues: [],
  summary: { errors: 0, warnings: 0, info: 0 },
  ...overrides,
});

describe("buildFieldBreakdown", () => {
  it("returns empty array when there are no issues", () => {
    expect(buildFieldBreakdown(makeResult())).toHaveLength(0);
  });

  it("counts issues per field correctly", () => {
    const result = makeResult({
      issues: [
        { rowIndex: 0, field: "member_id", value: "", rule: "REQUIRED_FIELD", message: "", severity: "error" },
        { rowIndex: 1, field: "member_id", value: "", rule: "REQUIRED_FIELD", message: "", severity: "error" },
        { rowIndex: 0, field: "dob",       value: "bad", rule: "DATE_FORMAT",    message: "", severity: "error" },
      ],
    });
    const rows = buildFieldBreakdown(result);
    expect(rows).toHaveLength(2);
    // member_id has 2 issues, dob has 1 — sorted desc
    expect(rows[0].field).toBe("member_id");
    expect(rows[0].count).toBe(2);
    expect(rows[1].field).toBe("dob");
    expect(rows[1].count).toBe(1);
  });

  it("sets topRule to the most common rule for a field", () => {
    const result = makeResult({
      issues: [
        { rowIndex: 0, field: "dob", value: "bad", rule: "DATE_FORMAT",    message: "", severity: "error" },
        { rowIndex: 1, field: "dob", value: "bad", rule: "DATE_FORMAT",    message: "", severity: "error" },
        { rowIndex: 2, field: "dob", value: "",    rule: "REQUIRED_FIELD", message: "", severity: "error" },
      ],
    });
    const rows = buildFieldBreakdown(result);
    expect(rows[0].topRule).toBe("DATE_FORMAT");
  });

  it("computes share correctly", () => {
    const result = makeResult({
      issues: [
        { rowIndex: 0, field: "a", value: "", rule: "R1", message: "", severity: "error" },
        { rowIndex: 1, field: "a", value: "", rule: "R1", message: "", severity: "error" },
        { rowIndex: 2, field: "b", value: "", rule: "R1", message: "", severity: "error" },
        { rowIndex: 3, field: "b", value: "", rule: "R1", message: "", severity: "error" },
      ],
    });
    const rows = buildFieldBreakdown(result);
    expect(rows[0].share).toBeCloseTo(0.5);
    expect(rows[1].share).toBeCloseTo(0.5);
  });
});

describe("groupIssues", () => {
  it("returns empty array when there are no issues", () => {
    expect(groupIssues(makeResult())).toHaveLength(0);
  });

  it("collapses N issues with the same rule+field into one group", () => {
    const result = makeResult({
      issues: Array.from({ length: 50 }, (_, i) => ({
        rowIndex: i,
        field: "member_id",
        value: "",
        rule: "REQUIRED_FIELD",
        message: `Field "member_id" is empty.`,
        severity: "error" as const,
      })),
    });
    const groups = groupIssues(result);
    expect(groups).toHaveLength(1);
    expect(groups[0].count).toBe(50);
    expect(groups[0].rule).toBe("REQUIRED_FIELD");
    expect(groups[0].field).toBe("member_id");
  });

  it("produces separate groups for different rule+field combos", () => {
    const result = makeResult({
      issues: [
        { rowIndex: 0, field: "member_id", value: "", rule: "REQUIRED_FIELD", message: "", severity: "error" },
        { rowIndex: 1, field: "dob",       value: "bad", rule: "DATE_FORMAT",    message: "", severity: "error" },
      ],
    });
    const groups = groupIssues(result);
    expect(groups).toHaveLength(2);
  });

  it("sorts errors before warnings before info", () => {
    const result = makeResult({
      issues: [
        { rowIndex: 0, field: "a", value: "", rule: "R1", message: "", severity: "info" },
        { rowIndex: 1, field: "b", value: "", rule: "R2", message: "", severity: "warning" },
        { rowIndex: 2, field: "c", value: "", rule: "R3", message: "", severity: "error" },
      ],
    });
    const groups = groupIssues(result);
    expect(groups[0].severity).toBe("error");
    expect(groups[1].severity).toBe("warning");
    expect(groups[2].severity).toBe("info");
  });
});
