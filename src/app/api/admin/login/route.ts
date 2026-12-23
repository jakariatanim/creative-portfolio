import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { adminUsers } from "@/db/schema";
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  buildSessionCookieOptions,
  createSessionToken,
  getClientIp,
  verifyOrigin,
  verifyPassword,
} from "@/lib/auth";
import { consumeRateLimit, resetRateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validation";

const LOGIN_MAX_ATTEMPTS = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

export async function POST(req: Request) {
  const originError = verifyOrigin(req);
  if (originError) return originError;

  const ip = getClientIp(req);
  const rateKey = `login:${ip}`;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const limit = await consumeRateLimit(rateKey, LOGIN_MAX_ATTEMPTS, LOGIN_WINDOW_MS);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait 15 minutes." },
      { status: 429 },
    );
  }

  const { username, password } = parsed.data;
  const [user] = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.username, username));

  if (!user || !verifyPassword(password, user.passwordHash, user.passwordSalt)) {
    return NextResponse.json(
      { error: "Invalid username or password" },
      { status: 401 },
    );
  }

  await resetRateLimit(rateKey);

  const token = createSessionToken({
    uid: user.id,
    sv: user.sessionVersion,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  });

  const res = NextResponse.json({
    ok: true,
    user: { id: user.id, username: user.username },
  });
  res.cookies.set(SESSION_COOKIE_NAME, token, buildSessionCookieOptions());
  return res;
}
