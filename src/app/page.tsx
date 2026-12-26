import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { ArrowUpRight, Download } from "lucide-react";
import { getPublicHomeData } from "@/lib/public-data";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PortfolioSection } from "@/components/portfolio-section";
import { FaqAccordion } from "@/components/faq-accordion";
import { ContactForm } from "@/components/contact-form";
import { parseHeroFrame } from "@/lib/hero-frame";
import { parseContactConfig } from "@/lib/contact-config";

function stripTrailingPeriod(text: string): string {
  return text.trim().replace(/\.$/, "");
}

async function HomeContent() {
  await connection();
  const data = await getPublicHomeData();
  const { settings, hero, sections } = data;

  const siteName = settings?.siteName ?? "Portfolio";
  const publicEmail = settings?.publicEmail ?? "";

  const skillGroups = new Map<string, typeof data.skills>();
  for (const skill of data.skills) {
    const key = skill.groupLabel || "Tools";
    const list = skillGroups.get(key) ?? [];
    list.push(skill);
    skillGroups.set(key, list);
  }

  const sectionRenderers: Record<
    string,
    (meta: { heading: string; subheading: string }) => ReactNode
  > = {
    client_logos: ({ heading }) => {
      if (data.clientLogos.length === 0) return null;
      return (
        <section id="clients" className="scroll-mt-20 border-t border-border py-10">
          <p className="mb-5 text-xs text-muted">{heading}</p>
          <div className="flex flex-wrap items-center gap-6">
            {data.clientLogos.map((logo) => (
              <div
                key={logo.id}
                className="bento-card-sm flex items-center justify-center px-5 py-3"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={logo.logoUrl}
                  alt={logo.name}
                  className="h-6 w-auto object-contain opacity-85"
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
        <section id="services" className="studio-section scroll-mt-20 border-t border-border">
          <div className="mb-8 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <h2 className="font-display text-3xl text-fg sm:text-4xl">{heading}</h2>
            {subheading ? (
              <p className="max-w-[46ch] text-sm text-muted">
                {stripTrailingPeriod(subheading)}
              </p>
            ) : null}
          </div>

          {/* Asymmetric bento: lead discipline gets wider focus */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-12">
            {data.services.map((service, idx) => {
              const isLead = service.isLead;
              const colClass = isLead
                ? "md:col-span-2 lg:col-span-6"
                : "md:col-span-1 lg:col-span-3";
              return (
                <article
                  key={service.id}
                  className={`bento-card flex flex-col justify-between p-6 ${colClass} ${
                    isLead ? "bg-surface-2/60" : ""
                  }`}
                >
                  <div>
                    <div className="mb-6 flex items-center justify-between font-mono text-xs text-muted tabular-nums">
                      <span>{String(idx + 1).padStart(2, "0")}</span>
                      {isLead ? (
                        <span className="text-accent">Lead discipline</span>
                      ) : null}
                    </div>
                    <h3
                      className={`font-display text-fg ${
                        isLead ? "text-2xl sm:text-3xl" : "text-xl"
                      }`}
                    >
                      {service.title}
                    </h3>
                    <p className="mt-2.5 max-w-[48ch] text-sm leading-relaxed text-fg-secondary">
                      {service.shortDescription || service.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      );
    },

    work: ({ heading, subheading }) => {
      if (data.projects.length === 0) return null;
      return (
        <PortfolioSection
          heading={heading}
          subheading={stripTrailingPeriod(subheading)}
          categories={data.categories}
          projects={data.projects}
        />
      );
    },

    process: ({ heading, subheading }) => {
      if (data.processSteps.length === 0) return null;
      return (
        <section id="process" className="studio-section scroll-mt-20 border-t border-border">
          <div className="mb-8 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <h2 className="font-display text-3xl text-fg sm:text-4xl">{heading}</h2>
            {subheading ? (
              <p className="max-w-[46ch] text-sm text-muted">
                {stripTrailingPeriod(subheading)}
              </p>
            ) : null}
          </div>
          <div className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {data.processSteps.map((step) => (
              <article key={step.id} className="bg-surface p-6">
                <span className="font-mono text-xs text-accent tabular-nums">
                  {step.stepNumber}
                </span>
                <h3 className="mt-4 font-display text-lg text-fg">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-fg-secondary">
                  {step.description}
                </p>
              </article>
            ))}
          </div>
        </section>
      );
    },

    testimonials: ({ heading, subheading }) => {
      if (data.testimonials.length === 0) return null;
      return (
        <section id="testimonials" className="studio-section scroll-mt-20 border-t border-border">
          <div className="mb-8">
            <h2 className="font-display text-3xl text-fg sm:text-4xl">{heading}</h2>
            {subheading ? (
              <p className="mt-2 max-w-[56ch] text-sm text-muted">
                {stripTrailingPeriod(subheading)}
              </p>
            ) : null}
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {data.testimonials.map((t) => (
              <blockquote key={t.id} className="bento-card flex flex-col justify-between p-6">
                <p className="text-base leading-relaxed text-fg">&ldquo;{t.quote}&rdquo;</p>
                <footer className="mt-5 text-sm text-muted">
                  <span className="text-fg">{t.authorName}</span>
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
        <section id="about" className="studio-section scroll-mt-20 border-t border-border">
          <div className="mb-8 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <h2 className="font-display text-3xl text-fg sm:text-4xl">{heading}</h2>
            {subheading ? (
              <p className="max-w-[46ch] text-sm text-muted">
                {stripTrailingPeriod(subheading)}
              </p>
            ) : null}
          </div>

          <div className="grid gap-4 lg:grid-cols-12">
            {hasBio ? (
              <div className="bento-card flex flex-col justify-between p-6 lg:col-span-5">
                <div>
                  <h3 className="font-display text-xl text-fg">Background</h3>
                  <p className="mt-3 text-sm leading-relaxed text-fg-secondary">
                    {settings?.bio}
                  </p>
                </div>
                {settings?.location ? (
                  <p className="mt-6 font-mono text-xs text-muted">
                    {settings.location}
                  </p>
                ) : null}
              </div>
            ) : null}

            {hasSkills ? (
              <div className={`bento-card p-6 ${hasBio ? "lg:col-span-7" : "lg:col-span-12"}`}>
                <h3 className="font-display text-xl text-fg">Tools</h3>
                <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {Array.from(skillGroups.entries()).map(([group, list]) => (
                    <div key={group} className="space-y-2.5">
                      <p className="text-xs text-muted">{group}</p>
                      <ul className="space-y-1.5 text-sm text-fg-secondary">
                        {list.map((skill) => (
                          <li key={skill.id}>{skill.name}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {(() => {
              const eduWide = data.education.length >= 3 || !hasCerts;
              const certWide = data.certifications.length >= 3 || !hasEdu;
              const bothHalf = !eduWide && !certWide;

              return (
                <>
                  {hasEdu ? (
                    <div
                      className={`bento-card-sm p-6 ${
                        bothHalf ? "md:col-span-1 lg:col-span-6" : "lg:col-span-12"
                      }`}
                    >
                      <h3 className="font-display text-lg text-fg">Education</h3>
                      <div
                        className={
                          eduWide
                            ? "mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
                            : "mt-4 divide-y divide-border"
                        }
                      >
                        {data.education.map((edu) => (
                          <div
                            key={edu.id}
                            className={
                              eduWide
                                ? "rounded-lg border border-border bg-bg p-4"
                                : "py-3 first:pt-0 last:pb-0"
                            }
                          >
                            <p className="text-sm font-medium text-fg">{edu.degree}</p>
                            <p className="mt-0.5 text-sm text-muted">{edu.institution}</p>
                            {edu.period ? (
                              <p className="mt-1 font-mono text-xs text-muted tabular-nums">
                                {edu.period}
                              </p>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {hasCerts ? (
                    <div
                      className={`bento-card-sm p-6 ${
                        bothHalf ? "md:col-span-1 lg:col-span-6" : "lg:col-span-12"
                      }`}
                    >
                      <h3 className="font-display text-lg text-fg">Certifications</h3>
                      <div
                        className={
                          certWide
                            ? "mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
                            : "mt-4 divide-y divide-border"
                        }
                      >
                        {data.certifications.map((cert) => (
                          <div
                            key={cert.id}
                            className={
                              certWide
                                ? "rounded-lg border border-border bg-bg p-4"
                                : "py-3 first:pt-0 last:pb-0"
                            }
                          >
                            <div className="flex items-baseline justify-between gap-2">
                              <p className="text-sm font-medium text-fg">{cert.title}</p>
                              {cert.issueYear ? (
                                <span className="shrink-0 font-mono text-xs text-muted tabular-nums">
                                  {cert.issueYear}
                                </span>
                              ) : null}
                            </div>
                            <p className="mt-0.5 text-sm text-muted">{cert.issuer}</p>
                            {cert.credentialUrl ? (
                              <a
                                href={cert.credentialUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-1 inline-flex items-center gap-1 text-xs text-accent hover:underline"
                              >
                                View credential
                                <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" />
                              </a>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}
                  {hero?.cvButtonVisible && settings?.cvUrl ? (
                    <div className="flex justify-center pt-2 lg:col-span-12">
                      <a
                        href={settings.cvUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bento-btn-secondary inline-flex h-11 items-center gap-2 px-6 text-sm"
                      >
                        <Download className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                        {hero.cvButtonLabel || "Download CV"}
                      </a>
                    </div>
                  ) : null}
                </>
              );
            })()}
          </div>
        </section>
      );
    },

    faq: ({ heading, subheading }) => {
      if (data.faqs.length === 0) return null;
      return (
        <section id="faq" className="studio-section scroll-mt-20 border-t border-border">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 className="font-display text-3xl text-fg sm:text-4xl">{heading}</h2>
              {subheading ? (
                <p className="mt-2 max-w-[36ch] text-sm text-muted">
                  {stripTrailingPeriod(subheading)}
                </p>
              ) : null}
            </div>
            <div className="lg:col-span-8">
              <FaqAccordion items={data.faqs} />
            </div>
          </div>
        </section>
      );
    },

    contact: ({ heading, subheading }) => {
      const cfg = parseContactConfig(subheading);
      const quickItems = [
        { label: "Response time", value: cfg.responseTime },
        { label: "Availability", value: cfg.availability },
        { label: "Location", value: cfg.location },
      ].filter((item) => item.value.trim().length > 0);
      return (
        <section id="contact" className="studio-section scroll-mt-20 border-t border-border">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="flex flex-col justify-between gap-6 lg:col-span-5">
              <div>
                <h2 className="font-display text-3xl text-fg sm:text-4xl">
                  {stripTrailingPeriod(heading)}
                </h2>
                {cfg.introText ? (
                  <p className="mt-3 max-w-[44ch] text-sm leading-relaxed text-fg-secondary">
                    {cfg.introText}
                  </p>
                ) : null}

                {quickItems.length > 0 ? (
                  <dl className="mt-6 space-y-3 border-t border-border pt-5 text-sm">
                    {quickItems.map((item) => (
                      <div key={item.label} className="flex flex-col gap-0.5">
                        <dt className="font-mono text-[11px] text-muted">{item.label}</dt>
                        <dd className="text-fg-secondary">{item.value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
              </div>

              <div className="space-y-4 border-t border-border pt-6">
                {publicEmail ? (
                  <a
                    href={`mailto:${publicEmail}`}
                    className="block font-display text-lg text-fg transition-colors duration-150 hover:text-accent"
                  >
                    {publicEmail}
                  </a>
                ) : null}
                {(() => {
                  const rawWa = (settings?.whatsappNumber ?? "").replace(/[^\d]/g, "");
                  const waDigits = rawWa ? (rawWa.startsWith("01") ? `88${rawWa}` : rawWa) : "";
                  if (data.socialLinks.length === 0 && !waDigits) return null;
                  return (
                    <div className="grid grid-cols-2 gap-2.5 pt-1 sm:grid-cols-3">
                      {data.socialLinks.map((link) => (
                        <a
                          key={link.id}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group bento-card-sm inline-flex min-h-11 items-center justify-between gap-2 px-3.5 py-2 text-xs text-fg-secondary transition-[border-color,color,transform] duration-150 hover:-translate-y-0.5 hover:border-accent hover:text-fg"
                        >
                          <span className="truncate">{link.label}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted transition-colors duration-150 group-hover:text-accent" strokeWidth={1.5} aria-hidden="true" />
                        </a>
                      ))}
                      {waDigits ? (
                        <a
                          href={`https://wa.me/${waDigits}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group bento-card-sm inline-flex min-h-11 items-center justify-between gap-2 px-3.5 py-2 text-xs text-fg-secondary transition-[border-color,color,transform] duration-150 hover:-translate-y-0.5 hover:border-accent hover:text-fg"
                        >
                          <span className="truncate">WhatsApp</span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted transition-colors duration-150 group-hover:text-accent" strokeWidth={1.5} aria-hidden="true" />
                        </a>
                      ) : null}
                    </div>
                  );
                })()}
              </div>
            </div>

            <div className="bento-card p-6 sm:p-8 lg:col-span-7">
              {(() => {
                const contactSection = sections.find((s) => s.key === "contact");
                const cfg = parseContactConfig(contactSection?.subheading);
                return (
                  <ContactForm
                    services={data.services.map((s) => s.title)}
                    showService={cfg.showService}
                    showBudget={cfg.showBudget}
                    sendMode={cfg.sendMode}
                    buttonText={cfg.buttonText}
                    whatsappNumber={settings?.whatsappNumber ?? ""}
                  />
                );
              })()}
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
        logoUrl={settings?.logoUrl || ""}
        navItems={data.navItems}
        ctaLabel={settings?.headerCtaLabel || "Contact"}
        ctaHref={settings?.headerCtaHref || "#contact"}
        ctaVisible={settings?.headerCtaVisible ?? true}
      />

      <main id="main-content" className="studio-container flex-1">
        {/* Hero — frameless studio visual */}
        {hero ? (() => {
          const frame = parseHeroFrame(hero.showreelDuration);
          const imgSrc = hero.avatarUrl || "/demo-hero.jpg";
          const isFull = hero.showreelVisible && frame.aspect === "full";
          const isPortrait = frame.aspect === "portrait";
          const isShort = frame.aspect === "short";
          const heightPx = isShort ? Math.min(frame.height, 280) : frame.height;

          return (
            <section
              className={`studio-enter relative ${
                isFull
                  ? "my-6 overflow-hidden rounded-2xl px-6 py-14 sm:px-10 sm:py-20 lg:py-28"
                  : "py-12 sm:py-16 lg:py-24"
              }`}
              style={isFull ? { minHeight: `clamp(380px, 55vw, ${Math.max(frame.height, 480)}px)` } : undefined}
            >
              {isFull ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imgSrc}
                    alt={siteName}
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                    style={{
                      objectPosition: `${frame.x}% ${frame.y}%`,
                      transform: `scale(${frame.scale})`,
                      transformOrigin: `${frame.x}% ${frame.y}%`,
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(to right, var(--bg) 20%, color-mix(in srgb, var(--bg) 72%, transparent) 55%, transparent 100%), linear-gradient(to top, var(--bg) 0%, transparent 25%)",
                    }}
                  />
                </>
              ) : null}

              <div className="relative z-10 grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
                <div className={hero.showreelVisible && !isFull ? "lg:col-span-6" : "lg:col-span-8"}>
                  {hero.badgeVisible && hero.badgeText ? (
                    <p className="mb-5 inline-flex items-center gap-2 text-xs text-muted">
                      <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                      <span>{stripTrailingPeriod(hero.badgeText)}</span>
                    </p>
                  ) : null}

                  <h1 className="font-display text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.06] text-fg">
                    {stripTrailingPeriod(hero.headline)}
                  </h1>

                  {hero.subheadline ? (
                    <p className="mt-5 max-w-[46ch] text-base leading-relaxed text-fg-secondary sm:text-lg">
                      {hero.subheadline}
                    </p>
                  ) : null}

                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    {hero.primaryCtaVisible && hero.primaryCtaLabel ? (
                      <Link
                        href={hero.primaryCtaHref}
                        className="bento-btn-primary inline-flex h-11 items-center justify-center px-5 text-sm"
                      >
                        {hero.primaryCtaLabel}
                      </Link>
                    ) : null}
                    {hero.secondaryCtaVisible && hero.secondaryCtaLabel ? (
                      <Link
                        href={hero.secondaryCtaHref}
                        className="bento-btn-secondary inline-flex h-11 items-center justify-center px-5 text-sm"
                      >
                        {hero.secondaryCtaLabel}
                      </Link>
                    ) : null}
                  </div>
                </div>

                {hero.showreelVisible && !isFull ? (
                  <div className="lg:col-span-6">
                    <div
                      className={`relative overflow-hidden ${
                        isPortrait ? "mx-auto max-w-[400px] lg:ml-auto lg:mr-0" : "w-full"
                      }`}
                      style={{ height: `clamp(240px, 52vw, ${heightPx}px)` }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imgSrc}
                        alt={siteName}
                        className="h-full w-full object-cover"
                        style={{
                          objectPosition: `${frame.x}% ${frame.y}%`,
                          transform: `scale(${frame.scale})`,
                          transformOrigin: `${frame.x}% ${frame.y}%`,
                        }}
                      />
                      {frame.softFade ? (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0"
                          style={{
                            background:
                              "linear-gradient(to top, var(--bg) 0%, transparent 32%), radial-gradient(circle at 50% 42%, transparent 55%, var(--bg) 100%)",
                          }}
                        />
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>
            </section>
          );
        })() : null}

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
    </>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-bg p-6 text-sm text-muted">
          Loading portfolio
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
