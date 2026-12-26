import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { getPublicShellData } from "@/lib/public-data";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

async function PrivacyContent() {
  await connection();
  const shell = await getPublicShellData();
  const siteName = shell.settings?.siteName ?? "Portfolio";
  const publicEmail = shell.settings?.publicEmail ?? "hello@example.com";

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
        <div className="bento-card space-y-6 p-6 sm:p-10">
          <h1 className="font-display text-3xl text-fg sm:text-4xl">
            Privacy policy
          </h1>
          <p className="text-sm leading-relaxed text-fg-secondary">
            This portfolio collects only the details you submit through the contact form (name, email address, and project message) solely to reply to your inquiry.
          </p>

          <section className="space-y-2 border-t border-border pt-6">
            <h2 className="font-display text-lg text-fg">
              Embedded video and preferences
            </h2>
            <p className="text-sm leading-relaxed text-fg-secondary">
              Videos use privacy-enhanced YouTube embeds (youtube-nocookie.com) that load only after you click play. Your theme choice is stored locally in your browser.
            </p>
          </section>

          <section className="space-y-2 border-t border-border pt-6">
            <h2 className="font-display text-lg text-fg">
              Data removal requests
            </h2>
            <p className="text-sm leading-relaxed text-fg-secondary">
              To remove a message you submitted, email{" "}
              <a className="text-accent hover:underline" href={`mailto:${publicEmail}`}>
                {publicEmail}
              </a>
              .
            </p>
          </section>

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
