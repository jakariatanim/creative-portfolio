import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { messages } from "@/db/schema";
import { requireAdminApi } from "@/lib/auth";

export async function GET(req: Request) {
  const { response } = await requireAdminApi(req);
  if (response) return response;

  const items = await db
    .select()
    .from(messages)
    .orderBy(desc(messages.createdAt), desc(messages.id));
  return NextResponse.json({ items });
}
