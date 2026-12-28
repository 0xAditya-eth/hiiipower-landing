import { ACCENT, ogContentType, ogSize, renderOgCard } from "@/lib/og-card";

export const alt = "One shot. No retakes. A camera dare that fires once.";
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image() {
  return renderOgCard({
    title: "One shot. No retakes.",
    hook: "Your camera fires once. Whatever's in front of you is the photo.",
    children: (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: 170,
          height: 200,
          padding: "10px 10px 34px",
          backgroundColor: "#f2f1ec",
          transform: "rotate(-5deg)",
          marginTop: 6,
        }}
      >
        <div
          style={{
            display: "flex",
            flex: 1,
            alignItems: "flex-end",
            justifyContent: "center",
            backgroundColor: "#1a1a1a",
            paddingBottom: 10,
          }}
        >
          <div
            style={{
              display: "flex",
              border: `2px solid ${ACCENT}`,
              color: ACCENT,
              fontSize: 12,
              whiteSpace: "nowrap",
              fontFamily: "DM Sans",
              fontWeight: 700,
              padding: "3px 6px",
              transform: "rotate(-6deg)",
            }}
          >
            NO RETAKES
          </div>
        </div>
      </div>
    ),
  });
}
