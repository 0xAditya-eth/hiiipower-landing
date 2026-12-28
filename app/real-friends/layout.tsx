import type { Metadata } from "next";
import {
  ORGANIZATION_ID,
  SITE_URL,
  jsonLdHtml,
  organizationJsonLd,
  pageMetadata,
} from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/real-friends",
  title: "How Many People You Follow Do You Actually Know?",
  description:
    "Your brain can keep up with about 150 people (Dunbar's number). Type how many accounts you follow and see how much of your feed is strangers.",
  socialTitle: "How many of the people you follow do you actually know?",
});

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "Real Friends: a Dunbar's number check",
      applicationCategory: "UtilitiesApplication",
      browserRequirements: "Requires JavaScript",
      url: `${SITE_URL}/real-friends`,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      publisher: { "@id": ORGANIZATION_ID },
    },
    organizationJsonLd,
  ],
};

export default function RealFriendsLayout({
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
