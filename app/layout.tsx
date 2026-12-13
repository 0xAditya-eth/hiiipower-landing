import type { Metadata } from "next";
import { Syne, DM_Sans } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { HOME_DESCRIPTION, HOME_TITLE, SITE_URL } from "@/lib/seo";

const display = Syne({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const body = DM_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

// Inter is self-hosted: Vercel builds fetching it from Google Fonts failed
// intermittently. Same file Google serves for the latin subset (Inter 4.001,
// variable weight), used by the AI or Not share image in weights 700 to 900.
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
