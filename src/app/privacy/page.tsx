import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { sections } from "@/db/schema";
import { getPublicShellData } from "@/lib/public-data";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const DEFAULT_PRIVACY_TEXT = [
  "This portfolio collects only the details you submit through the contact form (name, email address, and project message) solely to reply to your inquiry.",
  "Videos use privacy-enhanced YouTube embeds (youtube-nocookie.com) that load only after you click play. Your theme choice is stored locally in your browser.",
  "To remove a message you submitted, contact the email address listed on the home page or footer.",
].join("\n\n");

async function PrivacyContent() {
  await connection();
  const [shell, privacyRows] = await Promise.all([
    getPublicShellData(),
    db.select().from(sections).where(eq(sections.key, "privacy")),
  ]);

  const siteName = shell.settings?.siteName ?? "Portfolio";
  const publicEmail = shell.settings?.publicEmail ?? "hello@example.com";
  const privacyRow = privacyRows[0];
  const heading = privacyRow?.heading?.trim() || "Privacy policy";
  const rawBody = privacyRow?.subheading?.trim() || DEFAULT_PRIVACY_TEXT;
  const paragraphs = rawBody
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <>
      <SiteHeader
        logoText={shell.settings?.logoText || siteName}
        logoUrl={shell.settings?.logoUrl || ""}
        navItems={shell.navItems}
        ctaLabel={shell.settings?.headerCtaLabel || "Contact"}
        ctaHref={shell.settings?.headerCtaHref || "#contact"}
        ctaVisible={shell.settings?.headerCtaVisible ?? true}
      />

      <main id="main-content" className="studio-container max-w-[760px] flex-1 py-12 sm:py-16">
        <div className="bento-card space-y-5 p-6 sm:p-10">
          <h1 className="font-display text-3xl text-fg sm:text-4xl">
            {heading}
          </h1>

          <div className="space-y-4 border-t border-border pt-5">
            {paragraphs.map((p, idx) => (
              <p key={idx} className="whitespace-pre-line text-sm leading-relaxed text-fg-secondary">
                {p}
              </p>
            ))}
          </div>

          {publicEmail ? (
            <p className="border-t border-border pt-4 text-sm text-muted">
              Contact:{" "}
              <a className="text-accent hover:underline" href={`mailto:${publicEmail}`}>
                {publicEmail}
              </a>
            </p>
          ) : null}

          <div className="pt-2">
            <Link href="/" className="bento-btn-secondary inline-flex h-11 items-center px-4 text-sm">
              Back to home
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter
        siteName={siteName}
        footerText={shell.settings?.footerText ?? ""}
        publicEmail={publicEmail}
        socialLinks={shell.socialLinks}
      />
    </>
  );
}

export default function PrivacyPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-bg p-6 text-sm text-muted">
          Loading
        </div>
      }
    >
      <PrivacyContent />
    </Suspense>
  );
}
