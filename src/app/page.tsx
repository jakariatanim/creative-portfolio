import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  Download,
  GraduationCap,
  Mail,
  Wrench,
} from "lucide-react";
import { getPublicHomeData } from "@/lib/public-data";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { YouTubeFacade } from "@/components/youtube-facade";
import { PortfolioSection } from "@/components/portfolio-section";
import { FaqAccordion } from "@/components/faq-accordion";
import { FloatingWhatsApp } from "@/components/floating-whatsapp";

async function HomeContent() {
  await connection();
  const data = await getPublicHomeData();
  const { settings, hero, sections } = data;

  const siteName = settings?.siteName ?? "Jakaria Tanim";
  const publicEmail = settings?.publicEmail ?? "";

  // Group skills by groupLabel for clean bento cards
  const skillGroups = new Map<string, typeof data.skills>();
  for (const skill of data.skills) {
    const key = skill.groupLabel || "Tools";
    const list = skillGroups.get(key) ?? [];
    list.push(skill);
    skillGroups.set(key, list);
  }

  // Build section renderers keyed by PLAN §3 keys (empty & hidden sections do not render)
  const sectionRenderers: Record<string, (meta: { heading: string; subheading: string }) => ReactNode> = {
    client_logos: ({ heading }) => {
      if (data.clientLogos.length === 0) return null;
      return (
        <section id="clients" className="scroll-mt-24 py-8">
          <p className="mb-4 text-center text-xs font-bold uppercase tracking-widest text-muted">
            {heading}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6">
            {data.clientLogos.map((logo) => (
              <div
                key={logo.id}
                className="bento-card-sm flex items-center justify-center px-5 py-3"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={logo.logoUrl}
                  alt={logo.name}
                  className="h-7 w-auto object-contain"
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        </section>
      );
    },

    services: ({ heading, subheading }) => {
      if (data.services.length === 0) return null;
      return (
        <section id="services" className="scroll-mt-24 py-12 sm:py-16">
          <div className="mb-7">
            <h2 className="font-display text-3xl font-bold text-fg sm:text-4xl">
              {heading}
            </h2>
            {subheading ? (
              <p className="mt-2 max-w-[60ch] text-sm text-muted">{subheading}</p>
            ) : null}
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {data.services.map((service) => (
              <article
                key={service.id}
                className={`bento-card flex flex-col p-6 ${
                  service.isLead ? "md:col-span-2 bg-accent-soft/60" : ""
                }`}
              >
                <span className="mb-3 inline-flex w-fit rounded-full bg-accent-soft px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-accent border border-accent/30">
                  {service.isLead ? "Lead Service" : "Highlighted"}
                </span>
                <h3 className="font-display text-2xl font-bold text-fg">
                  {service.title}
                </h3>
                <p className="mt-2 text-sm text-muted">
                  {service.shortDescription || service.description}
                </p>
              </article>
            ))}
          </div>
        </section>
      );
    },

    work: ({ heading, subheading }) => {
      if (data.projects.length === 0) return null;
      return (
        <PortfolioSection
          heading={heading}
          subheading={subheading}
          categories={data.categories}
          projects={data.projects}
        />
      );
    },

    process: ({ heading, subheading }) => {
      if (data.processSteps.length === 0) return null;
      return (
        <section id="process" className="scroll-mt-24 py-12 sm:py-16">
          <div className="mb-7">
            <h2 className="font-display text-3xl font-bold text-fg sm:text-4xl">
              {heading}
            </h2>
            {subheading ? (
              <p className="mt-2 max-w-[60ch] text-sm text-muted">{subheading}</p>
            ) : null}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data.processSteps.map((step) => (
              <article key={step.id} className="bento-card-sm p-5">
                <span className="font-display text-2xl font-bold text-accent">
                  {step.stepNumber}
                </span>
                <h3 className="mt-2 font-display text-lg font-bold text-fg">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm text-muted">{step.description}</p>
              </article>
            ))}
          </div>
        </section>
      );
    },

    testimonials: ({ heading, subheading }) => {
      if (data.testimonials.length === 0) return null;
      return (
        <section id="testimonials" className="scroll-mt-24 py-12 sm:py-16">
          <div className="mb-7">
            <h2 className="font-display text-3xl font-bold text-fg sm:text-4xl">
              {heading}
            </h2>
            {subheading ? (
              <p className="mt-2 max-w-[60ch] text-sm text-muted">{subheading}</p>
            ) : null}
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {data.testimonials.map((t) => (
              <blockquote key={t.id} className="bento-card p-6">
                <p className="text-base text-fg">&ldquo;{t.quote}&rdquo;</p>
                <footer className="mt-4 text-sm text-muted">
                  <strong className="text-fg">{t.authorName}</strong>
                  {t.authorRole ? ` — ${t.authorRole}` : ""}
                </footer>
              </blockquote>
            ))}
          </div>
        </section>
      );
    },

    about: ({ heading, subheading }) => {
      const hasBio = Boolean(settings?.bio);
      const hasSkills = data.skills.length > 0;
      const hasEdu = data.education.length > 0;
      const hasCerts = data.certifications.length > 0;
      if (!hasBio && !hasSkills && !hasEdu && !hasCerts) return null;

      return (
        <section id="about" className="scroll-mt-24 py-12 sm:py-16">
          <div className="mb-7">
            <h2 className="font-display text-3xl font-bold text-fg sm:text-4xl">
              {heading}
            </h2>
            {subheading ? (
              <p className="mt-2 max-w-[60ch] text-sm text-muted">{subheading}</p>
            ) : null}
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            {hasBio ? (
              <div className="bento-card p-6 lg:col-span-5">
                <h3 className="font-display text-xl font-bold text-fg">About Me</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {settings?.bio}
                </p>
                {settings?.location ? (
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-accent">
                    {settings.location}
                  </p>
                ) : null}
              </div>
            ) : null}

            {hasSkills ? (
              <div className={`bento-card p-6 ${hasBio ? "lg:col-span-7" : "lg:col-span-12"}`}>
                <div className="flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-accent" aria-hidden="true" />
                  <h3 className="font-display text-xl font-bold text-fg">Tools &amp; Stack</h3>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {Array.from(skillGroups.entries()).map(([group, list]) => (
                    <div key={group} className="space-y-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-muted">
                        {group}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {list.map((skill) => (
                          <span
                            key={skill.id}
                            className="rounded-lg border border-border bg-bg px-2.5 py-1 text-xs font-medium text-fg"
                          >
                            {skill.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {hasEdu ? (
              <div className="bento-card-sm p-6 lg:col-span-6">
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-accent" aria-hidden="true" />
                  <h3 className="font-display text-lg font-bold text-fg">Education</h3>
                </div>
                <div className="mt-4 space-y-4">
                  {data.education.map((edu) => (
                    <div key={edu.id}>
                      <p className="font-semibold text-fg">{edu.degree}</p>
                      <p className="text-sm text-muted">{edu.institution}</p>
                      {edu.period ? (
                        <p className="mt-0.5 text-xs text-accent">{edu.period}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {hasCerts ? (
              <div className="bento-card-sm p-6 lg:col-span-6">
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-accent" aria-hidden="true" />
                  <h3 className="font-display text-lg font-bold text-fg">Certifications</h3>
                </div>
                <div className="mt-4 space-y-4">
                  {data.certifications.map((cert) => (
                    <div key={cert.id}>
                      <p className="font-semibold text-fg">{cert.title}</p>
                      <p className="text-sm text-muted">
                        {cert.issuer}
                        {cert.issueYear ? ` · ${cert.issueYear}` : ""}
                      </p>
                      {cert.credentialUrl ? (
                        <a
                          href={cert.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                        >
                          View credential
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </a>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </section>
      );
    },

    faq: ({ heading, subheading }) => {
      if (data.faqs.length === 0) return null;
      return (
        <section id="faq" className="scroll-mt-24 py-12 sm:py-16">
          <div className="mb-7">
            <h2 className="font-display text-3xl font-bold text-fg sm:text-4xl">
              {heading}
            </h2>
            {subheading ? (
              <p className="mt-2 max-w-[60ch] text-sm text-muted">{subheading}</p>
            ) : null}
          </div>
          <FaqAccordion items={data.faqs} />
        </section>
      );
    },

    contact: ({ heading, subheading }) => {
      return (
        <section id="contact" className="scroll-mt-24 py-12 pb-20 sm:py-16 sm:pb-24">
          <div className="bento-card grid gap-6 p-6 sm:p-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="font-display text-3xl font-bold text-fg sm:text-4xl">
                {heading}
              </h2>
              {subheading ? (
                <p className="mt-3 max-w-[56ch] text-sm text-muted">{subheading}</p>
              ) : null}
              <div className="mt-6 flex flex-wrap gap-3">
                {publicEmail ? (
                  <a
                    href={`mailto:${publicEmail}`}
                    className="bento-btn-primary inline-flex items-center gap-2 px-5 py-3 text-sm"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    {publicEmail}
                  </a>
                ) : null}
                {data.socialLinks.slice(0, 3).map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bento-btn-secondary inline-flex items-center gap-1.5 px-4 py-3 text-sm"
                  >
                    {link.label}
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-center rounded-2xl border-2 border-dashed border-border bg-bg p-5 lg:col-span-5">
              <p className="font-display text-base font-bold text-fg">
                Inquiry Form
              </p>
              <p className="mt-1.5 text-sm text-muted">
                The interactive contact form with database inbox and email alerts will be wired in Phase 4.
              </p>
            </div>
          </div>
        </section>
      );
    },
  };

  return (
    <>
      <SiteHeader
        logoText={settings?.logoText || siteName}
        navItems={data.navItems}
        ctaLabel={settings?.headerCtaLabel || "Hire Me"}
        ctaHref={settings?.headerCtaHref || "#contact"}
        ctaVisible={settings?.headerCtaVisible ?? true}
      />

      <main id="main-content" className="mx-auto w-full max-w-[1120px] flex-1 px-4 sm:px-6">
        {/* Hero */}
        {hero ? (
          <section className="py-12 sm:py-16 lg:py-20">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className={hero.showreelVisible ? "lg:col-span-7" : "lg:col-span-12"}>
                {hero.badgeVisible && hero.badgeText ? (
                  <span className="mb-5 inline-flex items-center gap-2 rounded-full bg-badge-bg px-3.5 py-1.5 text-xs font-bold text-badge-fg">
                    <span className="h-2 w-2 rounded-full bg-current" aria-hidden="true" />
                    {hero.badgeText}
                  </span>
                ) : null}

                <h1 className="font-display text-4xl font-bold leading-[1.08] text-fg sm:text-5xl lg:text-[3.5rem]">
                  {hero.headline}
                </h1>

                {hero.subheadline ? (
                  <p className="mt-4 max-w-[56ch] text-base text-muted sm:text-lg">
                    {hero.subheadline}
                  </p>
                ) : null}

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  {hero.primaryCtaVisible && hero.primaryCtaLabel ? (
                    <Link
                      href={hero.primaryCtaHref}
                      className="bento-btn-primary inline-flex items-center justify-center px-5 py-3 text-sm"
                    >
                      {hero.primaryCtaLabel}
                    </Link>
                  ) : null}
                  {hero.secondaryCtaVisible && hero.secondaryCtaLabel ? (
                    <Link
                      href={hero.secondaryCtaHref}
                      className="bento-btn-secondary inline-flex items-center justify-center px-5 py-3 text-sm"
                    >
                      {hero.secondaryCtaLabel}
                    </Link>
                  ) : null}
                  {hero.cvButtonVisible && settings?.cvUrl ? (
                    <a
                      href={settings.cvUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-fg hover:text-accent"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      {hero.cvButtonLabel || "Download CV"}
                    </a>
                  ) : null}
                </div>
              </div>

              {hero.showreelVisible ? (
                <div className="bento-card p-3.5 lg:col-span-5">
                  <YouTubeFacade
                    url={hero.showreelYoutubeUrl}
                    title={hero.showreelTitle || "Showreel"}
                    aspectRatio="16:9"
                    duration={hero.showreelDuration}
                  />
                  <div className="mt-3 flex items-center justify-between px-1 text-xs text-muted">
                    <span className="font-semibold text-fg">Lead: Video Editing</span>
                    <span>{hero.showreelDuration || "16:9"}</span>
                  </div>
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        {/* Dynamic ordered sections (hidden & empty sections do not render) */}
        {sections.map((section) => {
          if (!section.isVisible) return null;
          const render = sectionRenderers[section.key];
          if (!render) return null;
          return (
            <div key={section.key}>
              {render({ heading: section.heading, subheading: section.subheading })}
            </div>
          );
        })}
      </main>

      <SiteFooter
        siteName={siteName}
        footerText={settings?.footerText ?? ""}
        publicEmail={publicEmail}
        socialLinks={data.socialLinks}
      />

      <FloatingWhatsApp
        number={settings?.whatsappNumber ?? ""}
        enabled={settings?.whatsappEnabled ?? false}
      />
    </>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-bg p-6 text-sm text-muted">
          Loading portfolio...
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
