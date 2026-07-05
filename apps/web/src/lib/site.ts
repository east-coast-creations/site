export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.eastcoastcreations.com"
).replace(/\/$/, "");

export const BRAND = {
  name: "East Coast Creations",
  legalName: "East Coast Creations LLC",
  tagline: "Luxury home renovation & flips in Palm Beach County",
  phone: "(561) 555-0100",
  email: "hello@eastcoastcreations.com",
  areaServed: [
    "West Palm Beach",
    "Jupiter",
    "Boca Raton",
    "Delray Beach",
    "Palm Beach Gardens",
  ],
} as const;

/**
 * Future brand lines. Each gets a reserved route namespace and a data-brand
 * token set in globals.css, so adding Homes/Cars is new pages + token values,
 * not a rewrite.
 */
export const BRAND_LINES = [
  { key: "creations", label: "East Coast Creations", href: "/" },
  { key: "homes", label: "East Coast Homes", href: "/homes" },
  { key: "cars", label: "East Coast Cars", href: "/cars" },
] as const;

export const NAV_LINKS = [
  { href: "/portfolio/", label: "Portfolio" },
  { href: "/services/", label: "Services" },
  { href: "/about/", label: "About" },
  { href: "/contact/", label: "Contact" },
  { href: "/pay/", label: "Pay" },
] as const;

export const SERVICES = [
  {
    slug: "full-renovation",
    title: "Full Renovation",
    blurb:
      "Whole-home transformations managed end to end: architecture, permitting, construction, and finish selection under one roof.",
  },
  {
    slug: "kitchen-bath",
    title: "Kitchen & Bath",
    blurb:
      "Chef's kitchens and spa-caliber baths with custom millwork, natural stone, and fixtures selected to last decades, not trends.",
  },
  {
    slug: "additions",
    title: "Additions",
    blurb:
      "Primary-suite additions, guest wings, and outdoor living structures engineered for Florida code and hurricane resilience.",
  },
  {
    slug: "whole-home-flips",
    title: "Whole-Home Flips",
    blurb:
      "We acquire, reimagine, and resell distinctive properties, and partner with investors who want a proven local operator.",
  },
] as const;
