import { NextRequest, NextResponse } from "next/server";
import { parseFileContent } from "@/lib/parser";
import { validateFile } from "@/lib/validator";

/**
 * POST /api/validate
 *
 * Accepts a multipart/form-data body with one or more files under the key "files".
 * Returns a JSON array of ValidationResult objects.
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
        return validateFile(parsed);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        return { error: message, fileName: entry.name };
      }
    })
  );

  return NextResponse.json(results);
}
