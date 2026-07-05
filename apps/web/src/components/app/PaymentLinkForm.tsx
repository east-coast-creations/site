"use client";

import { useState } from "react";
import { supabase, functionsUrl } from "@/lib/supabase";
import { paymentLinkSchema, fieldErrors } from "@/lib/schemas";

/**
 * Modal used from a lead or property record to generate a Stripe Checkout
 * link (deposit or fixed-length monthly plan) via the create-checkout edge
 * function, then copy it for the client.
 */
export function PaymentLinkForm({
  title,
  leadId,
  propertyId,
  defaultEmail = "",
  onClose,
}: {
  title: string;
  leadId?: string;
  propertyId?: string;
  defaultEmail?: string;
  onClose: () => void;
}) {
  const [kind, setKind] = useState<"deposit" | "plan">("deposit");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "creating" | "done">("idle");
  const [serverError, setServerError] = useState<string | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const raw = Object.fromEntries(new FormData(event.currentTarget).entries());
    const parsed = paymentLinkSchema.safeParse({ ...raw, kind });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setServerError(null);
    setState("creating");

    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token;
    if (!token) {
      setServerError("Your session expired — sign in again.");
      setState("idle");
      return;
    }

    try {
      const response = await fetch(`${functionsUrl}/create-checkout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          kind,
          amount_cents: Math.round(parsed.data.amount * 100),
          months: kind === "plan" ? parsed.data.months : undefined,
          description: parsed.data.description,
          customer_email: parsed.data.customer_email || undefined,
          lead_id: leadId,
          property_id: propertyId,
        }),
      });
      const body = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !body.url) {
        setServerError(body.error ?? "Stripe rejected the request.");
        setState("idle");
        return;
      }
      setUrl(body.url);
      setState("done");
    } catch {
      setServerError("Couldn't reach the payments service. Try again.");
      setState("idle");
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-lg border border-line bg-cream p-8">
        <div className="mb-6 flex items-start justify-between gap-4">
          <h2 className="font-display text-xl">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-xl leading-none text-ink-soft hover:text-ink"
          >
            ×
          </button>
        </div>

        {state === "done" && url ? (
          <div className="space-y-4">
            <p className="text-sm text-ink-soft">
              Checkout link created. Send it to the client — it opens a secure
              Stripe-hosted page.
            </p>
            <div className="break-all border border-line bg-white p-3 text-xs">{url}</div>
            <div className="flex gap-3">
              <button
                type="button"
                className="btn-primary"
                onClick={async () => {
                  await navigator.clipboard.writeText(url);
                  setCopied(true);
                }}
              >
                {copied ? "Copied ✓" : "Copy link"}
              </button>
              <button type="button" className="btn-secondary" onClick={onClose}>
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="flex gap-2" role="group" aria-label="Payment type">
              {(
                [
                  ["deposit", "One-time deposit"],
                  ["plan", "Payment plan"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setKind(value)}
                  className={
                    kind === value
                      ? "border border-ink bg-ink px-4 py-2 text-xs font-semibold uppercase tracking-wider text-cream"
                      : "border border-line px-4 py-2 text-xs font-semibold uppercase tracking-wider text-ink-soft hover:border-accent"
                  }
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="field-label" htmlFor="pl-amount">
                  {kind === "plan" ? "Amount per month (USD)" : "Amount (USD)"}
                </label>
                <input
                  id="pl-amount"
                  name="amount"
                  type="number"
                  min="1"
                  step="0.01"
                  className="field-input"
                  placeholder="5000"
                />
                {errors.amount && <p className="field-error">{errors.amount}</p>}
              </div>
              {kind === "plan" && (
                <div>
                  <label className="field-label" htmlFor="pl-months">
                    Number of months
                  </label>
                  <input
                    id="pl-months"
                    name="months"
                    type="number"
                    min="2"
                    max="24"
                    className="field-input"
                    placeholder="6"
                  />
                  {errors.months && <p className="field-error">{errors.months}</p>}
                </div>
              )}
            </div>

            <div>
              <label className="field-label" htmlFor="pl-description">
                Description (appears on the Stripe page)
              </label>
              <input
                id="pl-description"
                name="description"
                className="field-input"
                placeholder="Design deposit — 214 Flamingo Drive"
              />
              {errors.description && <p className="field-error">{errors.description}</p>}
            </div>

            <div>
              <label className="field-label" htmlFor="pl-email">
                Client email (optional, prefills checkout)
              </label>
              <input
                id="pl-email"
                name="customer_email"
                type="email"
                className="field-input"
                defaultValue={defaultEmail}
              />
              {errors.customer_email && (
                <p className="field-error">{errors.customer_email}</p>
              )}
            </div>

            {serverError && (
              <p className="border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {serverError}
              </p>
            )}

            <button type="submit" className="btn-primary w-full" disabled={state === "creating"}>
              {state === "creating" ? "Creating link…" : "Create Stripe link"}
            </button>
            {kind === "plan" && (
              <p className="text-xs leading-relaxed text-ink-soft">
                Plans bill monthly and cancel automatically after the final
                installment (handled by the Stripe webhook).
              </p>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
