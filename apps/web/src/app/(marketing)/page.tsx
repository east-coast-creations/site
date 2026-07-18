import type { Metadata } from "next";
import Link from "next/link";
import { BRAND, SERVICES } from "@/lib/site";
import { bucketUrl } from "@/lib/storage";
import { LeadForm } from "@/components/marketing/LeadForm";
import { PortfolioGallery } from "@/components/marketing/PortfolioGallery";
import { LocalBusinessJsonLd } from "@/components/marketing/JsonLd";

export const metadata: Metadata = {
  title: "Luxury Home Renovation & Flips | Palm Beach County, FL",
  description:
    "East Coast Creations delivers luxury home renovation, design-build remodeling, and whole-home flips across West Palm Beach, Jupiter, Boca Raton, Delray Beach, and Palm Beach Gardens.",
  alternates: { canonical: "/" },
};

const HERO_IMAGE = bucketUrl("photos", "portfolio/exterior-seabrook.jpg");

const SERVICE_IMAGES: Record<string, string> = {
  "full-renovation": bucketUrl("photos", "portfolio/exterior-seabrook.jpg"),
  "kitchen-bath": bucketUrl("photos", "portfolio/kitchen-flamingo.jpg"),
  additions: bucketUrl("photos", "portfolio/living-seabrook.jpg"),
  "whole-home-flips": bucketUrl("photos", "portfolio/pool-banyan.jpg"),
};

const QUICK_ACTIONS = [
  {
    href: "/schedule/",
    title: "Schedule a Consultation",
    copy: "Walk your property with our team. We respond within one business day.",
  },
  {
    href: "/portfolio/",
    title: "View the Portfolio",
    copy: "Finished work and design concepts across Palm Beach County.",
  },
  {
    href: "/#contact",
    title: "Get in Touch",
    copy: "Send us your details and we'll reach out at your preferred time.",
  },
] as const;

export default function HomePage() {
  return (
    <>
      <LocalBusinessJsonLd />

      {/* Full-bleed hero */}
      <section className="relative flex min-h-[82vh] items-center justify-center overflow-hidden bg-ink">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={HERO_IMAGE}
          alt="Coastal modern home in Palm Beach County at dusk"
          className="absolute inset-0 h-full w-full object-cover"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/40 to-ink/70" />
        <div className="container-luxe relative z-10 py-28 text-center text-cream">
          <p className="text-xs font-semibold uppercase tracking-luxe text-accent-soft">
            East Coast Creations · Palm Beach County
          </p>
          <h1 className="mx-auto mt-6 max-w-4xl font-display text-4xl leading-tight sm:text-6xl lg:text-7xl">
            Where timeless homes begin.
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-cream/80 sm:text-lg">
            Luxury renovation, design-build, and whole-home flips. From tired
            to timeless, executed without compromise.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              href="/schedule/"
              className="inline-flex items-center justify-center bg-cream px-8 py-4 text-sm font-medium tracking-wide text-ink transition-colors hover:bg-accent hover:text-cream"
            >
              Schedule a Consultation
            </Link>
            <Link
              href="/#contact"
              className="inline-flex items-center justify-center border border-cream/50 px-8 py-4 text-sm font-medium tracking-wide text-cream transition-colors hover:border-accent hover:text-accent-soft"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>

      {/* Quick actions */}
      <section className="border-b border-line bg-cream">
        <div className="container-luxe grid gap-px overflow-hidden border-x border-line bg-line sm:grid-cols-3">
          {QUICK_ACTIONS.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="group bg-cream p-8 transition-colors hover:bg-parchment"
            >
              <h2 className="font-display text-xl">{action.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                {action.copy}
              </p>
              <span className="mt-4 inline-block text-xs font-semibold uppercase tracking-luxe text-accent group-hover:text-ink">
                Continue →
              </span>
            </Link>
          ))}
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

      {/* Services overview with imagery */}
      <section className="border-y border-line bg-parchment py-24">
        <div className="container-luxe">
          <p className="eyebrow mb-3">What We Do</p>
          <h2 className="font-display text-3xl sm:text-4xl">
            Four ways we work
          </h2>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((service) => (
              <Link
                key={service.slug}
                href={`/services/#${service.slug}`}
                className="group"
              >
                <div className="aspect-[4/5] overflow-hidden bg-line">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      SERVICE_IMAGES[service.slug] ??
                      bucketUrl("photos", "portfolio/kitchen-flamingo.jpg")
                    }
                    alt={service.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                </div>
                <h3 className="mt-5 font-display text-xl group-hover:text-accent">
                  {service.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  {service.blurb}
                </p>
              </Link>
            ))}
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
              and the communities in between.
            </li>
          </ul>
        </div>
      </section>

      {/* Testimonials placeholder */}
      <section className="border-y border-line bg-ink py-24 text-cream">
        <div className="container-luxe text-center">
          <p className="eyebrow mb-6">Client Voices</p>
          <blockquote className="mx-auto max-w-3xl font-display text-2xl italic leading-relaxed sm:text-3xl">
            “Client testimonials will appear here as projects complete. We
            never publish reviews we haven't earned.”
          </blockquote>
          <p className="mt-6 text-xs uppercase tracking-luxe text-cream/50">
            East Coast Creations · Palm Beach County
          </p>
        </div>
      </section>

      {/* Contact form */}
      <section className="scroll-mt-24 py-24" id="contact">
        <div className="container-luxe grid gap-12 lg:grid-cols-[2fr,3fr]">
          <div>
            <p className="eyebrow mb-3">Contact Us</p>
            <h2 className="font-display text-3xl sm:text-4xl">
              Let's talk about your home
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-ink-soft sm:text-base">
              Leave your details and the best time to reach you. Whether you're
              planning a renovation, weighing a remodel before selling, or
              exploring a flip partnership, we'll respond within one business
              day.
            </p>
          </div>
          <LeadForm source="website-home" />
        </div>
      </section>
    </>
  );
}
