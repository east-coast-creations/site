import type { Metadata } from "next";
import { BRAND } from "@/lib/site";
import { LeadForm } from "@/components/marketing/LeadForm";

export const metadata: Metadata = {
  title: "Contact — Request a Consultation",
  description:
    "Request a renovation consultation in Palm Beach County. East Coast Creations serves West Palm Beach, Jupiter, Boca Raton, Delray Beach, and Palm Beach Gardens.",
  alternates: { canonical: "/contact/" },
};

export default function ContactPage() {
  return (
    <>
      <section className="border-b border-line bg-parchment py-20">
        <div className="container-luxe">
          <p className="eyebrow mb-3">Contact</p>
          <h1 className="font-display text-4xl sm:text-5xl">
            Request a consultation
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
            Share a few details about your project and we'll respond within one
            business day — usually sooner.
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="container-luxe grid gap-14 lg:grid-cols-[2fr,3fr]">
          <div>
            <div className="space-y-8">
              <div>
                <p className="eyebrow mb-2">Phone</p>
                <p className="font-display text-xl">{BRAND.phone}</p>
              </div>
              <div>
                <p className="eyebrow mb-2">Email</p>
                <p className="font-display text-xl">{BRAND.email}</p>
              </div>
              <div>
                <p className="eyebrow mb-2">Service Area</p>
                <p className="text-sm leading-relaxed text-ink-soft">
                  {BRAND.areaServed.join(" · ")} — and neighboring Palm Beach
                  County communities.
                </p>
              </div>
              <div className="border border-line bg-parchment p-6 text-sm leading-relaxed text-ink-soft">
                Selling a tired property? We buy directly — no listing fees, no
                staging, close on your timeline. Mention the address in your
                message.
              </div>
            </div>
          </div>
          <LeadForm source="website-contact" />
        </div>
      </section>
    </>
  );
}
