import type { Metadata } from "next";
import { BRAND } from "@/lib/site";
import { LeadForm } from "@/components/marketing/LeadForm";

export const metadata: Metadata = {
  title: "Schedule a Consultation",
  description:
    "Schedule a renovation consultation in Palm Beach County. We walk the property, talk budget honestly, and follow up within one business day.",
  alternates: { canonical: "/schedule/" },
};

const STEPS = [
  {
    title: "Tell us about your home",
    copy: "Share the property, scope, and budget range. Two minutes, no obligation.",
  },
  {
    title: "We walk the property",
    copy: "A senior team member visits, measures, and listens to how you live.",
  },
  {
    title: "Receive an honest proposal",
    copy: "Clear scope, realistic budget, and a timeline we can stand behind. If a project isn't worth doing, we'll tell you.",
  },
] as const;

export default function SchedulePage() {
  return (
    <>
      <section className="border-b border-line bg-parchment py-20">
        <div className="container-luxe">
          <p className="eyebrow mb-3">Schedule</p>
          <h1 className="font-display text-4xl sm:text-5xl">
            Book your consultation
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
            Tell us a little about your project and we'll reach out within one
            business day to set a time that works. Prefer to talk now? Call{" "}
            {BRAND.phone}.
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="container-luxe grid gap-14 lg:grid-cols-[2fr,3fr]">
          <ol className="space-y-8">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-5">
                <span className="font-display text-4xl text-accent/50">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h2 className="font-display text-xl">{step.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                    {step.copy}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <LeadForm source="website-schedule" />
        </div>
      </section>
    </>
  );
}
