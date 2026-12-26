import Link from "next/link";
import { Mail } from "lucide-react";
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

        <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
          <div className="flex items-center gap-2">
            {publicEmail ? (
              <a
                href={`mailto:${publicEmail}`}
                aria-label={`Email ${publicEmail}`}
                title={publicEmail}
                className="group inline-flex h-10 w-10 items-center justify-center rounded-lg border border-transparent transition-[background-color,border-color] duration-150 hover:border-border-strong hover:bg-surface"
              >
                <Mail
                  className="h-4 w-4 text-muted opacity-75 transition-[color,opacity] duration-150 group-hover:text-accent group-hover:opacity-100"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </a>
            ) : null}

            {socialLinks.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={link.label}
                title={link.label}
                className="group inline-flex h-10 w-10 items-center justify-center rounded-lg border border-transparent transition-[background-color,border-color] duration-150 hover:border-border-strong hover:bg-surface"
              >
                <SocialBrandIcon platform={link.platform} label={link.label} />
              </a>
            ))}
          </div>

          <Link
            href="/privacy"
            className="inline-flex h-10 items-center rounded-lg px-2.5 transition-colors duration-150 hover:bg-surface hover:text-fg"
          >
            Privacy
          </Link>
        </div>
      </div>
    </footer>
  );
}
