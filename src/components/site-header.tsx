"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";

export interface NavItemData {
  id: number;
  label: string;
  href: string;
}

interface SiteHeaderProps {
  logoText: string;
  logoUrl?: string;
  navItems: NavItemData[];
  ctaLabel: string;
  ctaHref: string;
  ctaVisible: boolean;
}

export function SiteHeader({
  logoText,
  logoUrl,
  navItems,
  ctaLabel,
  ctaHref,
  ctaVisible,
}: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-border bg-bg/92 backdrop-blur-md">
      <div className="studio-container flex h-full items-center justify-between gap-4">
        <Link
          href="/"
          aria-label={logoText}
          className="inline-flex items-center gap-2.5 font-display text-base font-medium tracking-[-0.02em] text-fg whitespace-nowrap transition-opacity duration-150 hover:opacity-85"
        >
          {logoUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={logoUrl}
              alt={logoText}
              className="h-8 w-auto max-w-[140px] rounded-md object-contain"
            />
          ) : (
            <span>{logoText}</span>
          )}
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.id}
              href={item.href.startsWith("#") ? `/${item.href}` : item.href}
              className="text-sm text-muted transition-colors duration-150 hover:text-fg"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {ctaVisible && ctaLabel ? (
            <Link
              href={ctaHref.startsWith("#") ? `/${ctaHref}` : ctaHref}
              className="bento-btn-secondary hidden h-9 items-center px-4 text-sm md:inline-flex"
            >
              {ctaLabel}
            </Link>
          ) : null}
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-surface text-fg md:hidden cursor-pointer"
          >
            {menuOpen ? (
              <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen ? (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="border-b border-border bg-surface px-4 py-4 md:hidden"
        >
          <div className="mx-auto flex max-w-[1200px] flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.id}
                href={item.href.startsWith("#") ? `/${item.href}` : item.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-11 items-center rounded-lg px-3 text-sm text-fg transition-colors duration-150 hover:bg-surface-2"
              >
                {item.label}
              </Link>
            ))}
            {ctaVisible && ctaLabel ? (
              <Link
                href={ctaHref.startsWith("#") ? `/${ctaHref}` : ctaHref}
                onClick={() => setMenuOpen(false)}
                className="bento-btn-primary mt-2 flex min-h-11 items-center justify-center px-4 text-sm"
              >
                {ctaLabel}
              </Link>
            ) : null}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
