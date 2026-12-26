import { cacheTag } from "next/cache";
import { asc, eq, and } from "drizzle-orm";
import { db } from "@/db";
import {
  siteSettings,
  hero,
  navItems,
  sections,
  socialLinks,
  services,
  categories,
  projects,
  projectMedia,
  projectMetrics,
  skills,
  processSteps,
  education,
  certifications,
  clientLogos,
  testimonials,
  faqs,
} from "@/db/schema";
import { parseFooterConfig } from "@/lib/footer-config";

export async function getPublicShellData() {
  "use cache";
  cacheTag("portfolio-data");
  const [[settingsRow], navRows, socialRows, [footerSection]] = await Promise.all([
    db.select().from(siteSettings).where(eq(siteSettings.id, 1)),
    db
      .select()
      .from(navItems)
      .where(eq(navItems.isVisible, true))
      .orderBy(asc(navItems.sortOrder), asc(navItems.id)),
    db
      .select()
      .from(socialLinks)
      .where(eq(socialLinks.isVisible, true))
      .orderBy(asc(socialLinks.sortOrder), asc(socialLinks.id)),
    db.select().from(sections).where(eq(sections.key, "footer")),
  ]);

  return {
    settings: settingsRow ?? null,
    navItems: navRows,
    socialLinks: socialRows,
    footerConfig: parseFooterConfig(footerSection?.subheading),
  };
}

export async function getPublicHomeData() {
  "use cache";
  cacheTag("portfolio-data");
  const [
    shell,
    heroRows,
    sectionRows,
    serviceRows,
    categoryRows,
    projectRows,
    skillRows,
    processRows,
    educationRows,
    certificationRows,
    clientLogoRows,
    testimonialRows,
    faqRows,
  ] = await Promise.all([
    getPublicShellData(),
    db.select().from(hero).where(eq(hero.id, 1)),
    db.select().from(sections).orderBy(asc(sections.sortOrder)),
    db
      .select()
      .from(services)
      .where(eq(services.isVisible, true))
      .orderBy(asc(services.sortOrder), asc(services.id)),
    db
      .select()
      .from(categories)
      .where(eq(categories.isVisible, true))
      .orderBy(asc(categories.sortOrder), asc(categories.id)),
    db
      .select()
      .from(projects)
      .where(and(eq(projects.status, "published"), eq(projects.isVisible, true)))
      .orderBy(asc(projects.sortOrder), asc(projects.id)),
    db
      .select()
      .from(skills)
      .where(eq(skills.isVisible, true))
      .orderBy(asc(skills.sortOrder), asc(skills.id)),
    db
      .select()
      .from(processSteps)
      .where(eq(processSteps.isVisible, true))
      .orderBy(asc(processSteps.sortOrder), asc(processSteps.id)),
    db
      .select()
      .from(education)
      .where(eq(education.isVisible, true))
      .orderBy(asc(education.sortOrder), asc(education.id)),
    db
      .select()
      .from(certifications)
      .where(eq(certifications.isVisible, true))
      .orderBy(asc(certifications.sortOrder), asc(certifications.id)),
    db
      .select()
      .from(clientLogos)
      .where(eq(clientLogos.isVisible, true))
      .orderBy(asc(clientLogos.sortOrder), asc(clientLogos.id)),
    db
      .select()
      .from(testimonials)
      .where(eq(testimonials.isVisible, true))
      .orderBy(asc(testimonials.sortOrder), asc(testimonials.id)),
    db
      .select()
      .from(faqs)
      .where(eq(faqs.isVisible, true))
      .orderBy(asc(faqs.sortOrder), asc(faqs.id)),
  ]);

  const categoryMap = new Map(categoryRows.map((c) => [c.id, c]));
  const serviceMap = new Map(serviceRows.map((s) => [s.id, s]));

  // Only show projects whose category is visible (or keep visible ones mapped cleanly)
  const visibleProjects = projectRows
    .filter((p) => categoryMap.has(p.categoryId))
    .map((p) => {
      const cat = categoryMap.get(p.categoryId);
      const svc = p.serviceId ? serviceMap.get(p.serviceId) : undefined;
      return {
        ...p,
        categorySlug: cat?.slug ?? "",
        categoryName: cat?.name ?? "",
        serviceTitle: svc?.title ?? cat?.name ?? "",
      };
    });

  return {
    ...shell,
    hero: heroRows[0] ?? null,
    sections: sectionRows,
    services: serviceRows,
    categories: categoryRows,
    projects: visibleProjects,
    skills: skillRows,
    processSteps: processRows,
    education: educationRows,
    certifications: certificationRows,
    clientLogos: clientLogoRows,
    testimonials: testimonialRows,
    faqs: faqRows,
  };
}

export async function getPublicPrivacySection() {
  "use cache";
  cacheTag("portfolio-data");
  const rows = await db.select().from(sections).where(eq(sections.key, "privacy"));
  return rows[0] ?? null;
}

export async function getPublicProjectBySlug(slug: string) {
  "use cache";
  cacheTag("portfolio-data");
  const [project] = await db
    .select()
    .from(projects)
    .where(
      and(
        eq(projects.slug, slug),
        eq(projects.status, "published"),
        eq(projects.isVisible, true),
      ),
    );

  if (!project) return null;

  const [categoryRows, serviceRows, mediaRows, metricRows] = await Promise.all([
    db.select().from(categories).where(eq(categories.id, project.categoryId)),
    project.serviceId
      ? db.select().from(services).where(eq(services.id, project.serviceId))
      : Promise.resolve([]),
    db
      .select()
      .from(projectMedia)
      .where(eq(projectMedia.projectId, project.id))
      .orderBy(asc(projectMedia.sortOrder), asc(projectMedia.id)),
    db
      .select()
      .from(projectMetrics)
      .where(eq(projectMetrics.projectId, project.id))
      .orderBy(asc(projectMetrics.sortOrder), asc(projectMetrics.id)),
  ]);

  return {
    project,
    category: categoryRows[0] ?? null,
    service: serviceRows[0] ?? null,
    media: mediaRows,
    metrics: metricRows,
  };
}
