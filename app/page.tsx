import type { Metadata } from "next";
import { MotionHome } from "@/components/experience/motion-home/MotionHome";
import { APP_STORE_LISTING_URL } from "@/lib/app-store";
import { PLAY_STORE_LISTING_URL } from "@/lib/play-store";
import {
  HOME_DESCRIPTION,
  HOME_TITLE,
  ORGANIZATION_ID,
  SITE_URL,
  jsonLdHtml,
  organizationJsonLd,
  pageMetadata,
} from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/",
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
});

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "MobileApplication",
      name: "HiiiPower",
      operatingSystem: "iOS, Android",
      applicationCategory: "SocialNetworkingApplication",
      description:
        "AI-free social media for real friends. Verified humans, camera-only photos, private circles, no algorithm.",
      url: SITE_URL,
      installUrl: [APP_STORE_LISTING_URL, PLAY_STORE_LISTING_URL],
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      publisher: { "@id": ORGANIZATION_ID },
    },
    organizationJsonLd,
  ],
};

export default function LandingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }}
      />
      <MotionHome />
    </>
  );
}
