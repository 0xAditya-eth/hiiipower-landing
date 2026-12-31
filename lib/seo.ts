import type { Metadata } from "next";
import { APP_STORE_LISTING_URL } from "@/lib/app-store";
import { PLAY_STORE_LISTING_URL } from "@/lib/play-store";

export const SITE_URL = "https://www.hiiipower.app";
export const SITE_NAME = "HiiiPower";

export const HOME_TITLE = "HiiiPower: AI-Free Social Media for Real Friends";
export const HOME_DESCRIPTION =
  "Every account is a verified human and every photo is shot in the moment. No AI posts, no bots, no algorithm. Invite-only on iPhone and Android.";

export const SOCIAL_PROFILES = [
  "https://x.com/HiiiPoWeR_ZK",
  "https://www.threads.com/@hiiipower_app",
  "https://www.instagram.com/hiiipower_app",
] as const;

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;

/** Company details shown on /about. Keep in step with the Contact page. */
export const COMPANY = {
  legalName: "HiiiPower Technologies Private Limited",
  /** Corporate Identification Number from the MCA register. Shown only when set. */
  cin: "U62013HR2026PTC149137" as string | null,
  email: "support@hiiipower.app",
  phone: "+91 96506 93121",
  phoneHref: "tel:+919650693121",
  address: {
    street: "Shop No. 2, Lakhi Market, Sector 31, Mathura Road",
    city: "Faridabad",
    region: "Haryana",
    postalCode: "121003",
    country: "India",
    countryCode: "IN",
  },
} as const;

/** Organization block shared by every JSON-LD graph on the site. */
export const organizationJsonLd = {
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  name: SITE_NAME,
  legalName: "HiiiPower Technologies Private Limited",
  url: SITE_URL,
  logo: `${SITE_URL}/icon.png`,
  email: "support@hiiipower.app",
  sameAs: [...SOCIAL_PROFILES, APP_STORE_LISTING_URL, PLAY_STORE_LISTING_URL],
};

type PageMetadataInput = {
  /** Path with a leading slash, e.g. "/ai-or-not". Use "/" for the home page. */
  path: string;
  /** Search title, 60 characters or fewer. Rendered as-is (no template). */
  title: string;
  /** Meta description, 155 characters or fewer. */
  description: string;
  /** Shorter title for link previews, if different from the search title. */
  socialTitle?: string;
};

/**
 * Title, description, canonical, Open Graph and Twitter tags for one page.
 *
 * Images are left out on purpose: each segment's opengraph-image file fills
 * og:image and twitter:image with the same versioned URL.
 */
export function pageMetadata({
  path,
  title,
  description,
  socialTitle,
}: PageMetadataInput): Metadata {
  const shareTitle = socialTitle ?? title;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      title: shareTitle,
      description,
      url: path,
      siteName: SITE_NAME,
      locale: "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description,
      creator: "@hiiipower_zk",
    },
  };
}

/** Renders a JSON-LD object as a script tag body, escaping "<" for safety. */
export function jsonLdHtml(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
