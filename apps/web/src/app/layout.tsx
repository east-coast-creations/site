import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { SITE_URL, BRAND } from "@/lib/site";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${BRAND.name} — Luxury Home Renovation, Palm Beach County`,
    template: `%s | ${BRAND.name}`,
  },
  description:
    "Luxury home renovation, design-build remodeling, and house flipping across Palm Beach County — West Palm Beach, Jupiter, Boca Raton, Delray Beach, and Palm Beach Gardens.",
  keywords: [
    "luxury home renovation Palm Beach County",
    "home remodeling West Palm Beach",
    "house flipping Florida",
    "design-build Palm Beach",
    "kitchen remodel Jupiter FL",
  ],
  openGraph: {
    type: "website",
    siteName: BRAND.name,
    title: `${BRAND.name} — Luxury Home Renovation, Palm Beach County`,
    description: BRAND.tagline,
    url: SITE_URL,
    images: [{ url: "/og.svg", width: 1200, height: 630, alt: BRAND.name }],
  },
  twitter: {
    card: "summary_large_image",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-brand="creations"
      className={`${playfair.variable} ${inter.variable}`}
    >
      <body className="flex min-h-screen flex-col">{children}</body>
    </html>
  );
}
