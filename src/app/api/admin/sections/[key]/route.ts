import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { sections } from "@/db/schema";
import { requireAdminApi, verifyOrigin } from "@/lib/auth";
import { revalidatePublicSite } from "@/lib/revalidate";
import { sectionUpdateSchema } from "@/lib/validation";

export async function PUT(
  req: Request,
  context: { params: Promise<{ key: string }> },
) {
  const originError = verifyOrigin(req);
  if (originError) return originError;

  const { response } = await requireAdminApi(req);
  if (response) return response;

  const { key } = await context.params;
  if (!/^[a-z0-9_]+$/.test(key)) {
    return NextResponse.json({ error: "Invalid section key" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = sectionUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const now = new Date().toISOString();
  let item;

  if (key === "privacy" || key === "footer") {
    const [upserted] = await db
      .insert(sections)
      .values({
        key,
        heading: parsed.data.heading,
        subheading: parsed.data.subheading,
        sortOrder: 99,
        isVisible: false,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: sections.key,
        set: {
          heading: parsed.data.heading,
          subheading: parsed.data.subheading,
          updatedAt: now,
        },
      })
      .returning();
    item = upserted;
  } else {
    const [updated] = await db
      .update(sections)
      .set({
        ...parsed.data,
        updatedAt: now,
      })
      .where(eq(sections.key, key))
      .returning();
    item = updated;
  }

  if (!item) {
    return NextResponse.json({ error: "Section not found" }, { status: 404 });
  }

  revalidatePublicSite();
  return NextResponse.json({ item });
}
