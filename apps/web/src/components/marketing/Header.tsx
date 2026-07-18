"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import clsx from "clsx";
import { NAV_LINKS, BRAND } from "@/lib/site";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-cream/90 backdrop-blur">
      <div className="container-luxe flex h-20 items-center justify-between">
        <Link href="/" aria-label={`${BRAND.name} home`}>
          {/* Master logo is white artwork; recolor to ink for the light header. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt={BRAND.name}
            className="h-12 w-auto [filter:brightness(0)] sm:h-14"
          />
        </Link>

        <nav className="hidden items-center gap-10 md:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => {
            const active = pathname.startsWith(link.href.replace(/\/$/, ""));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={clsx(
                  "text-xs font-semibold uppercase tracking-luxe transition-colors",
                  active ? "text-accent" : "text-ink-soft hover:text-ink",
                )}
              >
                {link.label}
              </Link>
            );
          })}
          <Link href="/schedule/" className="btn-primary !px-5 !py-2.5">
            Schedule
          </Link>
        </nav>

        <button
          type="button"
          className="p-2 md:hidden"
          aria-expanded={open}
          aria-label="Toggle navigation"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="block h-px w-6 bg-ink" />
          <span className="mt-1.5 block h-px w-6 bg-ink" />
          <span className="mt-1.5 block h-px w-6 bg-ink" />
        </button>
      </div>

      {open && (
        <nav
          className="border-t border-line bg-cream md:hidden"
          aria-label="Mobile"
        >
          <div className="container-luxe flex flex-col gap-1 py-4">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="py-3 text-sm font-semibold uppercase tracking-luxe text-ink-soft"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
