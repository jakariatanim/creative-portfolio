import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { adminUsers } from "@/db/schema";
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  buildSessionCookieOptions,
  createSessionToken,
  hashPassword,
  requireAdminApi,
  verifyOrigin,
  verifyPassword,
} from "@/lib/auth";
import { changePasswordSchema } from "@/lib/validation";

export async function PUT(req: Request) {
  const originError = verifyOrigin(req);
  if (originError) return originError;

  const { admin, response } = await requireAdminApi(req);
  if (response) return response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const [user] = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.id, admin.id));

  if (
    !user ||
    !verifyPassword(parsed.data.currentPassword, user.passwordHash, user.passwordSalt)
  ) {
    return NextResponse.json(
      { error: "Current password is incorrect" },
      { status: 400 },
    );
  }

  const { hash, salt } = hashPassword(parsed.data.newPassword);
  const nextVersion = user.sessionVersion + 1;

  await db
    .update(adminUsers)
    .set({
      passwordHash: hash,
      passwordSalt: salt,
      sessionVersion: nextVersion,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(adminUsers.id, user.id));

  const token = createSessionToken({
    uid: user.id,
    sv: nextVersion,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  });

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE_NAME, token, buildSessionCookieOptions());
  return res;
}
