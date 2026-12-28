import { NextRequest, NextResponse } from "next/server";
import { CART_COOKIE } from "@/lib/cart";
import { checkoutSchema } from "@/lib/validations";
import { createOrderFromCart, OrderError } from "@/lib/orders";
import { PaymentError } from "@/lib/payments";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json(
      { error: issue?.message || "Please check your checkout details.", field: issue?.path?.join(".") },
      { status: 400 }
    );
  }
  const cartId = req.cookies.get(CART_COOKIE)?.value;
  try {
    const order = await createOrderFromCart(cartId, parsed.data);
    const res = NextResponse.json({ ok: true, ...order }, { status: 201 });
    res.headers.set("Cache-Control", "no-store");
    return res;
  } catch (err) {
    if (err instanceof OrderError) return NextResponse.json({ error: err.message }, { status: err.status });
    if (err instanceof PaymentError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("POST /api/orders", err);
    return NextResponse.json({ error: "Could not place your order right now. Nothing was charged — please try again." }, { status: 500 });
  }
}
