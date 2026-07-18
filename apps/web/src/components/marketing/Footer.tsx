import Link from "next/link";
import { BRAND, NAV_LINKS } from "@/lib/site";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-ink text-cream">
      <div className="container-luxe grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-display text-2xl">
            East Coast <span className="italic text-accent">Creations</span>
          </p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/60">
            {BRAND.tagline}. Design-build renovation and remodeling, executed
            to an uncompromising standard.
          </p>
        </div>

        <div>
          <p className="eyebrow mb-5">Explore</p>
          <ul className="space-y-3 text-sm text-cream/70">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-accent">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="eyebrow mb-5">Service Area</p>
          <ul className="space-y-3 text-sm text-cream/70">
            {BRAND.areaServed.map((city) => (
              <li key={city}>{city}, FL</li>
            ))}
          </ul>
        </div>

        <div>
          <p className="eyebrow mb-5">Contact</p>
          <ul className="space-y-3 text-sm text-cream/70">
            <li>
              <a href={`tel:${BRAND.phone}`} className="hover:text-accent">
                {BRAND.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${BRAND.email}`} className="hover:text-accent">
                {BRAND.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="container-luxe flex flex-col items-start justify-between gap-2 py-6 text-xs text-cream/40 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {BRAND.legalName}. All rights reserved.
          </p>
          <Link href="/app/" className="hover:text-accent">
            Team Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
