import type { Metadata } from "next";
import { cacheTag } from "next/cache";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { hero, services, siteSettings } from "@/db/schema";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export async function generateMetadata(): Promise<Metadata> {
  "use cache";
  cacheTag("site-settings");
  const baseUrl = new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  );
  let title = "Creative Portfolio — Video Editing, Graphic Design & Meta Marketing";
  let description =
    "Freelance portfolio showcasing Video Editing, Graphic Design, and Meta Marketing case studies.";
  let ogImageUrl = "";

  try {
    const [[settings], [heroRow], serviceRows] = await Promise.all([
      db
        .select({
          siteName: siteSettings.siteName,
          headline: siteSettings.headline,
          bio: siteSettings.bio,
          ogImageUrl: siteSettings.ogImageUrl,
        })
        .from(siteSettings)
        .where(eq(siteSettings.id, 1)),
      db
        .select({ subheadline: hero.subheadline })
        .from(hero)
        .where(eq(hero.id, 1)),
      db
        .select({ title: services.title })
        .from(services)
        .where(eq(services.isVisible, true))
        .orderBy(asc(services.sortOrder)),
    ]);

    if (settings) {
      const serviceList = serviceRows.map((s) => s.title.trim()).filter(Boolean);
      const roleSummary =
        serviceList.length > 0 ? serviceList.join(", ") : settings.headline.trim();
      title = roleSummary ? `${settings.siteName} — ${roleSummary}` : settings.siteName;

      const rawDesc = settings.bio.trim() || heroRow?.subheadline?.trim() || "";
      if (rawDesc) {
        description = rawDesc.slice(0, 160);
      }
      ogImageUrl = settings.ogImageUrl.trim();
    }
  } catch {
    // Fallback cleanly if DB is unavailable at static build time
  }

  return {
    metadataBase: baseUrl,
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      ...(ogImageUrl ? { images: [{ url: ogImageUrl }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(ogImageUrl ? { images: [ogImageUrl] } : {}),
    },
  };
}

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('portfolio-theme');
    var theme = saved === 'light' || saved === 'dark' ? saved : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-bg text-fg">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 bento-btn-primary px-4 py-2 text-sm"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
