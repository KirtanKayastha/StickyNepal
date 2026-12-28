import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "sn_admin_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;

export type AdminSession = {
  sub: string;
  email: string;
  name: string;
  role: "ADMIN";
};

const DEV_SECRET = "dev-only-insecure-secret-change-me-please-32chars";

function getSecret(): Uint8Array {
  const secret = (process.env.AUTH_SECRET || "").trim();
  // Never sign admin sessions with a missing, placeholder or short secret in production.
  if (process.env.NODE_ENV === "production") {
    if (secret.length < 32 || secret === DEV_SECRET || /change-me|dev-only/i.test(secret)) {
      throw new Error(
        "AUTH_SECRET must be a strong random value (32+ characters, not a placeholder) in production. Generate one with `openssl rand -base64 32` and set it in your host's environment variables."
      );
    }
  }
  return new TextEncoder().encode(secret || DEV_SECRET);
}

export async function createSessionToken(user: {
  id: string;
  email: string;
  name: string;
}): Promise<string> {
  return new SignJWT({ email: user.email, name: user.name, role: "ADMIN" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSecret());
}

export async function verifySessionToken(token: string | undefined | null): Promise<AdminSession | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecret(), { algorithms: ["HS256"] });
    if (payload.role !== "ADMIN" || typeof payload.sub !== "string") return null;
    return {
      sub: payload.sub,
      email: String(payload.email || ""),
      name: String(payload.name || "Admin"),
      role: "ADMIN"
    };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const store = await cookies();
  return verifySessionToken(store.get(ADMIN_COOKIE)?.value);
}

export async function setAdminSessionCookie(token: string) {
  const store = await cookies();
  store.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS
  });
}

export async function clearAdminSessionCookie() {
  const store = await cookies();
  store.set(ADMIN_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0
  });
}

export async function clearAdminCookieOnResponse(response: Response) {
  // Cookie clearing is handled via next/headers in route handlers.
  return response;
}
