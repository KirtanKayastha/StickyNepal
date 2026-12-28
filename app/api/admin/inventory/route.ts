import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { MAX_LOW_STOCK_THRESHOLD, MAX_STOCK_QUANTITY } from "@/lib/inventory-limits";

const variantId = z.string().trim().min(1, "Choose a variant.");
const inventorySchema = z.discriminatedUnion("action", [
  z.object({
    variantId,
    action: z.literal("adjust"),
    quantity: z.number().int().min(-MAX_STOCK_QUANTITY).max(MAX_STOCK_QUANTITY)
      .refine((quantity) => quantity !== 0, "Enter an amount greater than zero.")
  }),
  z.object({
    variantId,
    action: z.literal("set"),
    quantity: z.number().int().min(0).max(MAX_STOCK_QUANTITY)
  }),
  z.object({
    variantId,
    action: z.literal("threshold"),
    lowStockThreshold: z.number().int().min(0).max(MAX_LOW_STOCK_THRESHOLD)
  })
]);

const stockFields = { variantId: true, quantity: true, lowStockThreshold: true } as const;

class StockError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

function isPrismaError(error: unknown, code: string) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;
}

async function adjustStock(variantId: string, delta: number) {
  // Apply the delta and check the resulting bounds in the same write. This
  // composes with other admin adjustments and checkout's stock decrements.
  const applyDelta = async () => {
    const [stock] = await prisma.inventory.updateManyAndReturn({
      where: {
        variantId,
        quantity: delta < 0 ? { gte: -delta } : { lte: MAX_STOCK_QUANTITY - delta }
      },
      data: { quantity: { increment: delta } },
      select: stockFields
    });
    return stock;
  };

  const updated = await applyDelta();
  if (updated) return updated;

  const variant = await prisma.productVariant.findUnique({
    where: { id: variantId },
    select: { inventory: { select: { id: true } } }
  });
  if (!variant) throw new StockError("Variant no longer exists.", 404);
  const conflict = new StockError(delta < 0
    ? "There aren't enough units to remove that amount. Check the current count and try again."
    : `Stock can't exceed ${MAX_STOCK_QUANTITY.toLocaleString("en-IN")} units.`, 409);
  if (delta < 0) throw conflict;

  // A legacy variant may have no stock row. If another request creates it
  // first, apply the delta to that row with the same atomic bounds check.
  if (!variant.inventory) {
    try {
      return await prisma.inventory.create({
        data: { variantId, quantity: delta },
        select: stockFields
      });
    } catch (error) {
      if (!isPrismaError(error, "P2002")) throw error;
    }
  }
  const stock = await applyDelta();
  if (!stock) throw conflict;
  return stock;
}

function saveStock(change: z.infer<typeof inventorySchema>) {
  if (change.action === "adjust") return adjustStock(change.variantId, change.quantity);
  // Exact counts and threshold saves each update only their own field.
  const data = change.action === "set"
    ? { quantity: change.quantity }
    : { lowStockThreshold: change.lowStockThreshold };
  return prisma.inventory.upsert({
    where: { variantId: change.variantId },
    update: data,
    create: { variantId: change.variantId, ...data },
    select: stockFields
  });
}

export async function PATCH(req: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Your admin session has expired. Sign in again." }, { status: 401 });
  }

  const parsed = inventorySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid whole-number stock adjustment or alert level." }, { status: 400 });
  }

  try {
    const stock = await saveStock(parsed.data);

    return NextResponse.json({
      ok: true,
      stock: {
        ...stock,
        lowStock: stock.quantity > 0 && stock.quantity <= stock.lowStockThreshold,
        outOfStock: stock.quantity === 0
      }
    });
  } catch (error) {
    if (error instanceof StockError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    if (isPrismaError(error, "P2003") || isPrismaError(error, "P2025")) {
      return NextResponse.json({ error: "Variant no longer exists." }, { status: 404 });
    }
    console.error("PATCH /api/admin/inventory", error);
    return NextResponse.json({ error: "Couldn't save this stock change. Refresh to check the current count before retrying." }, { status: 500 });
  }
}
