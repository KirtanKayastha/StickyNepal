import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { updateProduct, deleteProduct, AdminError, prismaErrorToAdminError } from "@/lib/admin-products";
import { productSchema } from "@/lib/validations";
import { prisma } from "@/lib/db";
import { productInclude, toProductDTO } from "@/lib/products";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await ctx.params;
  const product = await prisma.product.findUnique({ where: { id }, include: productInclude });
  if (!product) return NextResponse.json({ error: "Product not found." }, { status: 404 });
  return NextResponse.json({ product: toProductDTO(product, { includeCost: true }) });
}

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await ctx.params;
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
    const product = await updateProduct(id, parsed.data);
    return NextResponse.json({ ok: true, product: { id: product?.id, slug: product?.slug } });
  } catch (err) {
    const known = err instanceof AdminError ? err : prismaErrorToAdminError(err);
    if (known) return NextResponse.json({ error: known.message, field: known.field }, { status: known.status });
    console.error("PATCH /api/products/[id]", err);
    return NextResponse.json({ error: "Could not update product." }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await ctx.params;
  try {
    await deleteProduct(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const known = err instanceof AdminError ? err : prismaErrorToAdminError(err);
    if (known) return NextResponse.json({ error: known.message }, { status: known.status });
    console.error("DELETE /api/products/[id]", err);
    return NextResponse.json({ error: "Could not delete product." }, { status: 500 });
  }
}
