import { ImageResponse } from "next/og";

// Link-preview card for LinkedIn, Slack, iMessage etc. Built at deploy time.
export const alt = "Mihir Sahu | AI Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 96px",
          background: "#0d0d0d",
          color: "#e8e6e1",
          fontFamily: "monospace",
        }}
      >
        <div style={{ fontSize: 28, color: "#8a8780" }}>~/mihir</div>
        <div style={{ fontSize: 112, marginTop: 24 }}>mihir sahu</div>
        <div style={{ fontSize: 44, marginTop: 16, color: "#ffcc66" }}>building ai agents and game worlds</div>
        <div style={{ fontSize: 30, marginTop: 40, color: "#8a8780" }}>
          AI engineer · San Francisco
        </div>
      </div>
    ),
    size,
  );
}
