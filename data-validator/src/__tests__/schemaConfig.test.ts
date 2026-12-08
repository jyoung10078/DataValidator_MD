import { parseFileContent } from "@/lib/parser";
import { validateFile } from "@/lib/validator";
import type { SchemaConfig } from "@/lib/types";

describe("schemaConfig — scoped required fields", () => {
  const csv = `member_id,first_name,last_name\n1001,,Doe\n1002,Jane,`;

  it("without config: flags every empty field", () => {
    const parsed = parseFileContent(csv, "test.csv");
    const result = validateFile(parsed);
    const required = result.issues.filter((i) => i.rule === "REQUIRED_FIELD");
    // Row 0: first_name empty. Row 1: last_name empty.
    expect(required).toHaveLength(2);
  });

  it("with config listing only member_id: fires no REQUIRED_FIELD issues (all member_ids present)", () => {
    const config: SchemaConfig = { requiredFields: ["member_id"], dateFieldPatterns: [] };
    const parsed = parseFileContent(csv, "test.csv");
    const result = validateFile(parsed, undefined, config);
    const required = result.issues.filter((i) => i.rule === "REQUIRED_FIELD");
    expect(required).toHaveLength(0);
  });

  it("with config listing first_name: only flags first_name, not last_name", () => {
    const config: SchemaConfig = { requiredFields: ["first_name"], dateFieldPatterns: [] };
    const parsed = parseFileContent(csv, "test.csv");
    const result = validateFile(parsed, undefined, config);
    const required = result.issues.filter((i) => i.rule === "REQUIRED_FIELD");
    expect(required).toHaveLength(1);
    expect(required[0].field).toBe("first_name");
  });
});

describe("schemaConfig — scoped date field patterns", () => {
  const csv = `member_id,service_date,enrollment_date\n1001,bad-date,also-bad`;

  it("without config: both date columns flagged (both contain 'date')", () => {
    const parsed = parseFileContent(csv, "test.csv");
    const result = validateFile(parsed);
    const dateFmt = result.issues.filter((i) => i.rule === "DATE_FORMAT");
    expect(dateFmt).toHaveLength(2);
  });

  it("with dateFieldPatterns=['service']: only service_date flagged", () => {
    const config: SchemaConfig = { requiredFields: [], dateFieldPatterns: ["service"] };
    const parsed = parseFileContent(csv, "test.csv");
    const result = validateFile(parsed, undefined, config);
    const dateFmt = result.issues.filter((i) => i.rule === "DATE_FORMAT");
    expect(dateFmt).toHaveLength(1);
    expect(dateFmt[0].field).toBe("service_date");
  });
});
