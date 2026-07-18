import { BRAND, SITE_URL } from "@/lib/site";

/**
 * LocalBusiness structured data with the Palm Beach County service area.
 * Rendered once on the home page.
 */
export function LocalBusinessJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    name: BRAND.name,
    legalName: BRAND.legalName,
    description:
      "Luxury home renovation and design-build remodeling in Palm Beach County, Florida.",
    url: SITE_URL,
    telephone: BRAND.phone,
    email: BRAND.email,
    image: `${SITE_URL}/opengraph-image.png`,
    logo: `${SITE_URL}/icon.png`,
    priceRange: "$$$",
    address: {
      "@type": "PostalAddress",
      addressLocality: "West Palm Beach",
      addressRegion: "FL",
      addressCountry: "US",
    },
    areaServed: [
      {
        "@type": "AdministrativeArea",
        name: "Palm Beach County, Florida",
      },
      ...BRAND.areaServed.map((city) => ({
        "@type": "City",
        name: `${city}, FL`,
      })),
    ],
    makesOffer: [
      "Full home renovation",
      "Kitchen and bath remodeling",
      "Home additions",
    ].map((name) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
