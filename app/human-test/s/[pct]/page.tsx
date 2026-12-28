import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HumanTest } from "@/components/human-test/human-test";
import { MAX_SHARE_PCT, shareTitle } from "@/lib/human-test";

/**
 * Shared result links: /human-test/s/97. Same game as /human-test; only the
 * link preview differs. Canonical stays /human-test (inherited from layout).
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return Array.from({ length: MAX_SHARE_PCT + 1 }, (_, i) => ({ pct: String(i) }));
}

function parsePct(raw: string): number | null {
  if (!/^\d{1,2}$/.test(raw)) return null;
  const n = Number(raw);
  return n >= 0 && n <= MAX_SHARE_PCT ? n : null;
}

export async function generateMetadata({ params }: { params: Promise<{ pct: string }> }): Promise<Metadata> {
  const pct = parsePct((await params).pct);
  if (pct === null) return {};
  const title = shareTitle(pct);
  const description =
    "The reverse CAPTCHA: eight challenges only a person would get right. No traffic lights. See how human you are.";
  return {
    title: { absolute: title },
    description,
    openGraph: { title, description, url: `/human-test/s/${pct}`, siteName: "HiiiPower", locale: "en_US", type: "website" },
    twitter: { card: "summary_large_image", title, description, creator: "@hiiipower_zk" },
  };
}

export default async function HumanTestSharedPage({ params }: { params: Promise<{ pct: string }> }) {
  const pct = parsePct((await params).pct);
  if (pct === null) notFound();
  return <HumanTest sharedPct={pct} />;
}
