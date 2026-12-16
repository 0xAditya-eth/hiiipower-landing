import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/claim",
  title: "Claim Your HiiiPower Handle: No Invite Needed",
  description:
    "Get your @ on HiiiPower before someone else does. No invite needed. Pay once and the handle is locked to your email.",
});

export default function ClaimLayout({ children }: { children: React.ReactNode }) {
  return children;
}
