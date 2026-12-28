import { ogContentType, ogSize, renderOgCard } from "@/lib/og-card";
import { PingStrip } from "@/lib/focus-thief-og";

export const alt = "How much focus did your phone steal this year?";
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image() {
  return renderOgCard({
    title: "How much focus did your phone steal?",
    hook: "Every ping, then 23 minutes to get back on track. Add up your year.",
    children: <PingStrip />,
  });
}
