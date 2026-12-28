import { ogContentType, ogSize, renderOgCard } from "@/lib/og-card";
import { OgDots } from "../../og-dots";

export const alt = "A Real Friends result from HiiiPower";
export const size = ogSize;
export const contentType = ogContentType;

export function generateStaticParams() {
  return Array.from({ length: 101 }, (_, i) => ({ pct: String(i) }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ pct: string }>;
}) {
  const raw = Number((await params).pct);
  const pct = Number.isInteger(raw) ? Math.min(Math.max(raw, 0), 100) : 0;
  return renderOgCard({
    title: `${pct}% of my feed is strangers`,
    hook: "Your brain can keep up with 150 people. What's yours?",
    children: <OgDots strangerPct={pct} />,
  });
}
