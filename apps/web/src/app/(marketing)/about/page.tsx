import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Our Palm Beach County Renovation Studio",
  description:
    "East Coast Creations delivers luxury renovation and design-build remodeling, built on craftsmanship and straight talk in Palm Beach County, Florida.",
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
        <div className="container-luxe max-w-3xl space-y-6 text-sm leading-relaxed text-ink-soft sm:text-base">
          <p>
            {BRAND.name} began with a simple observation: most renovations in
            South Florida are either beautiful or on budget, rarely both. We
            built a studio to do both, pairing disciplined construction
            management with a design standard that holds up to the county's
            most demanding buyers.
          </p>
          <p>
            We work one way, and we work it well: design-build renovations for
            homeowners across Palm Beach County. Kitchens, baths, additions, and
            whole-home transformations, each managed end to end by a single
            team.
          </p>
          <p>
            Every number we publish is real. Every render is labeled a concept
            until the work is finished. That honesty is the whole brand.
          </p>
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
