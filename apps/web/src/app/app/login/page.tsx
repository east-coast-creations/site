"use client";

import Link from "next/link";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { loginSchema } from "@/lib/schemas";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const parsed = loginSchema.safeParse({ email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Enter a valid email");
      return;
    }
    setError(null);
    setState("sending");

    const { error: authError } = await supabase.auth.signInWithOtp({
      email: parsed.data.email,
      options: {
        // Static export — return the user to the internal app after the
        // magic link. Access is still gated by the app_users allowlist + RLS.
        emailRedirectTo: `${window.location.origin}${
          process.env.NEXT_PUBLIC_BASE_PATH ?? ""
        }/app/`,
        shouldCreateUser: true,
      },
    });

    if (authError) {
      setError(authError.message);
      setState("error");
      return;
    }
    setState("sent");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-parchment p-6">
      <div className="w-full max-w-md border border-line bg-cream p-10">
        <p className="font-display text-2xl">
          East Coast <span className="italic text-accent">Creations</span>
        </p>
        <p className="mt-1 text-xs font-semibold uppercase tracking-luxe text-ink-soft">
          Internal App
        </p>

        {state === "sent" ? (
          <div className="mt-8">
            <p className="font-display text-xl">Check your email.</p>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              We sent a magic sign-in link to <strong>{email}</strong>. Open it
              on this device to continue.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
            <div>
              <label className="field-label" htmlFor="login-email">
                Work email
              </label>
              <input
                id="login-email"
                type="email"
                className="field-input"
                placeholder="you@eastcoastcreations.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
              {error && <p className="field-error">{error}</p>}
            </div>
            <button
              type="submit"
              className="btn-primary w-full"
              disabled={state === "sending"}
            >
              {state === "sending" ? "Sending link…" : "Email me a magic link"}
            </button>
            <p className="text-xs leading-relaxed text-ink-soft">
              Access is limited to invited team emails. Signing in without an
              invite will not grant access to any data.
            </p>
          </form>
        )}

        <Link
          href="/"
          className="mt-8 block text-xs uppercase tracking-wider text-ink-soft hover:text-accent"
        >
          ← Back to site
        </Link>
      </div>
    </div>
  );
}
