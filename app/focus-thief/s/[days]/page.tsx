import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FocusThief } from "@/components/focus-thief/focus-thief";
import { MAX_SHARE_DAYS, shareTitle } from "@/lib/focus-thief";

/**
 * Shared result links: /focus-thief/s/243. Same tool as /focus-thief; only the
 * link preview differs. Canonical stays /focus-thief (from the layout).
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return Array.from({ length: MAX_SHARE_DAYS + 1 }, (_, i) => ({ days: String(i) }));
}

function parseDays(raw: string): number | null {
  if (!/^\d{1,3}$/.test(raw)) return null;
  const n = Number(raw);
  return n >= 0 && n <= MAX_SHARE_DAYS ? n : null;
}

const description =
  "Enter your daily notifications. See how many times your phone broke your focus this year and how many days getting back on track cost you.";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ days: string }>;
}): Promise<Metadata> {
  const days = parseDays((await params).days);
  if (days === null) return {};
  const title = shareTitle(days);
  return {
    title: { absolute: title },
    description,
    openGraph: {
      title,
      description,
      url: `/focus-thief/s/${days}`,
      siteName: "HiiiPower",
      locale: "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      creator: "@hiiipower_zk",
    },
  };
}

export default async function FocusThiefSharedPage({
  params,
}: {
  params: Promise<{ days: string }>;
}) {
  const days = parseDays((await params).days);
  if (days === null) notFound();
  return <FocusThief sharedDays={days} />;
}
