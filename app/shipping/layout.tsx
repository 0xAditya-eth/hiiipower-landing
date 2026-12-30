import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/shipping",
  title: "HiiiPower Shipping and Delivery Policy",
  description:
    "HiiiPower handle claims are digital. Nothing is shipped: your handle is locked to your email as soon as your payment is confirmed.",
});

export default function ShippingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
