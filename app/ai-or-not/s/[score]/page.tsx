import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AIOrNotGame from "../../ai-or-not-game";

/**
 * Shared result links: /ai-or-not/s/8?r=<round>. The page plays the same quiz
 * round as /ai-or-not; only the link preview differs, showing the sharer's
 * score. Canonical stays /ai-or-not (inherited from the ai-or-not layout), so
 * these URLs never compete with the quiz page in search.
 */
const MAX_SCORE = 10;

export const dynamicParams = false;

export function generateStaticParams() {
  return Array.from({ length: MAX_SCORE + 1 }, (_, i) => ({ score: String(i) }));
}

function parseScore(raw: string): number | null {
  if (!/^\d{1,2}$/.test(raw)) return null;
  const n = Number(raw);
  return n >= 0 && n <= MAX_SCORE ? n : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ score: string }>;
}): Promise<Metadata> {
  const score = parseScore((await params).score);
  if (score === null) return {};
  const title = `I scored ${score}/${MAX_SCORE} spotting AI. Can you beat it?`;
  const description =
    "Ten pictures. Tap AI or Real and see how much of the internet you can still trust with your eyes. A free quiz from HiiiPower.";
  return {
    title: { absolute: title },
    description,
    openGraph: {
      title,
      description,
      url: `/ai-or-not/s/${score}`,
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

export default async function AIOrNotScorePage({
  params,
}: {
  params: Promise<{ score: string }>;
}) {
  if (parseScore((await params).score) === null) notFound();
  return <AIOrNotGame />;
}
