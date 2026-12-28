import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RealFriendsTool } from "@/components/real-friends/real-friends-tool";

/**
 * Shared result links: /real-friends/s/88. Same tool as /real-friends; only
 * the link preview differs, showing the sharer's number. Canonical stays
 * /real-friends (inherited from the layout), so these never compete in search.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return Array.from({ length: 101 }, (_, i) => ({ pct: String(i) }));
}

function parsePct(raw: string): number | null {
  if (!/^\d{1,3}$/.test(raw)) return null;
  const n = Number(raw);
  return n >= 0 && n <= 100 ? n : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ pct: string }>;
}): Promise<Metadata> {
  const pct = parsePct((await params).pct);
  if (pct === null) return {};
  const title = `${pct}% of my feed is strangers. What's yours?`;
  const description =
    "Your brain can keep up with about 150 people. Type how many accounts you follow and see how much of your feed is strangers.";
  return {
    title: { absolute: title },
    description,
    openGraph: {
      title,
      description,
      url: `/real-friends/s/${pct}`,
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

export default async function RealFriendsSharedPage({
  params,
}: {
  params: Promise<{ pct: string }>;
}) {
  const pct = parsePct((await params).pct);
  if (pct === null) notFound();
  return <RealFriendsTool sharedPct={pct} />;
}
