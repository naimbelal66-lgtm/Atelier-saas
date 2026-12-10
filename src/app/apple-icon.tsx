import { ImageResponse } from "next/og";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
          borderRadius: "110px",
          border: "14px solid #38bdf8",
        }}
      >
        <div
          style={{
            fontSize: 230,
            fontWeight: 900,
            color: "#ffffff",
            lineHeight: 1,
            letterSpacing: "-8px",
          }}
        >
          AP
        </div>
        <div
          style={{
            marginTop: 14,
            fontSize: 44,
            fontWeight: 700,
            color: "#38bdf8",
            letterSpacing: "4px",
          }}
        >
          ATELIER
        </div>
      </div>
    ),
    { ...size }
  );
}