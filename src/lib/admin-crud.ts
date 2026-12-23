import { NextResponse } from "next/server";
import { asc, count, eq } from "drizzle-orm";
import type { z } from "zod";
import { db } from "@/db";
import {
  categories,
  certifications,
  clientLogos,
  education,
  faqs,
  navItems,
  processSteps,
  projects,
  services,
  skills,
  socialLinks,
  testimonials,
} from "@/db/schema";
import { requireAdminApi, verifyOrigin } from "@/lib/auth";
import { revalidatePublicSite } from "@/lib/revalidate";
import {
  categorySchema,
  certificationSchema,
  clientLogoSchema,
  educationSchema,
  faqSchema,
  navItemSchema,
  processStepSchema,
  projectSchema,
  serviceSchema,
  skillSchema,
  socialLinkSchema,
  testimonialSchema,
} from "@/lib/validation";

export const RESOURCE_MAP = {
  "nav-items": { table: navItems, schema: navItemSchema, orderCol: navItems.sortOrder },
  "social-links": { table: socialLinks, schema: socialLinkSchema, orderCol: socialLinks.sortOrder },
  services: { table: services, schema: serviceSchema, orderCol: services.sortOrder },
  categories: { table: categories, schema: categorySchema, orderCol: categories.sortOrder },
  projects: { table: projects, schema: projectSchema, orderCol: projects.sortOrder },
  skills: { table: skills, schema: skillSchema, orderCol: skills.sortOrder },
  "process-steps": { table: processSteps, schema: processStepSchema, orderCol: processSteps.sortOrder },
  education: { table: education, schema: educationSchema, orderCol: education.sortOrder },
  certifications: { table: certifications, schema: certificationSchema, orderCol: certifications.sortOrder },
  "client-logos": { table: clientLogos, schema: clientLogoSchema, orderCol: clientLogos.sortOrder },
  testimonials: { table: testimonials, schema: testimonialSchema, orderCol: testimonials.sortOrder },
  faqs: { table: faqs, schema: faqSchema, orderCol: faqs.sortOrder },
} as const;

export type ResourceKey = keyof typeof RESOURCE_MAP;

function parseId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const num = Number(raw);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

function dbErrorResponse(err: unknown) {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes("UNIQUE constraint")) {
    return NextResponse.json(
      { error: "A record with that unique value (e.g., slug) already exists." },
      { status: 409 },
    );
  }
  if (msg.includes("FOREIGN KEY constraint")) {
    return NextResponse.json(
      { error: "Referenced record does not exist or is still in use." },
      { status: 409 },
    );
  }
  return NextResponse.json({ error: "Database error" }, { status: 500 });
}

export function createCollectionHandlers(resourceKey: ResourceKey) {
  const config = RESOURCE_MAP[resourceKey];
  const table = config.table;
  const schema = config.schema as z.ZodTypeAny;

  async function GET(req: Request) {
    const { response } = await requireAdminApi(req);
    if (response) return response;

    const rows = await db
      .select()
      .from(table)
      .orderBy(asc(config.orderCol), asc(table.id));
    return NextResponse.json({ items: rows });
  }

  async function POST(req: Request) {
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

    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    try {
      const [created] = await db
        .insert(table)
        .values(parsed.data as Record<string, unknown> as typeof table.$inferInsert)
        .returning();
      revalidatePublicSite(
        resourceKey === "projects" && "slug" in created
          ? String((created as { slug?: string }).slug ?? "")
          : undefined,
      );
      return NextResponse.json({ item: created }, { status: 201 });
    } catch (err) {
      return dbErrorResponse(err);
    }
  }

  return { GET, POST };
}

export function createItemHandlers(resourceKey: ResourceKey) {
  const config = RESOURCE_MAP[resourceKey];
  const table = config.table;
  const schema = config.schema as z.ZodTypeAny;

  async function GET(
    req: Request,
    context: { params: Promise<{ id: string }> },
  ) {
    const { response } = await requireAdminApi(req);
    if (response) return response;

    const { id: rawId } = await context.params;
    const id = parseId(rawId);
    if (!id) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

    const [item] = await db.select().from(table).where(eq(table.id, id));
    if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ item });
  }

  async function PUT(
    req: Request,
    context: { params: Promise<{ id: string }> },
  ) {
    const originError = verifyOrigin(req);
    if (originError) return originError;

    const { response } = await requireAdminApi(req);
    if (response) return response;

    const { id: rawId } = await context.params;
    const id = parseId(rawId);
    if (!id) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    try {
      const [updated] = await db
        .update(table)
        .set({
          ...(parsed.data as Record<string, unknown>),
          updatedAt: new Date().toISOString(),
        } as Partial<typeof table.$inferInsert>)
        .where(eq(table.id, id))
        .returning();

      if (!updated) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }
      revalidatePublicSite(
        resourceKey === "projects" && "slug" in updated
          ? String((updated as { slug?: string }).slug ?? "")
          : undefined,
      );
      return NextResponse.json({ item: updated });
    } catch (err) {
      return dbErrorResponse(err);
    }
  }

  async function DELETE(
    req: Request,
    context: { params: Promise<{ id: string }> },
  ) {
    const originError = verifyOrigin(req);
    if (originError) return originError;

    const { response } = await requireAdminApi(req);
    if (response) return response;

    const { id: rawId } = await context.params;
    const id = parseId(rawId);
    if (!id) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

    // PLAN §4 rule: categories with projects cannot be deleted, only hidden.
    if (resourceKey === "categories") {
      const [{ value: projCount }] = await db
        .select({ value: count() })
        .from(projects)
        .where(eq(projects.categoryId, id));
      if (projCount > 0) {
        return NextResponse.json(
          {
            error:
              "Cannot delete a category that still has projects. Hide it instead.",
          },
          { status: 409 },
        );
      }
    }

    try {
      const [deleted] = await db
        .delete(table)
        .where(eq(table.id, id))
        .returning();
      if (!deleted) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }
      revalidatePublicSite();
      return NextResponse.json({ ok: true, id });
    } catch (err) {
      return dbErrorResponse(err);
    }
  }

  return { GET, PUT, DELETE };
}
