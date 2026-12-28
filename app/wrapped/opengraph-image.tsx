import { ACCENT, ogContentType, ogSize, renderOgCard } from "@/lib/og-card";

export const alt = "Your 2026 Data Wrapped. What big tech made off you this year.";
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image() {
  return renderOgCard({
    title: "Your 2026 Data Wrapped",
    hook: "What big tech made off you this year. Find out in 20 seconds.",
    children: (
      <div
        style={{
          display: "flex",
          fontFamily: "Syne",
          fontSize: 148,
          fontWeight: 800,
          color: ACCENT,
          lineHeight: 0.85,
          opacity: 0.9,
          marginTop: 8,
        }}
      >
        $
      </div>
    ),
  });
}
