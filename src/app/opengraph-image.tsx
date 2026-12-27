import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Dezan.dev — Software & AI Engineering Portfolio";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "center",
          backgroundColor: "#FAF9F7",
          padding: "80px",
          position: "relative",
        }}
      >
        {/* Border */}
        <div
          style={{
            position: "absolute",
            top: "40px",
            left: "40px",
            right: "40px",
            bottom: "40px",
            border: "2px solid #E5E3E1",
            borderRadius: "24px",
            display: "flex",
          }}
        />

        {/* Accent line */}
        <div
          style={{
            position: "absolute",
            left: "80px",
            top: "120px",
            width: "4px",
            height: "120px",
            backgroundColor: "#29292D",
            display: "flex",
          }}
        />

        {/* Subtle accent */}
        <div
          style={{
            position: "absolute",
            right: "80px",
            bottom: "120px",
            width: "120px",
            height: "4px",
            backgroundColor: "#C9C1D8",
            display: "flex",
          }}
        />

        {/* Content */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "24px",
            marginLeft: "20px",
          }}
        >
          {/* Label */}
          <div
            style={{
              fontFamily: "monospace",
              fontSize: "24px",
              color: "#5F5F60",
              letterSpacing: "0.05em",
              display: "flex",
            }}
          >
            &lt;/&gt; Dezan.dev
          </div>

          {/* Heading */}
          <div
            style={{
              fontSize: "72px",
              fontWeight: 800,
              color: "#191919",
              lineHeight: 1.1,
              maxWidth: "900px",
              display: "flex",
            }}
          >
            Software & AI Engineering Portfolio
          </div>

          {/* Subtitle */}
          <div
            style={{
              fontSize: "32px",
              color: "#5F5F60",
              maxWidth: "800px",
              display: "flex",
            }}
          >
            Building scalable, useful, and impactful digital solutions.
          </div>

          {/* Domain */}
          <div
            style={{
              fontSize: "24px",
              color: "#858487",
              fontFamily: "monospace",
              marginTop: "32px",
              display: "flex",
            }}
          >
            mdeaupu.vercel.app
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
