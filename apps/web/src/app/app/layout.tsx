"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { supabase, supabaseConfigured } from "@/lib/supabase";
import { useSession } from "@/lib/useSession";
import { Spinner } from "@/components/app/ui";

const APP_NAV = [
  { href: "/app/", label: "Dashboard" },
  { href: "/app/leads/", label: "Leads" },
  { href: "/app/properties/", label: "Properties" },
  { href: "/app/contacts/", label: "Contacts" },
  { href: "/app/photos/", label: "Photos" },
] as const;

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { loading, session, appUser } = useSession();
  const isLoginPage = pathname.includes("/app/login");

  if (!supabaseConfigured) {
    return (
      <main className="flex flex-1 items-center justify-center p-8">
        <div className="max-w-md border border-line bg-white/70 p-10 text-center">
          <p className="font-display text-2xl">Backend not connected</p>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            The internal app requires a Supabase project. Add{" "}
            <code className="text-xs">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code className="text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to{" "}
            <code className="text-xs">apps/web/.env.local</code> — see{" "}
            <code className="text-xs">docs/setup.md</code>. The public site
            works without it.
          </p>
          <Link href="/" className="btn-secondary mt-6">
            Back to Site
          </Link>
        </div>
      </main>
    );
  }

  if (isLoginPage) {
    return <main className="flex-1">{children}</main>;
  }

  if (loading) {
    return <Spinner label="Checking your session…" />;
  }

  if (!session) {
    return (
      <main className="flex flex-1 items-center justify-center p-8">
        <div className="max-w-md border border-line bg-white/70 p-10 text-center">
          <p className="font-display text-2xl">Team access only</p>
          <p className="mt-3 text-sm text-ink-soft">
            Sign in with your invited email to access the internal app.
          </p>
          <Link href="/app/login/" className="btn-primary mt-6">
            Sign In
          </Link>
        </div>
      </main>
    );
  }

  if (!appUser) {
    return (
      <main className="flex flex-1 items-center justify-center p-8">
        <div className="max-w-md border border-line bg-white/70 p-10 text-center">
          <p className="font-display text-2xl">Not authorized</p>
          <p className="mt-3 text-sm text-ink-soft">
            {session.user.email} isn't on the team allowlist. Ask an admin to
            invite you, then sign in again.
          </p>
          <button
            type="button"
            className="btn-secondary mt-6"
            onClick={() => void supabase.auth.signOut()}
          >
            Sign Out
          </button>
        </div>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen flex-1 flex-col">
      <header className="border-b border-line bg-ink text-cream">
        <div className="mx-auto flex h-16 w-full max-w-[96rem] items-center justify-between gap-6 px-6">
          <Link href="/app/" className="font-display text-lg">
            ECC <span className="italic text-accent">Internal</span>
          </Link>
          <nav className="flex items-center gap-1 overflow-x-auto" aria-label="App">
            {APP_NAV.map((item) => {
              const active =
                item.href === "/app/"
                  ? pathname === "/app" || pathname === "/app/"
                  : pathname.startsWith(item.href.replace(/\/$/, ""));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={clsx(
                    "whitespace-nowrap px-3 py-2 text-xs font-semibold uppercase tracking-wider transition-colors",
                    active ? "text-accent" : "text-cream/60 hover:text-cream",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="hidden items-center gap-4 sm:flex">
            <span className="text-xs text-cream/50">
              {appUser.full_name ?? appUser.email} · {appUser.role}
            </span>
            <button
              type="button"
              className="text-xs uppercase tracking-wider text-cream/60 hover:text-accent"
              onClick={() => void supabase.auth.signOut()}
            >
              Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[96rem] flex-1 px-6 py-8">
        {children}
      </main>
    </div>
  );
}
