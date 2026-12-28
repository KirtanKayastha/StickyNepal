import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { createProduct, AdminError, prismaErrorToAdminError } from "@/lib/admin-products";
import { productSchema } from "@/lib/validations";
import { getAllActiveProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const products = await getAllActiveProducts();
    return NextResponse.json({ products });
  } catch {
    return NextResponse.json({ error: "Could not load products." }, { status: 500 });
  }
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
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json(
      { error: issue?.message || "Invalid product data.", field: issue?.path?.join(".") },
      { status: 400 }
    );
  }
  try {
    const product = await createProduct(parsed.data);
    return NextResponse.json({ ok: true, product: { id: product.id, slug: product.slug } }, { status: 201 });
  } catch (err) {
    const known = err instanceof AdminError ? err : prismaErrorToAdminError(err);
    if (known) return NextResponse.json({ error: known.message, field: known.field }, { status: known.status });
    console.error("POST /api/products", err);
    return NextResponse.json({ error: "Could not create product." }, { status: 500 });
  }
}
