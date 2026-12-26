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
    <footer className="mt-auto border-t border-border bg-bg">
      <div className="studio-container flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <p className="font-display text-sm font-medium text-fg">{siteName}</p>
          <p className="text-xs text-muted">
            {footerText || `${siteName} portfolio`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted">
          {publicEmail ? (
            <a
              href={`mailto:${publicEmail}`}
              className="inline-flex min-h-11 items-center transition-colors duration-150 hover:text-fg md:min-h-0"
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
              className="inline-flex min-h-11 items-center gap-1 transition-colors duration-150 hover:text-fg md:min-h-0"
            >
              {link.label}
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            </a>
          ))}
          <Link
            href="/privacy"
            className="inline-flex min-h-11 items-center transition-colors duration-150 hover:text-fg md:min-h-0"
          >
            Privacy
          </Link>
        </div>
      </div>
    </footer>
  );
}
