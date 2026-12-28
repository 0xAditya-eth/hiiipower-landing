import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LifeOnPhone } from "@/components/life-on-phone/life-on-phone";
import { MAX_SHARE_YEARS, shareTitle } from "@/lib/life-on-phone";

/**
 * Shared result links: /life-on-phone/s/7. The page runs the same tool as
 * /life-on-phone; only the link preview differs, showing the sharer's years.
 * Canonical stays /life-on-phone (inherited from the layout), so these URLs
 * never compete with the tool page in search.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return Array.from({ length: MAX_SHARE_YEARS + 1 }, (_, i) => ({ years: String(i) }));
}

function parseYears(raw: string): number | null {
  if (!/^\d{1,2}$/.test(raw)) return null;
  const n = Number(raw);
  return n >= 0 && n <= MAX_SHARE_YEARS ? n : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ years: string }>;
}): Promise<Metadata> {
  const years = parseYears((await params).years);
  if (years === null) return {};
  const title = shareTitle(years);
  const description =
    "Enter your age, country and daily screen time. See the years of your life you'll spend on your phone, as a grid of every month you have left.";
  return {
    title: { absolute: title },
    description,
    openGraph: {
      title,
      description,
      url: `/life-on-phone/s/${years}`,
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

export default async function LifeOnPhoneSharedPage({
  params,
}: {
  params: Promise<{ years: string }>;
}) {
  const years = parseYears((await params).years);
  if (years === null) notFound();
  return <LifeOnPhone sharedYears={years} />;
}
