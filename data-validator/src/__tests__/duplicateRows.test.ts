import { parseFileContent } from "@/lib/parser";
import { validateFile } from "@/lib/validator";
import { duplicateRowsRule } from "@/lib/rules";

describe("duplicateRowsRule — file-level validateFile method", () => {
  it("produces no issues for a file with all unique rows", () => {
    const csv = `member_id,first_name,last_name\n1001,John,Doe\n1002,Jane,Smith`;
    const parsed = parseFileContent(csv, "clean.csv");
    const result = validateFile(parsed);
    const dupes = result.issues.filter((i) => i.rule === "DUPLICATE_ROW");
    expect(dupes).toHaveLength(0);
  });

  it("flags every duplicate occurrence (keeping the first clean)", () => {
    // Row 1 and row 3 are duplicates of row 0
    const csv = [
      "member_id,first_name,last_name",
      "1001,John,Doe",
      "1002,Jane,Smith",
      "1001,John,Doe",
      "1001,John,Doe",
    ].join("\n");
    const parsed = parseFileContent(csv, "dupes.csv");
    const result = validateFile(parsed);
    const dupes = result.issues.filter((i) => i.rule === "DUPLICATE_ROW");
    expect(dupes).toHaveLength(2);
    // The duplicate rows should be at index 2 and 3 (0-based)
    expect(dupes.map((d) => d.rowIndex)).toEqual([2, 3]);
  });

  it("includes a helpful message citing the original row number", () => {
    const csv = `a,b\n1,2\n1,2`;
    const parsed = parseFileContent(csv, "dupes.csv");
    const result = validateFile(parsed);
    const dupe = result.issues.find((i) => i.rule === "DUPLICATE_ROW");
    expect(dupe?.message).toContain("row 1"); // first occurrence is row 1 (1-based)
  });

  it("rule.validate() always returns undefined (per-record pass is a no-op)", () => {
    expect(duplicateRowsRule.validate({}, 0, [])).toBeUndefined();
  });
});
