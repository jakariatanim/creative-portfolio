import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Clock, Layers, Wrench } from "lucide-react";
import { getPublicProjectBySlug, getPublicShellData } from "@/lib/public-data";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { YouTubeFacade } from "@/components/youtube-facade";
import { GalleryModal } from "@/components/gallery-modal";

async function WorkDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await connection();
  const [shell, detail] = await Promise.all([
    getPublicShellData(),
    getPublicProjectBySlug(slug),
  ]);

  if (!detail) notFound();

  const { project, category, service, media, metrics } = detail;
  const siteName = shell.settings?.siteName ?? "Jakaria Tanim";
  const isVertical = project.format === "9:16";
  const isVideo =
    category?.slug === "video-editing" ||
    project.format === "16:9" ||
    project.format === "9:16" ||
    Boolean(project.youtubeUrl);

  const galleryItems = media.filter((m) => m.type === "image");

  return (
    <>
      <SiteHeader
        logoText={shell.settings?.logoText || siteName}
        navItems={shell.navItems}
        ctaLabel={shell.settings?.headerCtaLabel || "Hire Me"}
        ctaHref={shell.settings?.headerCtaHref || "#contact"}
        ctaVisible={shell.settings?.headerCtaVisible ?? true}
      />

      <main id="main-content" className="mx-auto w-full max-w-[980px] flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <Link
          href="/#work"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-fg"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to portfolio
        </Link>

        <header className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold text-fg">
              {service?.title || category?.name || "Project"}
            </span>
            {project.isPractice ? (
              <span className="rounded-full bg-badge-bg px-3 py-1 text-xs font-bold text-badge-fg">
                {project.practiceLabel || "Practice / Concept"}
              </span>
            ) : null}
          </div>

          <h1 className="font-display text-3xl font-bold leading-tight text-fg sm:text-5xl">
            {project.title}
          </h1>

          {project.summary ? (
            <p className="max-w-[65ch] text-base text-muted sm:text-lg">
              {project.summary}
            </p>
          ) : null}

          <div className="bento-card-sm grid gap-4 p-5 sm:grid-cols-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Client</p>
              <p className="mt-1 text-sm font-semibold text-fg">
                {project.clientName || "—"}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Role</p>
              <p className="mt-1 text-sm font-semibold text-fg">
                {project.role || "—"}
              </p>
            </div>
            <div>
              <p className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-muted">
                <Wrench className="h-3 w-3" aria-hidden="true" /> Tools
              </p>
              <p className="mt-1 text-sm font-semibold text-fg">
                {project.toolsUsed || "—"}
              </p>
            </div>
            <div>
              <p className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-muted">
                {project.duration ? (
                  <Clock className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <Layers className="h-3 w-3" aria-hidden="true" />
                )}
                {project.campaignDuration ? "Campaign" : "Format"}
              </p>
              <p className="mt-1 text-sm font-semibold text-accent">
                {project.campaignDuration ||
                  (project.duration
                    ? `${project.format} · ${project.duration}`
                    : project.format)}
              </p>
            </div>
          </div>
        </header>

        {/* Video facade (16:9 or 9:16) */}
        {isVideo ? (
          <section className="mt-8 bento-card p-4 sm:p-5">
            <YouTubeFacade
              url={project.youtubeUrl}
              title={project.title}
              aspectRatio={isVertical ? "9:16" : "16:9"}
              duration={project.duration}
            />
          </section>
        ) : null}

        {/* Metrics (Meta Marketing / campaign stats) */}
        {metrics.length > 0 ? (
          <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {metrics.map((metric) => (
              <div key={metric.id} className="bento-card-sm p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-muted">
                  {metric.label}
                </p>
                <p className="mt-1 font-display text-3xl font-bold text-accent">
                  {metric.value}
                </p>
                {metric.note ? (
                  <p className="mt-1 text-xs text-muted">{metric.note}</p>
                ) : null}
              </div>
            ))}
          </section>
        ) : null}

        {/* Problem -> Solution -> Result */}
        <section className="mt-8 grid gap-5 md:grid-cols-3">
          <div className="bento-card-sm p-6">
            <h2 className="font-display text-lg font-bold text-fg">Problem</h2>
            <p className="mt-2 text-sm text-muted">
              {project.problem || "Add problem statement in /admin."}
            </p>
          </div>
          <div className="bento-card-sm p-6">
            <h2 className="font-display text-lg font-bold text-fg">Solution</h2>
            <p className="mt-2 text-sm text-muted">
              {project.solution || "Add solution details in /admin."}
            </p>
          </div>
          <div className="bento-card-sm p-6">
            <h2 className="font-display text-lg font-bold text-fg">Result</h2>
            <p className="mt-2 text-sm text-muted">
              {project.result || "Add result summary in /admin."}
            </p>
          </div>
        </section>

        {/* Optional Before / After */}
        {project.beforeImageUrl && project.afterImageUrl ? (
          <section className="mt-8">
            <h2 className="mb-4 font-display text-2xl font-bold text-fg">
              Before &amp; After
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="bento-card overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={project.beforeImageUrl}
                  alt={`${project.title} before`}
                  className="aspect-[16/10] w-full object-cover"
                  loading="lazy"
                />
                <p className="border-t-2 border-border px-4 py-2 text-xs font-bold uppercase tracking-wider text-muted">
                  Before
                </p>
              </div>
              <div className="bento-card overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={project.afterImageUrl}
                  alt={`${project.title} after`}
                  className="aspect-[16/10] w-full object-cover"
                  loading="lazy"
                />
                <p className="border-t-2 border-border px-4 py-2 text-xs font-bold uppercase tracking-wider text-accent">
                  After
                </p>
              </div>
            </div>
          </section>
        ) : null}

        {/* Gallery with Modal */}
        {galleryItems.length > 0 ? (
          <section className="mt-8">
            <h2 className="mb-4 font-display text-2xl font-bold text-fg">
              Gallery
            </h2>
            <GalleryModal items={galleryItems} />
          </section>
        ) : null}

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t-2 border-border pt-6">
          <Link href="/#work" className="bento-btn-secondary px-4 py-2.5 text-sm">
            ← All Projects
          </Link>
          <div className="flex flex-wrap gap-3">
            {project.externalUrl ? (
              <a
                href={project.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bento-btn-secondary inline-flex items-center gap-1.5 px-4 py-2.5 text-sm"
              >
                External Link
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : null}
            <Link href="/#contact" className="bento-btn-primary px-5 py-2.5 text-sm">
              Start a similar project
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter
        siteName={siteName}
        footerText={shell.settings?.footerText ?? ""}
        publicEmail={shell.settings?.publicEmail ?? ""}
        socialLinks={shell.socialLinks}
      />
    </>
  );
}

export default function WorkPage({ params }: PageProps<"/work/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-bg p-6 text-sm text-muted">
          Loading case study...
        </div>
      }
    >
      <WorkDetail params={params} />
    </Suspense>
  );
}
