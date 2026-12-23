import { Suspense } from "react";
import { connection } from "next/server";
import { count, eq } from "drizzle-orm";
import { db } from "@/db";
import { projects, services, siteSettings } from "@/db/schema";

async function DatabaseStatus() {
  await connection();

  const [settings] = await db
    .select({ siteName: siteSettings.siteName, headline: siteSettings.headline })
    .from(siteSettings)
    .where(eq(siteSettings.id, 1));

  const [{ value: serviceCount }] = await db
    .select({ value: count() })
    .from(services)
    .where(eq(services.isVisible, true));

  const [{ value: projectCount }] = await db
    .select({ value: count() })
    .from(projects)
    .where(eq(projects.status, "published"));

  return (
    <div className="w-full max-w-xl rounded-2xl border-2 border-[#334155] bg-[#1c2633] p-8 shadow-[4px_4px_0_rgba(51,65,85,0.85)]">
      <span className="inline-flex items-center gap-2 rounded-full bg-[#fde047] px-3 py-1 text-xs font-bold text-[#111111]">
        Phase 1 • Database Connected
      </span>
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#f4f7fa]">
        {settings?.siteName ?? "Portfolio"}
      </h1>
      <p className="mt-2 text-sm text-[#a9b6c7]">
        {settings?.headline ?? "Connected to libSQL database."}
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-xl border border-[#334155] bg-[#141b24] p-4">
          <div className="text-xs uppercase tracking-wider text-[#a9b6c7]">Visible Services</div>
          <div className="mt-1 text-2xl font-bold text-[#2dd4bf]">{serviceCount}</div>
        </div>
        <div className="rounded-xl border border-[#334155] bg-[#141b24] p-4">
          <div className="text-xs uppercase tracking-wider text-[#a9b6c7]">Published Projects</div>
          <div className="mt-1 text-2xl font-bold text-[#2dd4bf]">{projectCount}</div>
        </div>
      </div>

      <p className="mt-5 text-xs text-[#a9b6c7]">
        Live check reading directly from Drizzle + libSQL. Full public UI ships in Phase 2.
      </p>
    </div>
  );
}

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#141b24] p-6 text-[#f4f7fa]">
      <Suspense
        fallback={
          <div className="w-full max-w-xl rounded-2xl border-2 border-[#334155] bg-[#1c2633] p-8 text-sm text-[#a9b6c7]">
            Connecting to database...
          </div>
        }
      >
        <DatabaseStatus />
      </Suspense>
    </main>
  );
}
