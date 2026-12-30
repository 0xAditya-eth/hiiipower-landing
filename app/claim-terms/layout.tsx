import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/claim-terms",
  title: "HiiiPower Handle Claim Terms",
  description:
    "The terms for paying to claim a HiiiPower handle: what you get, the price, delivery, and refunds.",
});

export default function ClaimTermsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
