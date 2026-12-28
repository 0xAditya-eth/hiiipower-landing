import type { Metadata } from "next";
import {
  ORGANIZATION_ID,
  SITE_URL,
  jsonLdHtml,
  organizationJsonLd,
  pageMetadata,
} from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/focus-thief",
  title: "How Much Focus Did Your Phone Steal This Year?",
  description:
    "Enter your daily notifications. See how many times your phone broke your focus this year and how many days getting back on track cost you.",
  socialTitle: "How much focus did your phone steal this year?",
});

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "Focus thief: how much focus did your phone steal?",
      applicationCategory: "UtilitiesApplication",
      browserRequirements: "Requires JavaScript",
      url: `${SITE_URL}/focus-thief`,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      publisher: { "@id": ORGANIZATION_ID },
    },
    organizationJsonLd,
  ],
};

export default function FocusThiefLayout({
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
