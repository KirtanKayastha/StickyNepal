import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { newsletterSchema } from "@/lib/validations";
import { Prisma } from "@prisma/client";

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = newsletterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Enter a valid email address." },
      { status: 400 }
    );
  }
  const email = parsed.data.email.toLowerCase();
  try {
    const existing = await prisma.newsletterSubscriber.findUnique({ where: { email } });
    if (existing?.active) {
      return NextResponse.json({ ok: true, message: "You're already on the list. Stay tuned." });
    }
    await prisma.newsletterSubscriber.upsert({
      where: { email },
      update: { active: true },
      create: { email, active: true }
    });
    return NextResponse.json({ ok: true, message: "You're in. First dibs on the next drop." });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return NextResponse.json({ ok: true, message: "You're already on the list. Stay tuned." });
    }
    console.error("POST /api/newsletter", err);
    return NextResponse.json({ error: "Could not subscribe right now. Try again in a moment." }, { status: 500 });
  }
}
