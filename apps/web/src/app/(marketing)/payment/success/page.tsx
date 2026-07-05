import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/site";

export const metadata: Metadata = {
  title: "Payment Received",
  robots: { index: false },
};

export default function PaymentSuccessPage() {
  return (
    <section className="py-32">
      <div className="container-luxe max-w-xl text-center">
        <p className="eyebrow mb-4">Payment Received</p>
        <h1 className="font-display text-4xl">Thank you.</h1>
        <p className="mt-5 text-sm leading-relaxed text-ink-soft">
          Your payment has been processed securely by Stripe and a receipt is
          on its way to your email. Our team has been notified and will follow
          up with next steps.
        </p>
        <p className="mt-3 text-sm text-ink-soft">
          Questions? Call {BRAND.phone}.
        </p>
        <Link href="/" className="btn-secondary mt-8">
          Return Home
        </Link>
      </div>
    </section>
  );
}
