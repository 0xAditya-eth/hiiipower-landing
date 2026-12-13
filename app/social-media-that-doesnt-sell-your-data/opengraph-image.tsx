import { ogContentType, ogSize } from "@/lib/og-card";
import { getContentPage } from "@/lib/content-pages";
import { renderContentOgImage } from "@/components/seo/content-og-image";

const SLUG = "social-media-that-doesnt-sell-your-data";

export const alt = getContentPage(SLUG).heading;
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image() {
  return renderContentOgImage(SLUG);
}
