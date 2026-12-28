import { ogContentType, ogSize, renderOgCard } from "@/lib/og-card";
import { CaptchaOg } from "@/lib/human-test-og";

export const alt = "The reverse CAPTCHA: prove you're human, from HiiiPower";
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image() {
  return renderOgCard({
    title: "Prove you're human",
    hook: "The reverse CAPTCHA. No traffic lights. Only things a person gets right.",
    children: <CaptchaOg />,
  });
}
