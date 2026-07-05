"use client";

import { useState } from "react";
import { supabase, supabaseConfigured, functionsUrl } from "@/lib/supabase";
import {
  leadSchema,
  fieldErrors,
  PROJECT_TYPES,
  BUDGET_RANGES,
} from "@/lib/schemas";

type FormState = "idle" | "submitting" | "success" | "error";

export function LeadForm({ source = "website" }: { source?: string }) {
  const [state, setState] = useState<FormState>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const raw = Object.fromEntries(new FormData(form).entries());

    const parsed = leadSchema.safeParse(raw);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setServerError(null);
    setState("submitting");

    const lead = {
      source,
      name: parsed.data.name,
      email: parsed.data.email || null,
      phone: parsed.data.phone || null,
      city: parsed.data.city || null,
      project_type: parsed.data.project_type,
      budget_range: parsed.data.budget_range,
      message: parsed.data.message || null,
    };

    // Demo mode (no backend configured): accept the submission locally so the
    // full flow can be reviewed. Nothing is stored.
    if (!supabaseConfigured) {
      console.info("[demo mode] lead captured locally:", lead);
      form.reset();
      setState("success");
      return;
    }

    const { error } = await supabase.from("leads").insert(lead);
    if (error) {
      setServerError(
        "Something went wrong sending your request. Please call us instead.",
      );
      setState("error");
      return;
    }

    // Fire the email notification; the lead is already saved, so a
    // notification failure should not surface as a user-facing error.
    try {
      await fetch(`${functionsUrl}/notify-lead`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lead),
      });
    } catch {
      // non-fatal
    }

    form.reset();
    setState("success");
  }

  if (state === "success") {
    return (
      <div className="border border-accent/40 bg-accent-soft/40 p-10 text-center">
        <p className="font-display text-2xl">Thank you.</p>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          Your consultation request has been received. A member of our team
          will reach out within one business day.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {/* Honeypot field — hidden from humans, dropped by validation if filled */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="company_website">Company website</label>
        <input id="company_website" name="company_website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="lead-name">
            Name *
          </label>
          <input
            id="lead-name"
            name="name"
            className="field-input"
            autoComplete="name"
            placeholder="Your full name"
          />
          {errors.name && <p className="field-error">{errors.name}</p>}
        </div>
        <div>
          <label className="field-label" htmlFor="lead-city">
            City
          </label>
          <input
            id="lead-city"
            name="city"
            className="field-input"
            placeholder="West Palm Beach"
          />
        </div>
        <div>
          <label className="field-label" htmlFor="lead-email">
            Email
          </label>
          <input
            id="lead-email"
            name="email"
            type="email"
            className="field-input"
            autoComplete="email"
            placeholder="you@example.com"
          />
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>
        <div>
          <label className="field-label" htmlFor="lead-phone">
            Phone
          </label>
          <input
            id="lead-phone"
            name="phone"
            type="tel"
            className="field-input"
            autoComplete="tel"
            placeholder="(561) 555-0100"
          />
          {errors.phone && <p className="field-error">{errors.phone}</p>}
        </div>
        <div>
          <label className="field-label" htmlFor="lead-type">
            Project Type *
          </label>
          <select id="lead-type" name="project_type" className="field-input">
            {PROJECT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="lead-budget">
            Budget Range *
          </label>
          <select id="lead-budget" name="budget_range" className="field-input">
            {BUDGET_RANGES.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="field-label" htmlFor="lead-message">
          Tell us about your project
        </label>
        <textarea
          id="lead-message"
          name="message"
          rows={4}
          className="field-input"
          placeholder="Scope, timeline, and anything else we should know."
        />
        {errors.message && <p className="field-error">{errors.message}</p>}
      </div>

      {serverError && (
        <p className="border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {serverError}
        </p>
      )}

      <button
        type="submit"
        className="btn-primary w-full sm:w-auto"
        disabled={state === "submitting"}
      >
        {state === "submitting" ? "Sending…" : "Request Consultation"}
      </button>
    </form>
  );
}
