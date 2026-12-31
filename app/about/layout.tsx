import type { Metadata } from "next";
import {
  COMPANY,
  ORGANIZATION_ID,
  SITE_URL,
  jsonLdHtml,
  organizationJsonLd,
  pageMetadata,
} from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/about",
  title: "About HiiiPower Technologies Private Limited",
  description:
    "HiiiPower is a social app for verified humans, built by HiiiPower Technologies Private Limited, Faridabad, India. Company details, apps and contact.",
});

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "AboutPage",
      name: "About HiiiPower",
      url: `${SITE_URL}/about`,
      about: { "@id": ORGANIZATION_ID },
      publisher: { "@id": ORGANIZATION_ID },
    },
    {
      ...organizationJsonLd,
      telephone: COMPANY.phone,
      ...(COMPANY.cin
        ? {
            identifier: {
              "@type": "PropertyValue",
              propertyID: "CIN",
              value: COMPANY.cin,
            },
          }
        : {}),
      address: {
        "@type": "PostalAddress",
        streetAddress: COMPANY.address.street,
        addressLocality: COMPANY.address.city,
        addressRegion: COMPANY.address.region,
        postalCode: COMPANY.address.postalCode,
        addressCountry: COMPANY.address.countryCode,
      },
    },
  ],
};

export default function AboutLayout({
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
