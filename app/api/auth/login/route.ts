import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { ADMIN_COOKIE, createSessionToken } from "@/lib/auth";
import { loginSchema } from "@/lib/validations";

type Attempt = { count: number; resetAt: number };
const attempts = new Map<string, Attempt>();
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 10 * 60 * 1000;

function getIp(req: NextRequest) {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local"
  );
}

export async function POST(req: NextRequest) {
  const ip = getIp(req);
  const now = Date.now();
  const entry = attempts.get(ip);
  if (entry && entry.resetAt > now && entry.count >= MAX_ATTEMPTS) {
    const mins = Math.max(1, Math.ceil((entry.resetAt - now) / 60000));
    return NextResponse.json(
      { error: `Too many login attempts. Try again in ${mins} minute${mins === 1 ? "" : "s"}.` },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid credentials." },
      { status: 400 }
    );
  }

  try {
    const user = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
    const ok =
      user &&
      user.role === "ADMIN" &&
      (await bcrypt.compare(parsed.data.password, user.passwordHash));

    if (!ok || !user) {
      const prev = entry && entry.resetAt > now ? entry : { count: 0, resetAt: now + WINDOW_MS };
      attempts.set(ip, { count: prev.count + 1, resetAt: prev.resetAt });
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    attempts.delete(ip);
    const token = await createSessionToken({ id: user.id, email: user.email, name: user.name });
    const res = NextResponse.json({
      ok: true,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
    res.cookies.set(ADMIN_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7
    });
    return res;
  } catch (err) {
    console.error("POST /api/auth/login", err);
    return NextResponse.json({ error: "Login failed. Please try again." }, { status: 500 });
  }
}
