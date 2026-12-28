import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

const inventorySchema = z.object({
  variantId: z.string().min(1),
  action: z.enum(["adjust", "set", "threshold"]),
  quantity: z.coerce.number().int().min(-1000000).max(1000000),
  lowStockThreshold: z.coerce.number().int().min(0).max(1000000).optional()
});

export async function PATCH(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const parsed = inventorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid stock update." }, { status: 400 });
  }
  const { variantId, action, quantity, lowStockThreshold } = parsed.data;

  try {
    const variant = await prisma.productVariant.findUnique({
      where: { id: variantId },
      include: { inventory: true }
    });
    if (!variant) return NextResponse.json({ error: "Variant not found." }, { status: 404 });

    const current = variant.inventory?.quantity ?? 0;
    const threshold = lowStockThreshold ?? variant.inventory?.lowStockThreshold ?? 5;
    let next = current;
    if (action === "adjust") next = Math.max(0, current + quantity);
    if (action === "set") {
      if (quantity < 0) return NextResponse.json({ error: "Stock can't be negative." }, { status: 400 });
      next = quantity;
    }
    if (action === "threshold" && lowStockThreshold == null) {
      return NextResponse.json({ error: "Provide a low-stock threshold." }, { status: 400 });
    }

    const inventory = await prisma.inventory.upsert({
      where: { variantId },
      update: { quantity: next, lowStockThreshold: threshold },
      create: { variantId, quantity: next, lowStockThreshold: threshold }
    });

    return NextResponse.json({
      ok: true,
      stock: {
        variantId,
        quantity: inventory.quantity,
        lowStockThreshold: inventory.lowStockThreshold,
        lowStock: inventory.quantity > 0 && inventory.quantity <= inventory.lowStockThreshold,
        outOfStock: inventory.quantity === 0
      }
    });
  } catch (err) {
    console.error("PATCH /api/admin/inventory", err);
    return NextResponse.json({ error: "Could not update stock." }, { status: 500 });
  }
}
