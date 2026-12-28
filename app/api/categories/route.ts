import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { categorySchema } from "@/lib/validations";
import { toCategoryDTO } from "@/lib/products";

export async function GET() {
  const cats = await prisma.category.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json({ categories: cats.map(toCategoryDTO) });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid category." }, { status: 400 });
  }
  try {
    const cat = await prisma.category.create({ data: parsed.data });
    return NextResponse.json({ ok: true, category: toCategoryDTO(cat) }, { status: 201 });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return NextResponse.json({ error: "A category with that slug already exists." }, { status: 409 });
    }
    console.error("POST /api/categories", err);
    return NextResponse.json({ error: "Could not create category." }, { status: 500 });
  }
}
