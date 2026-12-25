import { desc } from "drizzle-orm";
import { db } from "@/db";
import { messages } from "@/db/schema";
import { requireAdminApi } from "@/lib/auth";
import { buildCsv } from "@/lib/csv";

export async function GET(req: Request) {
  const { response } = await requireAdminApi(req);
  if (response) return response;

  const rows = await db
    .select()
    .from(messages)
    .orderBy(desc(messages.createdAt), desc(messages.id));

  const csv = buildCsv(
    ["ID", "Name", "Email", "Service", "Budget", "Message", "Read", "Archived", "EmailSent", "CreatedAt"],
    rows.map((r) => [
      r.id,
      r.name,
      r.email,
      r.service,
      r.budget,
      r.body,
      r.isRead ? "Yes" : "No",
      r.isArchived ? "Yes" : "No",
      r.emailSent ? "Yes" : "No",
      r.createdAt,
    ]),
  );

  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="portfolio-messages.csv"',
      "Cache-Control": "no-store",
    },
  });
}
