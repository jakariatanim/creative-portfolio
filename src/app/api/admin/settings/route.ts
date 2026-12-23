import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { requireAdminApi, verifyOrigin } from "@/lib/auth";
import { revalidatePublicSite } from "@/lib/revalidate";
import { settingsSchema } from "@/lib/validation";

export async function GET(req: Request) {
  const { response } = await requireAdminApi(req);
  if (response) return response;

  const [item] = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.id, 1));
  return NextResponse.json({ item: item ?? null });
}

export async function PUT(req: Request) {
  const originError = verifyOrigin(req);
  if (originError) return originError;

  const { response } = await requireAdminApi(req);
  if (response) return response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const values = { ...parsed.data, updatedAt: new Date().toISOString() };
  const [item] = await db
    .insert(siteSettings)
    .values({ id: 1, ...values })
    .onConflictDoUpdate({
      target: siteSettings.id,
      set: values,
    })
    .returning();

  revalidatePublicSite();
  return NextResponse.json({ item });
}
