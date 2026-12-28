import type { Metadata } from "next";
import {
  ORGANIZATION_ID,
  SITE_URL,
  jsonLdHtml,
  organizationJsonLd,
  pageMetadata,
} from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/real-moment",
  title: "One Shot, No Retakes: The Real Moment Camera Dare",
  description:
    "Your camera fires once after a 3-2-1 countdown. No retakes, no filters. Turn the photo into a story card. It never leaves your phone.",
  socialTitle: "One shot. No retakes. Your turn.",
});

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "Real Moment: one shot, no retakes",
      applicationCategory: "PhotographyApplication",
      browserRequirements: "Requires JavaScript and a camera",
      url: `${SITE_URL}/real-moment`,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      publisher: { "@id": ORGANIZATION_ID },
    },
    organizationJsonLd,
  ],
};

export default function RealMomentLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }}
      />
      {children}
    </>
  );
}
