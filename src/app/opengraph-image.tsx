import { ImageResponse } from "next/og";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";

export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function OpenGraphImage() {
  let siteName = "Creative Portfolio";
  let headline = "Video Editing, Graphic Design & Meta Marketing";

  try {
    const [settings] = await db
      .select({
        siteName: siteSettings.siteName,
        headline: siteSettings.headline,
      })
      .from(siteSettings)
      .where(eq(siteSettings.id, 1));
    if (settings?.siteName) siteName = settings.siteName;
    if (settings?.headline) headline = settings.headline;
  } catch {
    // Fallback cleanly if DB is unavailable at static build time
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#141b24",
          color: "#f4f7fa",
          padding: "72px",
          border: "1px solid rgba(244,247,250,0.12)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            color: "#8a99ad",
            fontSize: "22px",
            alignSelf: "flex-start",
          }}
        >
          Selected portfolio
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: "76px", fontWeight: 500, lineHeight: 1.05, letterSpacing: "-0.03em" }}>
            {siteName}
          </div>
          <div style={{ fontSize: "32px", color: "#2dd4bf", fontWeight: 400 }}>
            {headline}
          </div>
        </div>

        <div style={{ fontSize: "20px", color: "#8a99ad" }}>
          Video Editing · Graphic Design · Meta Marketing
        </div>
      </div>
    ),
    { ...size },
  );
}
