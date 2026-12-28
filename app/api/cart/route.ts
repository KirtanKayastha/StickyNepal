import { NextRequest, NextResponse } from "next/server";
import {
  CART_COOKIE,
  addToCart,
  getOrCreateCart,
  loadCartDTO,
  removeCartItem,
  updateCartItem
} from "@/lib/cart";
import { cartAddSchema, cartRemoveSchema, cartUpdateSchema } from "@/lib/validations";
import type { CartDTO } from "@/lib/types";

export const dynamic = "force-dynamic";

const COOKIE_MAX_AGE = 60 * 60 * 24 * 30;

function cartResponse(cart: CartDTO, cartId: string, status = 200) {
  const res = NextResponse.json({ cart }, { status, headers: { "Cache-Control": "no-store" } });
  res.cookies.set(CART_COOKIE, cartId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: COOKIE_MAX_AGE
  });
  return res;
}

function errorResponse(error: string, status = 400) {
  return NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
}

async function readJson(req: NextRequest): Promise<unknown | null> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  try {
    const cookieId = req.cookies.get(CART_COOKIE)?.value;
    const cartRow = await getOrCreateCart(cookieId);
    const dto = await loadCartDTO(cartRow.id);
    if (!dto) return errorResponse("Could not load your bag.", 500);
    return cartResponse(dto, cartRow.id);
  } catch (err) {
    console.error("GET /api/cart", err);
    return errorResponse("Could not load your bag.", 500);
  }
}

export async function POST(req: NextRequest) {
  const body = await readJson(req);
  if (body === null) return errorResponse("Invalid request body.");
  const parsed = cartAddSchema.safeParse(body);
  if (!parsed.success) return errorResponse(parsed.error.issues[0]?.message || "Invalid item.");
  try {
    const result = await addToCart(req.cookies.get(CART_COOKIE)?.value, parsed.data);
    if (!result.ok) return errorResponse(result.error, result.status);
    return cartResponse(result.cart, result.cartId);
  } catch (err) {
    console.error("POST /api/cart", err);
    return errorResponse("Could not add that to your bag.", 500);
  }
}

export async function PATCH(req: NextRequest) {
  const body = await readJson(req);
  if (body === null) return errorResponse("Invalid request body.");
  const parsed = cartUpdateSchema.safeParse(body);
  if (!parsed.success) return errorResponse(parsed.error.issues[0]?.message || "Invalid quantity.");
  const cookieId = req.cookies.get(CART_COOKIE)?.value;
  if (!cookieId) return errorResponse("Your bag has expired. Refresh the page and try again.", 404);
  try {
    const result = await updateCartItem(cookieId, parsed.data.itemId, parsed.data.quantity);
    if (!result.ok) return errorResponse(result.error, result.status);
    return cartResponse(result.cart, result.cartId);
  } catch (err) {
    console.error("PATCH /api/cart", err);
    return errorResponse("Could not update your bag.", 500);
  }
}

export async function DELETE(req: NextRequest) {
  const cookieId = req.cookies.get(CART_COOKIE)?.value;
  if (!cookieId) return errorResponse("Your bag is already empty.", 404);
  let itemId = req.nextUrl.searchParams.get("itemId");
  if (!itemId) {
    const body = await readJson(req);
    const parsed = cartRemoveSchema.safeParse(body);
    if (parsed.success) itemId = parsed.data.itemId;
  }
  if (!itemId) return errorResponse("Missing item id.");
  try {
    const result = await removeCartItem(cookieId, itemId);
    if (!result.ok) return errorResponse(result.error, result.status);
    return cartResponse(result.cart, result.cartId);
  } catch (err) {
    console.error("DELETE /api/cart", err);
    return errorResponse("Could not remove that item.", 500);
  }
}
