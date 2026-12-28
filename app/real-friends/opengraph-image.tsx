import { ogContentType, ogSize, renderOgCard } from "@/lib/og-card";
import { OgDots } from "./og-dots";

export const alt = "How many of the people you follow do you actually know?";
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image() {
  return renderOgCard({
    title: "How many people you follow do you actually know?",
    hook: "Your brain can keep up with 150. Check your feed.",
    children: <OgDots strangerPct={88} />,
  });
}
