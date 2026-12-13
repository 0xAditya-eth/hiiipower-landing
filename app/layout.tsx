import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { HOME_DESCRIPTION, HOME_TITLE, SITE_URL } from "@/lib/seo";

// All three fonts are self-hosted so builds never fetch Google Fonts (a fetch
// that failed on Vercel). Each is the latin file Google served before, with
// the same weights and CSS variables.
const display = localFont({
  variable: "--font-display",
  src: [{ path: "./fonts/syne-latin-var.woff2", weight: "500 800", style: "normal" }],
});

const body = localFont({
  variable: "--font-body",
  src: [{ path: "./fonts/dm-sans-latin-var.woff2", weight: "400 700", style: "normal" }],
});

// Inter is used by the AI or Not share image in weights 700 to 900.
const inter = localFont({
  variable: "--font-inter",
  src: [{ path: "./fonts/inter-latin-var.woff2", weight: "700 900", style: "normal" }],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Defaults only. Each page sets its own title, description and canonical
  // with pageMetadata() so no page inherits the home page's canonical.
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  robots: {
    index: true,
    follow: true,
  },
  itunes: {
    appId: "6812477449",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${body.variable} ${inter.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
