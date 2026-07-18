import type { Metadata } from "next";
import { PortfolioGallery } from "@/components/marketing/PortfolioGallery";

export const metadata: Metadata = {
  title: "Portfolio of Luxury Renovations & Finished Work",
  description:
    "Finished luxury renovation work and design concepts across Palm Beach County: West Palm Beach, Jupiter, Boca Raton, Delray Beach, and Palm Beach Gardens.",
  alternates: { canonical: "/portfolio/" },
};

export default function PortfolioPage() {
  return (
    <>
      <section className="border-b border-line bg-parchment py-20">
        <div className="container-luxe">
          <p className="eyebrow mb-3">Portfolio</p>
          <h1 className="font-display text-4xl sm:text-5xl">
            The finished work
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
            We only show the after. Every project below is tagged with its true
            status. Renderings and design concepts are marked as such, and the
            badge switches to Completed when the real photography replaces them.
          </p>
        </div>
      </section>
      <section className="py-16 sm:py-24">
        <div className="container-luxe">
          <PortfolioGallery />
        </div>
      </section>
    </>
  );
}
