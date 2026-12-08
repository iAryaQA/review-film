import { NextRequest, NextResponse } from "next/server";
import { parseImportFile } from "@/lib/import-parser";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    const parsed = await parseImportFile(file);
    return NextResponse.json({ rows: parsed });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to parse file.";
    return NextResponse.json({ error: message }, { status: 422 });
  }
}
