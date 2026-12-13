import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/tos",
  title: "HiiiPower Terms of Service",
  description:
    "The terms for using the HiiiPower app and related services, from who can sign up to what you can post.",
});

export default function TermsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
