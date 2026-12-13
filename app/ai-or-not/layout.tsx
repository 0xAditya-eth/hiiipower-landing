import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/ai-or-not",
  title: "AI or Real? Can You Spot the AI Photo? Free Quiz",
  description:
    "Ten pictures. Tap AI or Real and see how much of the internet you can still trust with your eyes. A free quiz from HiiiPower.",
  socialTitle: "AI or Real? Can You Spot the AI Photo?",
});

export default function AIOrNotLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
