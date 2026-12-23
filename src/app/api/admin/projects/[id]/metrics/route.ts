import { NextResponse } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { projectMetrics, projects } from "@/db/schema";
import { requireAdminApi, verifyOrigin } from "@/lib/auth";
import { revalidatePublicSite } from "@/lib/revalidate";
import { projectMetricSchema } from "@/lib/validation";

function parseId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { response } = await requireAdminApi(req);
  if (response) return response;

  const { id: rawId } = await context.params;
  const projectId = parseId(rawId);
  if (!projectId) return NextResponse.json({ error: "Invalid project id" }, { status: 400 });

  const items = await db
    .select()
    .from(projectMetrics)
    .where(eq(projectMetrics.projectId, projectId))
    .orderBy(asc(projectMetrics.sortOrder), asc(projectMetrics.id));
  return NextResponse.json({ items });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const originError = verifyOrigin(req);
  if (originError) return originError;

  const { response } = await requireAdminApi(req);
  if (response) return response;

  const { id: rawId } = await context.params;
  const projectId = parseId(rawId);
  if (!projectId) return NextResponse.json({ error: "Invalid project id" }, { status: 400 });

  const [proj] = await db.select({ slug: projects.slug }).from(projects).where(eq(projects.id, projectId));
  if (!proj) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = projectMetricSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const [item] = await db
    .insert(projectMetrics)
    .values({ projectId, ...parsed.data })
    .returning();
  revalidatePublicSite(proj.slug);
  return NextResponse.json({ item }, { status: 201 });
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const originError = verifyOrigin(req);
  if (originError) return originError;

  const { response } = await requireAdminApi(req);
  if (response) return response;

  const { id: rawId } = await context.params;
  const projectId = parseId(rawId);
  const metricIdRaw = new URL(req.url).searchParams.get("metricId") ?? "";
  const metricId = parseId(metricIdRaw);
  if (!projectId || !metricId) {
    return NextResponse.json({ error: "Invalid project id or metricId" }, { status: 400 });
  }

  const [deleted] = await db
    .delete(projectMetrics)
    .where(and(eq(projectMetrics.id, metricId), eq(projectMetrics.projectId, projectId)))
    .returning();
  if (!deleted) return NextResponse.json({ error: "Metric not found" }, { status: 404 });

  revalidatePublicSite();
  return NextResponse.json({ ok: true, id: metricId });
}
