import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/download",
  title: "Download HiiiPower for iPhone and Android",
  description:
    "Get HiiiPower on the App Store or Google Play. Sign up with your invite and start sharing with real friends.",
});

export default function DownloadLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
