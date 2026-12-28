import type { Metadata } from "next";
import {
  ORGANIZATION_ID,
  SITE_URL,
  jsonLdHtml,
  organizationJsonLd,
  pageMetadata,
} from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/life-on-phone",
  title: "How Many Years of Your Life Will You Spend on Your Phone?",
  description:
    "Enter your age, country and daily screen time. See the years of your life you'll spend on your phone, as a grid of every month you have left.",
  socialTitle: "How many years of your life will you spend on your phone?",
});

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "Your life on your phone",
      applicationCategory: "UtilitiesApplication",
      browserRequirements: "Requires JavaScript",
      url: `${SITE_URL}/life-on-phone`,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      publisher: { "@id": ORGANIZATION_ID },
    },
    organizationJsonLd,
  ],
};

export default function LifeOnPhoneLayout({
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
