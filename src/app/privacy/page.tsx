import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { getPublicShellData } from "@/lib/public-data";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

async function PrivacyContent() {
  await connection();
  const shell = await getPublicShellData();
  const siteName = shell.settings?.siteName ?? "Jakaria Tanim";
  const publicEmail = shell.settings?.publicEmail ?? "hello@example.com";

  return (
    <>
      <SiteHeader
        logoText={shell.settings?.logoText || siteName}
        navItems={shell.navItems}
        ctaLabel={shell.settings?.headerCtaLabel || "Hire Me"}
        ctaHref={shell.settings?.headerCtaHref || "#contact"}
        ctaVisible={shell.settings?.headerCtaVisible ?? true}
      />

      <main id="main-content" className="mx-auto w-full max-w-[760px] flex-1 px-4 py-12 sm:px-6 sm:py-16">
        <div className="bento-card p-6 sm:p-10 space-y-6">
          <h1 className="font-display text-3xl font-bold text-fg sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="text-sm text-muted">
            This portfolio collects only the information you voluntarily submit through the contact form (such as your name, email address, and project message) solely to respond to your inquiry.
          </p>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-bold text-fg">
              Embedded Videos &amp; Third-Party Services
            </h2>
            <p className="text-sm text-muted">
              Videos use privacy-enhanced YouTube embeds (<code>youtube-nocookie.com</code>) that only load after you click play. Theme preference is stored locally in your browser via <code>localStorage</code>.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-bold text-fg">
              Contact &amp; Data Removal
            </h2>
            <p className="text-sm text-muted">
              If you would like to request deletion of a message you sent, contact{" "}
              <a className="font-semibold text-accent hover:underline" href={`mailto:${publicEmail}`}>
                {publicEmail}
              </a>
              .
            </p>
          </section>

          <div className="pt-2">
            <Link href="/" className="bento-btn-secondary inline-flex px-4 py-2 text-sm">
              ← Back to home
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
          Loading...
        </div>
      }
    >
      <PrivacyContent />
    </Suspense>
  );
}
