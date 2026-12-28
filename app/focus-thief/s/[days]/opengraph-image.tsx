import { ogContentType, ogSize, renderOgCard } from "@/lib/og-card";
import { PingStrip } from "@/lib/focus-thief-og";
import { MAX_SHARE_DAYS } from "@/lib/focus-thief";

export const alt = "Days of focus a phone stole this year, from HiiiPower";
export const size = ogSize;
export const contentType = ogContentType;

export function generateStaticParams() {
  return Array.from({ length: MAX_SHARE_DAYS + 1 }, (_, i) => ({ days: String(i) }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ days: string }>;
}) {
  const raw = Number((await params).days);
  const days = Number.isInteger(raw) ? Math.min(Math.max(raw, 0), MAX_SHARE_DAYS) : 0;
  return renderOgCard({
    title: `My phone stole ${days} ${days === 1 ? "day" : "days"} of focus this year`,
    hook: "Every ping, then 23 minutes to get back on track. How about yours?",
    children: <PingStrip />,
  });
}
