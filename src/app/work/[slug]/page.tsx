import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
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
  const siteName = shell.settings?.siteName ?? "Portfolio";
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
        logoUrl={shell.settings?.logoUrl || ""}
        navItems={shell.navItems}
        ctaLabel={shell.settings?.headerCtaLabel || "Contact"}
        ctaHref={shell.settings?.headerCtaHref || "#contact"}
        ctaVisible={shell.settings?.headerCtaVisible ?? true}
      />

      <main id="main-content" className="studio-container max-w-[1000px] flex-1 py-10 sm:py-16">
        <Link
          href="/#work"
          className="inline-flex min-h-11 items-center gap-1.5 text-sm text-muted transition-colors duration-150 hover:text-fg md:min-h-0"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          Back to work
        </Link>

        <header className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-muted tabular-nums">
            <span>{service?.title || category?.name || "Project"}</span>
            {project.isPractice ? (
              <>
                <span aria-hidden="true">/</span>
                <span className="text-accent">
                  {project.practiceLabel || "Practice / Concept"}
                </span>
              </>
            ) : null}
          </div>

          <h1 className="font-display text-[clamp(2rem,4.5vw,3.25rem)] leading-[1.08] text-fg">
            {project.title}
          </h1>

          {project.summary ? (
            <p className="max-w-[60ch] text-base leading-relaxed text-fg-secondary sm:text-lg">
              {project.summary}
            </p>
          ) : null}

          <div className="grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            <div className="bg-surface p-4">
              <p className="text-xs text-muted">Client</p>
              <p className="mt-1 text-sm text-fg">{project.clientName || "—"}</p>
            </div>
            <div className="bg-surface p-4">
              <p className="text-xs text-muted">Role</p>
              <p className="mt-1 text-sm text-fg">{project.role || "—"}</p>
            </div>
            <div className="bg-surface p-4">
              <p className="text-xs text-muted">Tools</p>
              <p className="mt-1 text-sm text-fg">{project.toolsUsed || "—"}</p>
            </div>
            <div className="bg-surface p-4">
              <p className="text-xs text-muted">
                {project.campaignDuration ? "Campaign" : "Format"}
              </p>
              <p className="mt-1 font-mono text-sm text-accent tabular-nums">
                {project.campaignDuration ||
                  (project.duration
                    ? `${project.format} · ${project.duration}`
                    : project.format)}
              </p>
            </div>
          </div>
        </header>

        {isVideo ? (
          <section className="mt-8 bento-card p-3 sm:p-4">
            <YouTubeFacade
              url={project.youtubeUrl}
              title={project.title}
              aspectRatio={isVertical ? "9:16" : "16:9"}
              duration={project.duration}
            />
          </section>
        ) : null}

        {metrics.length > 0 ? (
          <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {metrics.map((metric) => (
              <div key={metric.id} className="bento-card-sm p-5">
                <p className="text-xs text-muted">{metric.label}</p>
                <p className="mt-1 font-display text-3xl text-accent tabular-nums">
                  {metric.value}
                </p>
                {metric.note ? (
                  <p className="mt-1 text-xs text-muted">{metric.note}</p>
                ) : null}
              </div>
            ))}
          </section>
        ) : null}

        <section className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-3">
          <div className="bg-surface p-6">
            <h2 className="font-display text-base text-fg">Problem</h2>
            <p className="mt-2 text-sm leading-relaxed text-fg-secondary">
              {project.problem || "—"}
            </p>
          </div>
          <div className="bg-surface p-6">
            <h2 className="font-display text-base text-fg">Solution</h2>
            <p className="mt-2 text-sm leading-relaxed text-fg-secondary">
              {project.solution || "—"}
            </p>
          </div>
          <div className="bg-surface p-6">
            <h2 className="font-display text-base text-fg">Result</h2>
            <p className="mt-2 text-sm leading-relaxed text-fg-secondary">
              {project.result || "—"}
            </p>
          </div>
        </section>

        {project.beforeImageUrl && project.afterImageUrl ? (
          <section className="mt-10">
            <h2 className="mb-4 font-display text-2xl text-fg">Before and after</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="bento-card overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={project.beforeImageUrl}
                  alt={`${project.title} before`}
                  className="aspect-[16/10] w-full object-cover"
                  loading="lazy"
                />
                <p className="border-t border-border px-4 py-2.5 text-xs text-muted">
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
                <p className="border-t border-border px-4 py-2.5 text-xs text-accent">
                  After
                </p>
              </div>
            </div>
          </section>
        ) : null}

        {galleryItems.length > 0 ? (
          <section className="mt-10">
            <h2 className="mb-4 font-display text-2xl text-fg">Gallery</h2>
            <GalleryModal items={galleryItems} />
          </section>
        ) : null}

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
          <Link href="/#work" className="bento-btn-secondary inline-flex h-11 items-center px-4 text-sm">
            All projects
          </Link>
          <div className="flex flex-wrap gap-3">
            {project.externalUrl ? (
              <a
                href={project.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bento-btn-secondary inline-flex h-11 items-center gap-1.5 px-4 text-sm"
              >
                External link
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </a>
            ) : null}
            <Link href="/#contact" className="bento-btn-primary inline-flex h-11 items-center px-5 text-sm">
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
          Loading case study
        </div>
      }
    >
      <WorkDetail params={params} />
    </Suspense>
  );
}
