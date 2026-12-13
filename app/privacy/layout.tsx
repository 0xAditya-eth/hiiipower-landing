import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/privacy",
  title: "HiiiPower Privacy Policy",
  description:
    "What personal data HiiiPower collects when you use the app, why we use it, how long we keep it, and the choices you have.",
});

export default function PrivacyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
