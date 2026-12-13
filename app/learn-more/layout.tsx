import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/learn-more",
  title: "HiiiPower: Verified Humans, No AI Posts, No Algorithm",
  description:
    "How HiiiPower keeps bots, brands and AI out: a one-time face check, camera-only posts, and a feed that shows your friends newest first.",
});

export default function LearnMoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
