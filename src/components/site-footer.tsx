import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface SocialLinkItem {
  id: number;
  label: string;
  url: string;
}

interface SiteFooterProps {
  siteName: string;
  footerText: string;
  publicEmail: string;
  socialLinks: SocialLinkItem[];
}

export function SiteFooter({
  siteName,
  footerText,
  publicEmail,
  socialLinks,
}: SiteFooterProps) {
  return (
    <footer className="mt-auto border-t-2 border-border bg-surface">
      <div className="mx-auto flex max-w-[1120px] flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1.5">
          <p className="font-display text-base font-bold text-fg">{siteName}</p>
          <p className="text-xs text-muted">
            {footerText || `© ${siteName}. All rights reserved.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-sm text-muted">
          {publicEmail ? (
            <a
              href={`mailto:${publicEmail}`}
              className="transition-colors hover:text-fg"
            >
              {publicEmail}
            </a>
          ) : null}
          {socialLinks.map((link) => (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-fg"
            >
              {link.label}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ))}
          <Link href="/privacy" className="transition-colors hover:text-fg">
            Privacy
          </Link>
        </div>
      </div>
    </footer>
  );
}
