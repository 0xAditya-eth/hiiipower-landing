import { ogContentType, ogSize, renderOgCard } from "@/lib/og-card";
import { DotRows } from "@/lib/life-on-phone-og";

export const alt = "How many years of your life will you spend on your phone?";
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image() {
  return renderOgCard({
    title: "Years of your life on your phone",
    hook: "Every month you have left, as a dot. Pink is the phone.",
    children: <DotRows pinkPercent={16} />,
  });
}
