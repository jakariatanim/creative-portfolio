import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import { SocialBrandIcon } from "./social-brand-icon";

interface SocialLinkItem {
  id: number;
  platform: string;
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
              className="group inline-flex min-h-11 items-center gap-1.5 transition-colors duration-150 hover:text-fg md:min-h-0"
            >
              <Mail
                className="h-3.5 w-3.5 text-muted opacity-70 transition-[color,opacity] duration-150 group-hover:text-accent group-hover:opacity-100"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              {publicEmail}
            </a>
          ) : null}
          {socialLinks.map((link) => (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex min-h-11 items-center gap-1.5 transition-colors duration-150 hover:text-fg md:min-h-0"
            >
              <SocialBrandIcon platform={link.platform} label={link.label} />
              <span>{link.label}</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-opacity duration-150 group-hover:opacity-100" strokeWidth={1.5} aria-hidden="true" />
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
