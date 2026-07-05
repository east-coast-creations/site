import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/site";

export const metadata: Metadata = {
  title: "Make a Payment",
  description:
    "Pay a deposit or installment securely through Stripe. East Coast Creations never stores your card details.",
  alternates: { canonical: "/pay/" },
};

const STEPS = [
  {
    title: "Receive your secure link",
    copy: "Your project manager sends a personal payment link by email or text for your deposit or installment plan.",
  },
  {
    title: "Pay on Stripe's secure checkout",
    copy: "Card or bank payment on a Stripe-hosted page. We never see or store your card details.",
  },
  {
    title: "Get your receipt instantly",
    copy: "Stripe emails a receipt the moment payment completes, and our team is notified automatically.",
  },
] as const;

export default function PayPage() {
  return (
    <>
      <section className="border-b border-line bg-parchment py-20">
        <div className="container-luxe">
          <p className="eyebrow mb-3">Payments</p>
          <h1 className="font-display text-4xl sm:text-5xl">
            Payments, made simple.
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
            Deposits and payment plans are handled through Stripe, the same
            payment platform trusted by millions of businesses. One link, one
            click, done.
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="container-luxe">
          <div className="grid gap-8 sm:grid-cols-3">
            {STEPS.map((step, index) => (
              <div key={step.title} className="border border-line bg-white/60 p-8">
                <p className="font-display text-4xl text-accent/50">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h2 className="mt-4 font-display text-xl">{step.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                  {step.copy}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-16 grid gap-8 lg:grid-cols-2">
            <div className="border border-line bg-parchment p-10">
              <h2 className="font-display text-2xl">Need a payment link?</h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                If you're expecting a link and haven't received it, or you'd
                like to set up an installment plan, reach out and we'll send
                one within the hour during business hours.
              </p>
              <div className="mt-6 space-y-2 text-sm">
                <p className="font-display text-lg">{BRAND.phone}</p>
                <p className="text-ink-soft">{BRAND.email}</p>
              </div>
              <Link href="/contact/" className="btn-primary mt-8">
                Request a Link
              </Link>
            </div>

            <div className="border border-accent/40 bg-accent-soft/30 p-10">
              <h2 className="font-display text-2xl">Flexible payment plans</h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                Larger projects can be split into fixed monthly installments,
                agreed up front. Plans bill automatically each month and end on
                their own after the final payment. No surprises, no lingering
                subscriptions.
              </p>
              <ul className="mt-6 space-y-3 text-sm">
                {[
                  "Deposits from any device in under a minute",
                  "Monthly plans from 2 to 24 installments",
                  "Automatic receipts on every payment",
                ].map((item) => (
                  <li key={item} className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-accent" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
