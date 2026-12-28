import type { Metadata } from "next";
import {
  ORGANIZATION_ID,
  SITE_URL,
  jsonLdHtml,
  organizationJsonLd,
  pageMetadata,
} from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/human-test",
  title: "The Reverse CAPTCHA: Prove You're Human",
  description:
    "Eight challenges only a person would get right. No traffic lights. Find out how human you are, then dare a friend to beat it. A free game from HiiiPower.",
  socialTitle: "The reverse CAPTCHA: prove you're human",
});

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "The reverse CAPTCHA",
      applicationCategory: "GameApplication",
      browserRequirements: "Requires JavaScript",
      url: `${SITE_URL}/human-test`,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      publisher: { "@id": ORGANIZATION_ID },
    },
    organizationJsonLd,
  ],
};

export default function HumanTestLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }} />
      {children}
    </>
  );
}
