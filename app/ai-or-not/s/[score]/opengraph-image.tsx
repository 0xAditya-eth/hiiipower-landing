import { ACCENT, MUTED, ogContentType, ogSize, renderOgCard } from "@/lib/og-card";

export const alt = "An AI or Real? quiz score from HiiiPower";
export const size = ogSize;
export const contentType = ogContentType;

const MAX_SCORE = 10;

export function generateStaticParams() {
  return Array.from({ length: MAX_SCORE + 1 }, (_, i) => ({ score: String(i) }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ score: string }>;
}) {
  const raw = Number((await params).score);
  const score = Number.isInteger(raw) ? Math.min(Math.max(raw, 0), MAX_SCORE) : 0;

  return renderOgCard({
    title: `I scored ${score}/${MAX_SCORE} spotting AI`,
    hook: "10 photos. Half are Slop. Can you beat me?",
    children: (
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        {Array.from({ length: MAX_SCORE }).map((_, i) => (
          <div
            key={i}
            style={{
              width: 48,
              height: 48,
              borderRadius: 8,
              backgroundColor: i < score ? ACCENT : "#181818",
              border: i < score ? "none" : `1px solid ${MUTED}33`,
            }}
          />
        ))}
      </div>
    ),
  });
}
