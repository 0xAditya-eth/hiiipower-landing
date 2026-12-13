/**
 * Search landing pages. Each one answers a single search honestly and ends
 * with the download / waitlist block. Titles stay at 60 characters or fewer
 * and descriptions at 155 or fewer so Google shows them in full.
 */
export type ContentPageInfo = {
  slug: string;
  title: string;
  description: string;
  eyebrow: string;
  heading: string;
};

export const CONTENT_PAGES: ContentPageInfo[] = [
  {
    slug: "ai-free-social-media",
    title: "AI-Free Social Media: Real Photos From Verified People",
    description:
      "No AI posts, no AI accounts. Every HiiiPower post is shot live with the in-app camera by a person who passed a one-time face check.",
    eyebrow: "AI-free social media",
    heading: "Social media with no AI posts in it",
  },
  {
    slug: "bereal-alternative",
    title: "BeReal Alternative With Verified Humans | HiiiPower",
    description:
      "Like BeReal's in-the-moment photos but not the daily alarm? HiiiPower is camera-only with no timer, verified people only, and no likes or ads.",
    eyebrow: "BeReal alternative",
    heading: "A BeReal alternative where everyone is verified",
  },
  {
    slug: "social-media-without-algorithm",
    title: "Social Media Without an Algorithm | HiiiPower",
    description:
      "HiiiPower shows posts from people you follow, newest first. No ranking, no suggested posts, no ads, no likes. When you're caught up, you're done.",
    eyebrow: "No algorithm",
    heading: "Social media without an algorithm",
  },
  {
    slug: "private-photo-sharing-app",
    title: "Private Photo Sharing App for Close Friends | HiiiPower",
    description:
      "Share live photos with friends who are verified people. Circles for close friends, encrypted chats and private posts, no public likes, no ads.",
    eyebrow: "Private photo sharing",
    heading: "A private photo sharing app for the people you're close to",
  },
  {
    slug: "no-bots-social-app",
    title: "Social Media Without Bots: Every Account Is Verified",
    description:
      "Every HiiiPower account passes a one-time face check with liveness, done on your phone. Your face images never leave the device. No bots, no brands.",
    eyebrow: "No bots",
    heading: "Social media without bots",
  },
  {
    slug: "social-media-that-doesnt-sell-your-data",
    title: "Social Media That Doesn't Sell Your Data | HiiiPower",
    description:
      "HiiiPower has no ads, doesn't sell or share your data, and never trains AI on your posts. See what your data earns other apps, then take it back.",
    eyebrow: "Your data",
    heading: "Social media that doesn't sell your data",
  },
];

export function getContentPage(slug: string): ContentPageInfo {
  const page = CONTENT_PAGES.find((p) => p.slug === slug);
  if (!page) throw new Error(`Unknown content page: ${slug}`);
  return page;
}
