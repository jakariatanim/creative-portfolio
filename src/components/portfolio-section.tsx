"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, LayoutGrid, List, Search } from "lucide-react";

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

function DisciplinePreview({ project }: { project: PortfolioProject }) {
  if (project.coverUrl) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={project.coverUrl}
        alt={project.coverAlt || project.title}
        className="h-full w-full object-cover transition-opacity duration-200 group-hover:opacity-90"
        loading="lazy"
      />
    );
  }

  if (project.categorySlug === "video-editing") {
    return (
      <div className="flex h-full w-full flex-col justify-between bg-bg p-4" aria-hidden="true">
        <div className="flex items-center justify-between font-mono text-[11px] text-muted tabular-nums">
          <span>{project.format}</span>
          <span>{project.duration || "00:45"}</span>
        </div>
        <div className="space-y-2">
          <div className="relative h-1 w-full rounded-sm bg-surface-2">
            <div className="h-full w-1/3 bg-accent/80" />
            <span className="absolute -top-1 bottom-0 left-1/3 h-3 w-px bg-fg" />
          </div>
          <div className="grid grid-cols-10 gap-1">
            <div className="col-span-3 h-4 rounded-[4px] border border-border bg-surface-2" />
            <div className="col-span-4 h-4 rounded-[4px] border border-accent/30 bg-accent-soft" />
            <div className="col-span-3 h-4 rounded-[4px] border border-border bg-surface-2" />
          </div>
        </div>
      </div>
    );
  }

  if (project.categorySlug === "meta-marketing") {
    return (
      <div className="flex h-full w-full flex-col justify-between bg-bg p-4" aria-hidden="true">
        <div className="flex items-center justify-between font-mono text-[11px] text-muted tabular-nums">
          <span>Funnel</span>
          <span>3 stages</span>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-10 font-mono text-[10px] text-muted">Top</span>
            <div className="h-2.5 flex-1 rounded-[3px] bg-surface-2 border border-border" />
          </div>
          <div className="flex items-center gap-2">
            <span className="w-10 font-mono text-[10px] text-muted">Mid</span>
            <div className="h-2.5 w-[68%] rounded-[3px] bg-surface-2 border border-border" />
          </div>
          <div className="flex items-center gap-2">
            <span className="w-10 font-mono text-[10px] text-muted">Conv</span>
            <div className="h-2.5 w-[38%] rounded-[3px] bg-accent/75" />
          </div>
        </div>
      </div>
    );
  }

  // Graphic Design — clean Swiss layout grid
  return (
    <div className="flex h-full w-full flex-col justify-between bg-bg p-4" aria-hidden="true">
      <div className="flex items-center justify-between font-mono text-[11px] text-muted tabular-nums">
        <span>Layout</span>
        <span>Grid</span>
      </div>
      <div className="grid grid-cols-6 gap-1.5">
        <div className="col-span-4 h-10 rounded-[4px] border border-border bg-surface-2" />
        <div className="col-span-2 h-10 rounded-[4px] border border-accent/30 bg-accent-soft" />
        <div className="col-span-2 h-3 rounded-[3px] bg-surface-2" />
        <div className="col-span-4 h-3 rounded-[3px] border border-border bg-surface" />
      </div>
    </div>
  );
}

export function PortfolioSection({
  heading,
  subheading,
  categories,
  projects,
}: PortfolioSectionProps) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "index">("grid");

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
    <section id="work" className="studio-section scroll-mt-20 border-t border-border">
      <div className="mb-8 flex flex-col gap-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-3xl text-fg sm:text-4xl">
              {heading}
            </h2>
            {subheading ? (
              <p className="mt-2 max-w-[56ch] text-sm text-muted">{subheading}</p>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-56 sm:flex-none">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search"
                aria-label="Search projects"
                className="h-11 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm text-fg placeholder:text-muted transition-colors duration-150 focus:border-border-strong md:h-9"
              />
            </div>

            <div
              role="group"
              aria-label="Layout view"
              className="hidden items-center rounded-lg border border-border bg-surface p-0.5 sm:inline-flex"
            >
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-pressed={viewMode === "grid"}
                aria-label="Grid view"
                className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors duration-150 cursor-pointer ${
                  viewMode === "grid" ? "bg-surface-2 text-fg" : "text-muted hover:text-fg"
                }`}
              >
                <LayoutGrid className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("index")}
                aria-pressed={viewMode === "index"}
                aria-label="Index list view"
                className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors duration-150 cursor-pointer ${
                  viewMode === "index" ? "bg-surface-2 text-fg" : "text-muted hover:text-fg"
                }`}
              >
                <List className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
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
            className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-3.5 text-sm transition-colors duration-150 cursor-pointer md:min-h-9 ${
              activeCategory === "all"
                ? "border-accent/50 bg-accent-soft text-accent"
                : "border-border bg-surface text-fg-secondary hover:bg-surface-2 hover:text-fg"
            }`}
          >
            <span>All</span>
            <span className="font-mono text-xs opacity-75 tabular-nums">{projects.length}</span>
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
                className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-3.5 text-sm transition-colors duration-150 cursor-pointer md:min-h-9 ${
                  active
                    ? "border-accent/50 bg-accent-soft text-accent"
                    : "border-border bg-surface text-fg-secondary hover:bg-surface-2 hover:text-fg"
                }`}
              >
                <span>{cat.name}</span>
                <span className="font-mono text-xs opacity-75 tabular-nums">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bento-card p-10 text-center">
          <p className="font-display text-lg text-fg">No matching projects</p>
          <p className="mt-1 text-sm text-muted">
            Clear your search or choose another service filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory("all");
              setQuery("");
            }}
            className="bento-btn-secondary mt-4 min-h-10 px-4 text-sm cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : viewMode === "index" ? (
        <div className="divide-y divide-border border-y border-border">
          {filtered.map((project, idx) => (
            <Link
              key={project.id}
              href={`/work/${project.slug}`}
              className="group flex flex-col gap-2 py-5 transition-colors duration-150 hover:bg-surface/60 sm:flex-row sm:items-center sm:justify-between sm:px-3"
            >
              <div className="flex min-w-0 items-baseline gap-4">
                <span className="w-6 shrink-0 font-mono text-xs text-muted tabular-nums">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <h3 className="truncate font-display text-lg text-fg transition-colors duration-150 group-hover:text-accent">
                    {project.title}
                  </h3>
                  <p className="mt-0.5 truncate text-sm text-muted">{project.summary}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-4 pl-10 font-mono text-xs text-muted sm:pl-0 tabular-nums">
                <span>{project.categoryName}</span>
                {project.isPractice ? <span>Concept</span> : null}
                <ArrowUpRight className="h-4 w-4 text-muted transition-colors duration-150 group-hover:text-accent" strokeWidth={1.5} aria-hidden="true" />
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <Link
              key={project.id}
              href={`/work/${project.slug}`}
              className="bento-card group flex flex-col overflow-hidden transition-colors duration-150 hover:border-border-strong"
            >
              <div className="aspect-[16/10] w-full overflow-hidden border-b border-border">
                <DisciplinePreview project={project} />
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="mb-2 flex items-center justify-between gap-2 font-mono text-xs text-muted tabular-nums">
                  <span>{project.categoryName}</span>
                  <span>{project.isPractice ? "Concept" : project.duration || project.format}</span>
                </div>

                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-lg leading-snug text-fg transition-colors duration-150 group-hover:text-accent">
                    {project.title}
                  </h3>
                  <ArrowUpRight
                    className="mt-1 h-4 w-4 shrink-0 text-muted transition-colors duration-150 group-hover:text-accent"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </div>

                <p className="mt-2 line-clamp-2 text-sm text-fg-secondary">
                  {project.summary}
                </p>

                <div className="mt-auto pt-4 text-xs text-muted">
                  <span className="truncate block">{project.toolsUsed}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
