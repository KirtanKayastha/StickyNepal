import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { storeImage, StorageError } from "@/lib/storage";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Choose an image file to upload." }, { status: 400 });
    }
    const stored = await storeImage(file);
    return NextResponse.json({ ok: true, ...stored });
  } catch (err) {
    if (err instanceof StorageError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("POST /api/admin/upload", err);
    return NextResponse.json({ error: "Upload failed. Try again." }, { status: 500 });
  }
}
