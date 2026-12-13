import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/invite",
  title: "Get a HiiiPower Invite: Join the Waitlist",
  description:
    "HiiiPower is invite-only. Got a code? Download the app. No code? Join the waitlist and play AI or Not while you wait.",
});

export default function InviteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
