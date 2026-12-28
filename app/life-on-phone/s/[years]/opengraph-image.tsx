import { ogContentType, ogSize, renderOgCard } from "@/lib/og-card";
import { DotRows } from "@/lib/life-on-phone-og";
import { MAX_SHARE_YEARS } from "@/lib/life-on-phone";

export const alt = "Years of life on a phone, from HiiiPower";
export const size = ogSize;
export const contentType = ogContentType;

export function generateStaticParams() {
  return Array.from({ length: MAX_SHARE_YEARS + 1 }, (_, i) => ({ years: String(i) }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ years: string }>;
}) {
  const raw = Number((await params).years);
  const years = Number.isInteger(raw) ? Math.min(Math.max(raw, 0), MAX_SHARE_YEARS) : 0;
  return renderOgCard({
    title: `I'll spend ${years} ${years === 1 ? "year" : "years"} of my life on my phone`,
    hook: "Every month I have left, as a dot. Pink is the phone. How about you?",
    children: <DotRows pinkPercent={16} />,
  });
}
