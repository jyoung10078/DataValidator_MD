import { NextRequest, NextResponse } from "next/server";
import { parseFileContent } from "@/lib/parser";
import { validateFile } from "@/lib/validator";
import type { SchemaConfig } from "@/lib/types";

/**
 * POST /api/validate
 *
 * Accepts a multipart/form-data body with:
 *   - One or more files under the key "files"
 *   - An optional JSON string under the key "schemaConfig"
 *
 * Returns a JSON array of ValidationResult objects (one per file).
 */
export async function POST(req: NextRequest) {
  let formData: FormData;

  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json(
      { error: "Request must be multipart/form-data." },
      { status: 400 }
    );
  }

  const fileEntries = formData.getAll("files");

  if (fileEntries.length === 0) {
    return NextResponse.json(
      { error: 'No files found. Send files under the "files" form field.' },
      { status: 400 }
    );
  }

  // Parse optional schema config
  let schemaConfig: SchemaConfig | undefined;
  const schemaConfigRaw = formData.get("schemaConfig");
  if (typeof schemaConfigRaw === "string" && schemaConfigRaw.trim() !== "") {
    try {
      schemaConfig = JSON.parse(schemaConfigRaw) as SchemaConfig;
    } catch {
      return NextResponse.json(
        { error: "Could not parse schemaConfig — expected a JSON string." },
        { status: 400 }
      );
    }
  }

  const results = await Promise.all(
    fileEntries.map(async (entry) => {
      if (!(entry instanceof File)) {
        return { error: "Invalid entry — expected a File." };
      }

      let content: string;
      try {
        content = await entry.text();
      } catch {
        return { error: `Could not read file "${entry.name}".` };
      }

      try {
        const parsed = parseFileContent(content, entry.name);
        return validateFile(parsed, undefined, schemaConfig);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        return { error: message, fileName: entry.name };
      }
    })
  );

  return NextResponse.json(results);
}
