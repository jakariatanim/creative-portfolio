import { revalidatePath, revalidateTag } from "next/cache";

export function revalidatePublicSite(slug?: string) {
  try {
    revalidateTag("site-settings", "max");
    revalidateTag("portfolio-data", "max");
    revalidatePath("/");
    revalidatePath("/privacy");
    revalidatePath("/work/[slug]", "page");
    if (slug) revalidatePath(`/work/${slug}`);
  } catch {
    // Ignore when executed outside a Next.js request context (e.g., unit tests).
  }
}
