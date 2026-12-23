"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Film, ImageIcon, Megaphone, Search } from "lucide-react";

export interface PortfolioCategory {
  id: number;
  slug: string;
  name: string;
}

export interface PortfolioProject {
  id: number;
  slug: string;
  title: string;
  summary: string;
  categorySlug: string;
  categoryName: string;
  serviceTitle: string;
  format: string;
  duration: string;
  toolsUsed: string;
  isPractice: boolean;
  practiceLabel: string;
  isFeatured: boolean;
  coverUrl: string;
  coverAlt: string;
}

interface PortfolioSectionProps {
  heading: string;
  subheading: string;
  categories: PortfolioCategory[];
  projects: PortfolioProject[];
}

function formatIcon(categorySlug: string) {
  if (categorySlug === "video-editing") return Film;
  if (categorySlug === "meta-marketing") return Megaphone;
  return ImageIcon;
}

export function PortfolioSection({
  heading,
  subheading,
  categories,
  projects,
}: PortfolioSectionProps) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((project) => {
      const catOk =
        activeCategory === "all" || project.categorySlug === activeCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        project.title.toLowerCase().includes(q) ||
        project.summary.toLowerCase().includes(q) ||
        project.categoryName.toLowerCase().includes(q) ||
        project.toolsUsed.toLowerCase().includes(q)
      );
    });
  }, [projects, activeCategory, query]);

  return (
    <section id="work" className="scroll-mt-24 py-12 sm:py-16">
      <div className="mb-7 flex flex-col gap-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-3xl font-bold text-fg sm:text-4xl">
              {heading}
            </h2>
            {subheading ? (
              <p className="mt-2 max-w-[60ch] text-sm text-muted">{subheading}</p>
            ) : null}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects or tools..."
              aria-label="Search portfolio projects"
              className="w-full rounded-[10px] border-2 border-border bg-surface py-2.5 pl-9 pr-3 text-sm text-fg placeholder:text-muted"
            />
          </div>
        </div>

        <div
          role="group"
          aria-label="Filter projects by service"
          className="flex flex-wrap gap-2"
        >
          <button
            type="button"
            onClick={() => setActiveCategory("all")}
            aria-pressed={activeCategory === "all"}
            className={`rounded-full border-2 px-4 py-1.5 text-sm font-semibold transition-colors cursor-pointer ${
              activeCategory === "all"
                ? "border-accent bg-accent text-accent-fg"
                : "border-border bg-surface text-fg hover:bg-surface-2"
            }`}
          >
            All ({projects.length})
          </button>
          {categories.map((cat) => {
            const count = projects.filter((p) => p.categorySlug === cat.slug).length;
            if (count === 0) return null;
            const active = activeCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.slug)}
                aria-pressed={active}
                className={`rounded-full border-2 px-4 py-1.5 text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? "border-accent bg-accent text-accent-fg"
                    : "border-border bg-surface text-fg hover:bg-surface-2"
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bento-card p-10 text-center">
          <p className="font-display text-lg font-bold text-fg">No matching projects</p>
          <p className="mt-1 text-sm text-muted">
            Try clearing your search or selecting another category.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory("all");
              setQuery("");
            }}
            className="bento-btn-secondary mt-4 px-4 py-2 text-sm cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => {
            const Icon = formatIcon(project.categorySlug);
            return (
              <Link
                key={project.id}
                href={`/work/${project.slug}`}
                className="bento-card group flex flex-col overflow-hidden transition-transform hover:-translate-y-1"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b-2 border-border bg-surface-2">
                  {project.coverUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={project.coverUrl}
                      alt={project.coverAlt || project.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-accent-soft to-surface-2 p-4 text-center">
                      <Icon className="h-8 w-8 text-accent" aria-hidden="true" />
                      <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                        {project.format === "9:16"
                          ? "9:16 Vertical"
                          : project.format === "16:9"
                            ? "16:9 Widescreen"
                            : project.format === "campaign"
                              ? "Campaign Plan"
                              : "Visual Gallery"}
                      </span>
                    </div>
                  )}

                  <div className="absolute left-3 right-3 top-3 flex flex-wrap items-center justify-between gap-1.5">
                    <span className="rounded-full border border-border bg-surface/95 px-2.5 py-0.5 text-[11px] font-semibold text-fg">
                      {project.categoryName}
                    </span>
                    {project.isPractice ? (
                      <span className="rounded-full bg-badge-bg px-2.5 py-0.5 text-[11px] font-bold text-badge-fg">
                        {project.practiceLabel || "Practice / Concept"}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-lg font-bold leading-snug text-fg group-hover:text-accent">
                      {project.title}
                    </h3>
                    <ArrowUpRight
                      className="mt-0.5 h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-muted">
                    {project.summary}
                  </p>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4 text-xs text-muted">
                    <span className="truncate">{project.toolsUsed}</span>
                    {project.duration ? (
                      <span className="font-semibold text-accent">{project.duration}</span>
                    ) : null}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
