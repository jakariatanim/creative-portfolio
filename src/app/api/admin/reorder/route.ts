import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { sections } from "@/db/schema";
import { RESOURCE_MAP, type ResourceKey } from "@/lib/admin-crud";
import { requireAdminApi, verifyOrigin } from "@/lib/auth";
import { revalidatePublicSite } from "@/lib/revalidate";
import { reorderSchema } from "@/lib/validation";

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

  const parsed = reorderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { resource, items } = parsed.data;
  const now = new Date().toISOString();

  if (resource === "sections") {
    for (const row of items) {
      await db
        .update(sections)
        .set({ sortOrder: row.sortOrder, updatedAt: now })
        .where(eq(sections.key, String(row.id)));
    }
  } else {
    const table = RESOURCE_MAP[resource as ResourceKey].table;
    for (const row of items) {
      if (typeof row.id !== "number") continue;
      await db
        .update(table)
        .set({ sortOrder: row.sortOrder, updatedAt: now } as Partial<typeof table.$inferInsert>)
        .where(eq(table.id, row.id));
    }
  }

  revalidatePublicSite();
  return NextResponse.json({ ok: true });
}
