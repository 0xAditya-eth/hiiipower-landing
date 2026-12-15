import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/refunds",
  title: "HiiiPower Refund and Cancellation Policy",
  description:
    "Refunds for HiiiPower handle claims: ask within 7 days of paying for a refund, minus any payment provider fees.",
});

export default function RefundsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
