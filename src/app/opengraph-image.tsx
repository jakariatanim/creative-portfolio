import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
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
          padding: "64px",
          border: "8px solid #334155",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            backgroundColor: "#fde047",
            color: "#111111",
            padding: "10px 22px",
            borderRadius: "999px",
            fontSize: "24px",
            fontWeight: 700,
            alignSelf: "flex-start",
          }}
        >
          Freelance Creative Portfolio
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: "72px", fontWeight: 800, lineHeight: 1.05 }}>
            Jakaria Tanim
          </div>
          <div style={{ fontSize: "34px", color: "#2dd4bf", fontWeight: 600 }}>
            Video Editor, Graphic Designer &amp; Meta Marketer
          </div>
        </div>

        <div style={{ fontSize: "24px", color: "#a9b6c7" }}>
          Video Editing (Lead) · Graphic Design · Meta Marketing
        </div>
      </div>
    ),
    { ...size },
  );
}
