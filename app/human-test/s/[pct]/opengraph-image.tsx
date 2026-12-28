import { ogContentType, ogSize, renderOgCard } from "@/lib/og-card";
import { CaptchaOg } from "@/lib/human-test-og";
import { MAX_SHARE_PCT } from "@/lib/human-test";

export const alt = "A reverse CAPTCHA score, from HiiiPower";
export const size = ogSize;
export const contentType = ogContentType;

export function generateStaticParams() {
  return Array.from({ length: MAX_SHARE_PCT + 1 }, (_, i) => ({ pct: String(i) }));
}

export default async function Image({ params }: { params: Promise<{ pct: string }> }) {
  const raw = Number((await params).pct);
  const pct = Number.isInteger(raw) ? Math.min(Math.max(raw, 0), MAX_SHARE_PCT) : 0;
  return renderOgCard({
    title: `I'm ${pct}% human. Prove you are.`,
    hook: "The reverse CAPTCHA. No traffic lights. Only things a person gets right.",
    children: <CaptchaOg pct={pct} />,
  });
}
