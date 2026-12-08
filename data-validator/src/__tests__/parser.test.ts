import { parseFileContent, parseCsvLine, detectFileType } from "@/lib/parser";

describe("detectFileType", () => {
  it("identifies .csv files", () => {
    expect(detectFileType("claims.csv")).toBe("csv");
  });

  it("identifies .txt files", () => {
    expect(detectFileType("members.txt")).toBe("txt");
  });

  it("throws on unsupported extensions", () => {
    expect(() => detectFileType("data.xlsx")).toThrow();
  });
});

describe("parseCsvLine", () => {
  it("splits a simple comma-separated line", () => {
    expect(parseCsvLine("Alice,Smith,1990-01-15")).toEqual([
      "Alice",
      "Smith",
      "1990-01-15",
    ]);
  });

  it("handles quoted fields with embedded commas", () => {
    expect(parseCsvLine('"Smith, Alice",F,1990-01-15')).toEqual([
      "Smith, Alice",
      "F",
      "1990-01-15",
    ]);
  });

  it("handles escaped double-quotes inside quoted fields", () => {
    expect(parseCsvLine('"She said ""hello""",note')).toEqual([
      'She said "hello"',
      "note",
    ]);
  });
});

describe("parseFileContent — CSV", () => {
  const csv = `member_id,first_name,last_name,dob,plan_code
1001,John,Doe,1985-03-22,PPO
1002,Jane,Smith,1990-07-14,HMO
1003,,Jones,1975-11-30,EPO`;

  it("parses headers correctly", () => {
    const result = parseFileContent(csv, "members.csv");
    expect(result.headers).toEqual([
      "member_id",
      "first_name",
      "last_name",
      "dob",
      "plan_code",
    ]);
  });

  it("parses the correct number of records", () => {
    const result = parseFileContent(csv, "members.csv");
    expect(result.records).toHaveLength(3);
  });

  it("maps values to their column names", () => {
    const result = parseFileContent(csv, "members.csv");
    expect(result.records[0]).toMatchObject({
      member_id: "1001",
      first_name: "John",
      last_name: "Doe",
      dob: "1985-03-22",
      plan_code: "PPO",
    });
  });

  it("reports a parse error for rows with the wrong column count", () => {
    const badCsv = `a,b,c\n1,2\n3,4,5`;
    const result = parseFileContent(badCsv, "bad.csv");
    expect(result.parseErrors.length).toBeGreaterThan(0);
    expect(result.records).toHaveLength(1); // only the valid row
  });

  it("handles an empty file gracefully", () => {
    const result = parseFileContent("", "empty.csv");
    expect(result.parseErrors).toContain("File is empty.");
    expect(result.records).toHaveLength(0);
  });
});

describe("parseFileContent — TXT (pipe-delimited)", () => {
  const txt = `member_id|first_name|last_name|dob
2001|Alice|Walker|1992-06-10
2002|Bob|Taylor|1988-02-28`;

  it("parses pipe-delimited files", () => {
    const result = parseFileContent(txt, "members.txt");
    expect(result.headers).toEqual([
      "member_id",
      "first_name",
      "last_name",
      "dob",
    ]);
    expect(result.records).toHaveLength(2);
  });
});
