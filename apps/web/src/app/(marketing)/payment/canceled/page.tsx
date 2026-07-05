import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/site";

export const metadata: Metadata = {
  title: "Payment Canceled",
  robots: { index: false },
};

export default function PaymentCanceledPage() {
  return (
    <section className="py-32">
      <div className="container-luxe max-w-xl text-center">
        <p className="eyebrow mb-4">Payment Canceled</p>
        <h1 className="font-display text-4xl">No charge was made.</h1>
        <p className="mt-5 text-sm leading-relaxed text-ink-soft">
          Your checkout was canceled and nothing was billed. If you ran into an
          issue or have questions about your payment plan, we're happy to help
          at {BRAND.phone}.
        </p>
        <Link href="/" className="btn-secondary mt-8">
          Return Home
        </Link>
      </div>
    </section>
  );
}
