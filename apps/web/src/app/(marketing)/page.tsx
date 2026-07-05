import type { Metadata } from "next";
import Link from "next/link";
import { BRAND, SERVICES } from "@/lib/site";
import { LeadForm } from "@/components/marketing/LeadForm";
import { PortfolioGallery } from "@/components/marketing/PortfolioGallery";
import { LocalBusinessJsonLd } from "@/components/marketing/JsonLd";

export const metadata: Metadata = {
  title: "Luxury Home Renovation & Flips | Palm Beach County, FL",
  description:
    "East Coast Creations delivers luxury home renovation, design-build remodeling, and whole-home flips across West Palm Beach, Jupiter, Boca Raton, Delray Beach, and Palm Beach Gardens.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <LocalBusinessJsonLd />

      {/* Hero */}
      <section className="border-b border-line bg-parchment">
        <div className="container-luxe flex flex-col items-start gap-8 py-24 sm:py-32 lg:py-40">
          <p className="eyebrow">Palm Beach County · Est. Florida</p>
          <h1 className="max-w-3xl font-display text-4xl leading-tight sm:text-6xl lg:text-7xl">
            Homes reimagined with{" "}
            <span className="italic text-accent">restraint</span> and executed
            without compromise.
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
            {BRAND.name} is a design-build renovation and flip studio serving
            Palm Beach County. We take distinctive properties from tired to
            timeless — for our clients, and for our own portfolio.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link href="/contact/" className="btn-primary">
              Request a Consultation
            </Link>
            <Link href="/portfolio/" className="btn-secondary">
              View the Portfolio
            </Link>
          </div>
        </div>
      </section>

      {/* Featured projects */}
      <section className="py-24">
        <div className="container-luxe">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow mb-3">Featured Work</p>
              <h2 className="font-display text-3xl sm:text-4xl">
                Selected projects
              </h2>
            </div>
            <Link
              href="/portfolio/"
              className="text-xs font-semibold uppercase tracking-luxe text-accent hover:text-ink"
            >
              Full portfolio →
            </Link>
          </div>
          <PortfolioGallery limit={2} />
        </div>
      </section>

      {/* Services overview */}
      <section className="border-y border-line bg-parchment py-24">
        <div className="container-luxe">
          <p className="eyebrow mb-3">What We Do</p>
          <h2 className="font-display text-3xl sm:text-4xl">
            Three ways we work
          </h2>
          <div className="mt-12 grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((service, index) => (
              <div key={service.slug} className="bg-cream p-8">
                <p className="font-display text-4xl text-accent/60">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-4 font-display text-xl">{service.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                  {service.blurb}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-10">
            <Link href="/services/" className="btn-secondary">
              Explore Services
            </Link>
          </div>
        </div>
      </section>

      {/* Service area */}
      <section className="py-24">
        <div className="container-luxe grid items-start gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow mb-3">Where We Build</p>
            <h2 className="font-display text-3xl sm:text-4xl">
              Rooted in Palm Beach County
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-ink-soft sm:text-base">
              From historic El Cid bungalows to Jupiter waterfront estates, we
              know the county's neighborhoods, permitting offices, and buyer
              expectations block by block. That local depth is why our
              renovations appraise and our flips sell.
            </p>
          </div>
          <ul className="grid gap-px border border-line bg-line sm:grid-cols-2">
            {BRAND.areaServed.map((city) => (
              <li
                key={city}
                className="flex items-center gap-3 bg-cream px-6 py-5 font-display text-lg"
              >
                <span className="h-1.5 w-1.5 bg-accent" aria-hidden />
                {city}
              </li>
            ))}
            <li className="flex items-center gap-3 bg-cream px-6 py-5 text-sm italic text-ink-soft">
              …and the communities in between.
            </li>
          </ul>
        </div>
      </section>

      {/* Testimonials placeholder */}
      <section className="border-y border-line bg-ink py-24 text-cream">
        <div className="container-luxe text-center">
          <p className="eyebrow mb-6">Client Voices</p>
          <blockquote className="mx-auto max-w-3xl font-display text-2xl italic leading-relaxed sm:text-3xl">
            “Client testimonials will appear here as projects complete — we
            never publish reviews we haven't earned.”
          </blockquote>
          <p className="mt-6 text-xs uppercase tracking-luxe text-cream/50">
            East Coast Creations · Palm Beach County
          </p>
        </div>
      </section>

      {/* Lead capture */}
      <section className="py-24" id="consultation">
        <div className="container-luxe grid gap-12 lg:grid-cols-[2fr,3fr]">
          <div>
            <p className="eyebrow mb-3">Start a Conversation</p>
            <h2 className="font-display text-3xl sm:text-4xl">
              Tell us about your home
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-ink-soft sm:text-base">
              Whether you're planning a renovation, weighing a remodel before
              selling, or exploring a flip partnership, we'll respond within
              one business day.
            </p>
          </div>
          <LeadForm source="website-home" />
        </div>
      </section>
    </>
  );
}
