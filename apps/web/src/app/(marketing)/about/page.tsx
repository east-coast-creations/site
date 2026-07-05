import type { Metadata } from "next";
import Link from "next/link";
import { BRAND, BRAND_LINES } from "@/lib/site";

export const metadata: Metadata = {
  title: "About — A Palm Beach County Renovation Studio",
  description:
    "East Coast Creations is a family of brands: luxury renovation and flips, rental homes, and auto wholesale — built on craftsmanship and straight talk in Palm Beach County, Florida.",
  alternates: { canonical: "/about/" },
};

export default function AboutPage() {
  return (
    <>
      <section className="border-b border-line bg-parchment py-20">
        <div className="container-luxe">
          <p className="eyebrow mb-3">About</p>
          <h1 className="max-w-3xl font-display text-4xl leading-tight sm:text-5xl">
            Built on craftsmanship, straight talk, and Palm Beach County roots.
          </h1>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="container-luxe grid gap-14 lg:grid-cols-[3fr,2fr]">
          <div className="space-y-6 text-sm leading-relaxed text-ink-soft sm:text-base">
            <p>
              {BRAND.name} began with a simple observation: most renovations in
              South Florida are either beautiful or on-budget — rarely both. We
              built a studio to do both, pairing disciplined construction
              management with a design standard that holds up to the county's
              most demanding buyers.
            </p>
            <p>
              Today we operate two ways. For homeowners, we deliver design-build
              renovations — kitchens, baths, additions, and whole-home
              transformations. For our own portfolio and our investor partners,
              we acquire underloved properties, renovate them to our standard,
              and return them to the market.
            </p>
            <p>
              Every number we publish is real. Every render is labeled a
              concept until the work is finished. That honesty is the whole
              brand.
            </p>
          </div>

          <aside className="border border-line bg-parchment p-8">
            <p className="eyebrow mb-6">The Family of Brands</p>
            <ul className="space-y-6">
              {BRAND_LINES.map((line) => (
                <li key={line.key}>
                  <p className="font-display text-lg">{line.label}</p>
                  <p className="mt-1 text-sm text-ink-soft">
                    {line.key === "creations" &&
                      "Luxury renovation, design-build, and whole-home flips."}
                    {line.key === "homes" &&
                      "Long-term rentals of properties we've renovated ourselves. Coming soon."}
                    {line.key === "cars" &&
                      "Wholesale auto sourcing for dealers and exporters. Coming soon."}
                  </p>
                </li>
              ))}
            </ul>
          </aside>
        </div>

        <div className="container-luxe mt-20 border-t border-line pt-14 text-center">
          <h2 className="font-display text-2xl sm:text-3xl">
            Let's walk your property together.
          </h2>
          <Link href="/contact/" className="btn-primary mt-6">
            Get in Touch
          </Link>
        </div>
      </section>
    </>
  );
}
