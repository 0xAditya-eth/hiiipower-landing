import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/support",
  title: "HiiiPower Support and Help",
  description:
    "Get help with your HiiiPower account, invites, the face check, privacy and safety. Contact support@hiiipower.app.",
});

export default function SupportLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
