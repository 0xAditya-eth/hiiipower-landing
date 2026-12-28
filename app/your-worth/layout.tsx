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
  title: "What Is My Data Worth? Free Personal Data Calculator",
  description:
    "Estimate how much tech platforms earn from your personal data, by country, years online and usage. Free calculator based on the PDAV framework.",
});

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "Personal Data Worth Calculator",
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
