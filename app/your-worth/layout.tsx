import type { Metadata } from "next";
import {
  ORGANIZATION_ID,
  SITE_URL,
  jsonLdHtml,
  organizationJsonLd,
  pageMetadata,
} from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/your-worth",
  title: "Your 2026 Data Wrapped: What Big Tech Made Off You",
  description:
    "Pick your apps and hours a day. See what Instagram, YouTube, TikTok and others made off you in 2026, the ads you saw, and a card to share.",
});

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "Your 2026 Data Wrapped",
      applicationCategory: "UtilitiesApplication",
      browserRequirements: "Requires JavaScript",
      url: `${SITE_URL}/your-worth`,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      publisher: { "@id": ORGANIZATION_ID },
    },
    organizationJsonLd,
  ],
};

export default function YourWorthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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
