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
  navItems: NavItemData[];
  ctaLabel: string;
  ctaHref: string;
  ctaVisible: boolean;
}

export function SiteHeader({
  logoText,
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
    <header className="sticky top-0 z-40 border-b-2 border-border bg-bg/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <Link
          href="/"
          className="font-display text-lg font-bold tracking-tight text-fg whitespace-nowrap"
        >
          {logoText}
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.id}
              href={item.href.startsWith("#") ? `/${item.href}` : item.href}
              className="text-sm font-medium text-muted transition-colors hover:text-fg"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          {ctaVisible && ctaLabel ? (
            <Link
              href={ctaHref.startsWith("#") ? `/${ctaHref}` : ctaHref}
              className="bento-btn-primary hidden px-4 py-2 text-sm sm:inline-flex"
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
            className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border-2 border-border bg-surface text-fg md:hidden cursor-pointer"
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen ? (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="border-t-2 border-border bg-surface px-4 py-4 md:hidden"
        >
          <div className="mx-auto flex max-w-[1120px] flex-col gap-2">
            {navItems.map((item) => (
              <Link
                key={item.id}
                href={item.href.startsWith("#") ? `/${item.href}` : item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-fg hover:bg-surface-2"
              >
                {item.label}
              </Link>
            ))}
            {ctaVisible && ctaLabel ? (
              <Link
                href={ctaHref.startsWith("#") ? `/${ctaHref}` : ctaHref}
                onClick={() => setMenuOpen(false)}
                className="bento-btn-primary mt-2 px-4 py-2.5 text-center text-sm"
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
