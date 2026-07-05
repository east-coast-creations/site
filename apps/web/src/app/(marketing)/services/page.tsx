import type { Metadata } from "next";
import Link from "next/link";
import { SERVICES } from "@/lib/site";

export const metadata: Metadata = {
  title: "Services: Renovation, Kitchen & Bath, Additions, Flips",
  description:
    "Full home renovation, kitchen and bath remodeling, additions, and whole-home flips in Palm Beach County. Design-build delivery from permits to punch list.",
  alternates: { canonical: "/services/" },
};

const DETAILS: Record<string, string[]> = {
  "full-renovation": [
    "Architectural design and space planning",
    "Permitting and HOA coordination across Palm Beach County",
    "Structural work, impact windows, roofing, and systems",
    "Finish selection with our design library of stone, tile, and millwork",
  ],
  "kitchen-bath": [
    "Custom cabinetry and millwork, built to the space",
    "Natural stone and porcelain fabrication",
    "Fixture and appliance packages at trade pricing",
    "Typical timeline: 8–14 weeks from demo to reveal",
  ],
  additions: [
    "Primary-suite and guest-wing additions",
    "Outdoor kitchens, loggias, and pool structures",
    "Florida Building Code and wind-load engineering included",
    "Seamless matching of existing rooflines and finishes",
  ],
  "whole-home-flips": [
    "We buy tired properties in great locations, direct and fee-free",
    "Investor partnerships with transparent budgets and draws",
    "In-house design standard that consistently beats appraisal",
    "Sold-property track record available on request",
  ],
};

export default function ServicesPage() {
  return (
    <>
      <section className="border-b border-line bg-parchment py-20">
        <div className="container-luxe">
          <p className="eyebrow mb-3">Services</p>
          <h1 className="font-display text-4xl sm:text-5xl">
            Design-build, delivered end to end
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
            One team owns your project from first sketch to final walkthrough.
            No handoffs between designer, contractor, and permit runner, and
            no surprises in the budget.
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="container-luxe space-y-16">
          {SERVICES.map((service, index) => (
            <article
              key={service.slug}
              id={service.slug}
              className="grid gap-8 border-b border-line pb-16 last:border-b-0 last:pb-0 lg:grid-cols-[1fr,2fr]"
            >
              <div>
                <p className="font-display text-5xl text-accent/50">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h2 className="mt-3 font-display text-3xl">{service.title}</h2>
              </div>
              <div>
                <p className="text-sm leading-relaxed text-ink-soft sm:text-base">
                  {service.blurb}
                </p>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {(DETAILS[service.slug] ?? []).map((item) => (
                    <li
                      key={item}
                      className="flex gap-3 text-sm leading-relaxed text-ink"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-accent" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}

          <div className="border border-accent/40 bg-accent-soft/30 p-10 text-center">
            <h2 className="font-display text-2xl sm:text-3xl">
              Not sure which path fits?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ink-soft">
              Start with a consultation. We'll walk the property, talk budget
              honestly, and tell you if a project isn't worth doing.
            </p>
            <Link href="/contact/" className="btn-primary mt-6">
              Request a Consultation
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
