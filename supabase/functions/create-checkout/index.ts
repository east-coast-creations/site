// create-checkout — generates a Stripe Checkout session for either a one-time
// deposit or a fixed-length monthly payment plan, on behalf of an internal
// (allowlisted) user. Returns { url } to copy/send to the client.
//
// Payment plans use Checkout subscription mode; the stripe-webhook function
// converts the resulting subscription into a subscription schedule with a
// fixed iteration count so it cancels automatically after the last payment.
//
// Secrets (supabase secrets set):
//   STRIPE_SECRET_KEY   sk_live_... / sk_test_...
//   SITE_URL            https://www.example.com (for success/cancel redirects)
// SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are injected automatically.

import Stripe from "npm:stripe@14.25.0";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders, json } from "../_shared/cors.ts";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") ?? "", {
  apiVersion: "2023-10-16",
  httpClient: Stripe.createFetchHttpClient(),
});

const admin = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
);

interface CheckoutRequest {
  kind: "deposit" | "plan";
  amount_cents: number; // deposit total, or per-installment amount for plans
  months?: number; // required for plans, 2–24
  description: string;
  customer_email?: string;
  lead_id?: string;
  property_id?: string;
}

function validate(body: unknown): { ok: true; data: CheckoutRequest } | { ok: false; error: string } {
  const b = body as Partial<CheckoutRequest>;
  if (b.kind !== "deposit" && b.kind !== "plan") {
    return { ok: false, error: "kind must be 'deposit' or 'plan'" };
  }
  if (!Number.isInteger(b.amount_cents) || (b.amount_cents as number) < 100) {
    return { ok: false, error: "amount_cents must be an integer >= 100" };
  }
  if (b.kind === "plan") {
    if (!Number.isInteger(b.months) || (b.months as number) < 2 || (b.months as number) > 24) {
      return { ok: false, error: "months must be an integer between 2 and 24 for plans" };
    }
  }
  if (typeof b.description !== "string" || b.description.trim().length === 0) {
    return { ok: false, error: "description is required" };
  }
  return { ok: true, data: b as CheckoutRequest };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  try {
    // --- authn + allowlist authz ------------------------------------------
    const token = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
    const { data: userData, error: userError } = await admin.auth.getUser(token);
    const email = userData?.user?.email?.toLowerCase();
    if (userError || !email) {
      return json({ error: "Unauthorized" }, 401);
    }
    const { data: appUser } = await admin
      .from("app_users")
      .select("id")
      .eq("email", email)
      .maybeSingle();
    if (!appUser) {
      return json({ error: "Forbidden: not an internal user" }, 403);
    }

    // --- input --------------------------------------------------------------
    const parsed = validate(await req.json());
    if (!parsed.ok) return json({ error: parsed.error }, 400);
    const { kind, amount_cents, months, description, customer_email, lead_id, property_id } =
      parsed.data;

    const siteUrl = (Deno.env.get("SITE_URL") ?? "http://localhost:3000").replace(/\/$/, "");
    const metadata: Record<string, string> = { kind };
    if (lead_id) metadata.lead_id = lead_id;
    if (property_id) metadata.property_id = property_id;
    if (kind === "plan") metadata.months = String(months);

    // --- create the Checkout session ---------------------------------------
    let session: Stripe.Checkout.Session;
    if (kind === "deposit") {
      session = await stripe.checkout.sessions.create({
        mode: "payment",
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: "usd",
              unit_amount: amount_cents,
              product_data: { name: description },
            },
          },
        ],
        customer_email: customer_email || undefined,
        metadata,
        success_url: `${siteUrl}/payment/success/`,
        cancel_url: `${siteUrl}/payment/canceled/`,
      });
    } else {
      session = await stripe.checkout.sessions.create({
        mode: "subscription",
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: "usd",
              unit_amount: amount_cents,
              recurring: { interval: "month" },
              product_data: { name: `${description} (${months} monthly payments)` },
            },
          },
        ],
        customer_email: customer_email || undefined,
        metadata,
        subscription_data: { metadata },
        success_url: `${siteUrl}/payment/success/`,
        cancel_url: `${siteUrl}/payment/canceled/`,
      });
    }

    // --- record pending payment ---------------------------------------------
    const { error: insertError } = await admin.from("payments").insert({
      stripe_session_id: session.id,
      lead_id: lead_id ?? null,
      property_id: property_id ?? null,
      amount_cents,
      currency: "usd",
      plan_terms: kind === "plan" ? `${months} monthly installments` : "one-time deposit",
      status: "pending",
      description,
    });
    if (insertError) {
      console.error("payments insert failed", insertError);
    }

    return json({ url: session.url, session_id: session.id });
  } catch (err) {
    console.error("create-checkout error", err);
    const message = err instanceof Error ? err.message : "Unexpected error";
    return json({ error: message }, 500);
  }
});
