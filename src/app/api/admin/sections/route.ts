import { NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { sections } from "@/db/schema";
import { requireAdminApi } from "@/lib/auth";

export async function GET(req: Request) {
  const { response } = await requireAdminApi(req);
  if (response) return response;

  const items = await db
    .select()
    .from(sections)
    .orderBy(asc(sections.sortOrder));
  return NextResponse.json({ items });
}
