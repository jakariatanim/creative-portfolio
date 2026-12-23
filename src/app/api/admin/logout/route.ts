import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { adminUsers } from "@/db/schema";
import {
  SESSION_COOKIE_NAME,
  buildSessionCookieOptions,
  requireAdminApi,
  verifyOrigin,
} from "@/lib/auth";

export async function POST(req: Request) {
  const originError = verifyOrigin(req);
  if (originError) return originError;

  const { admin, response } = await requireAdminApi(req);
  if (response) return response;

  await db
    .update(adminUsers)
    .set({
      sessionVersion: sql`${adminUsers.sessionVersion} + 1`,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(adminUsers.id, admin.id));

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE_NAME, "", buildSessionCookieOptions(0));
  return res;
}
