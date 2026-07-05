// stripe-webhook — verifies Stripe signatures and upserts payment state into
// the payments table. Also converts payment-plan subscriptions into a
// subscription schedule with a fixed iteration count so plans end
// automatically after the agreed number of installments.
//
// Configure in Stripe Dashboard → Developers → Webhooks:
//   URL:    https://<project-ref>.supabase.co/functions/v1/stripe-webhook
//   Events: checkout.session.completed, checkout.session.expired,
//           invoice.paid, invoice.payment_failed,
//           customer.subscription.deleted, charge.refunded
//
// Secrets: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET

import Stripe from "npm:stripe@14.25.0";
import { createClient } from "npm:@supabase/supabase-js@2";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") ?? "", {
  apiVersion: "2023-10-16",
  httpClient: Stripe.createFetchHttpClient(),
});
const cryptoProvider = Stripe.createSubtleCryptoProvider();

const admin = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
);

/** For plan checkouts: cap the subscription at `months` iterations. */
async function applyFixedIterations(subscriptionId: string, months: number) {
  const schedule = await stripe.subscriptionSchedules.create({
    from_subscription: subscriptionId,
  });
  const phase = schedule.phases[0];
  await stripe.subscriptionSchedules.update(schedule.id, {
    end_behavior: "cancel",
    phases: [
      {
        items: phase.items.map((item) => ({
          price: typeof item.price === "string" ? item.price : item.price.id,
          quantity: item.quantity ?? 1,
        })),
        iterations: months,
        start_date: phase.start_date,
      },
    ],
  });
}

Deno.serve(async (req) => {
  const signature = req.headers.get("stripe-signature");
  if (!signature) return new Response("Missing signature", { status: 400 });

  const body = await req.text();
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(
      body,
      signature,
      Deno.env.get("STRIPE_WEBHOOK_SECRET") ?? "",
      undefined,
      cryptoProvider,
    );
  } catch (err) {
    console.error("Signature verification failed", err);
    return new Response("Invalid signature", { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const subscriptionId =
          typeof session.subscription === "string" ? session.subscription : null;
        const paymentIntentId =
          typeof session.payment_intent === "string" ? session.payment_intent : null;

        await admin
          .from("payments")
          .upsert(
            {
              stripe_session_id: session.id,
              stripe_payment_intent_id: paymentIntentId,
              stripe_subscription_id: subscriptionId,
              stripe_customer_id:
                typeof session.customer === "string" ? session.customer : null,
              amount_cents: session.amount_total ?? 0,
              currency: session.currency ?? "usd",
              lead_id: session.metadata?.lead_id || null,
              property_id: session.metadata?.property_id || null,
              status: session.mode === "subscription" ? "active" : "succeeded",
            },
            { onConflict: "stripe_session_id" },
          );

        const months = Number(session.metadata?.months ?? 0);
        if (session.mode === "subscription" && subscriptionId && months >= 2) {
          await applyFixedIterations(subscriptionId, months);
        }
        break;
      }

      case "checkout.session.expired": {
        const session = event.data.object as Stripe.Checkout.Session;
        await admin
          .from("payments")
          .update({ status: "canceled" })
          .eq("stripe_session_id", session.id);
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        const subId =
          typeof invoice.subscription === "string" ? invoice.subscription : null;
        if (subId) {
          await admin
            .from("payments")
            .update({ status: "failed" })
            .eq("stripe_subscription_id", subId);
        }
        break;
      }

      case "invoice.paid": {
        const invoice = event.data.object as Stripe.Invoice;
        const subId =
          typeof invoice.subscription === "string" ? invoice.subscription : null;
        if (subId) {
          await admin
            .from("payments")
            .update({ status: "active" })
            .eq("stripe_subscription_id", subId);
        }
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        // Fixed-iteration schedules end via cancellation; that is success.
        await admin
          .from("payments")
          .update({ status: "succeeded" })
          .eq("stripe_subscription_id", subscription.id);
        break;
      }

      case "charge.refunded": {
        const charge = event.data.object as Stripe.Charge;
        const piId =
          typeof charge.payment_intent === "string" ? charge.payment_intent : null;
        if (piId) {
          await admin
            .from("payments")
            .update({ status: "refunded" })
            .eq("stripe_payment_intent_id", piId);
        }
        break;
      }

      default:
        // Unhandled event types are acknowledged so Stripe stops retrying.
        break;
    }
  } catch (err) {
    console.error(`Error handling ${event.type}`, err);
    return new Response("Handler error", { status: 500 });
  }

  return new Response(JSON.stringify({ received: true }), {
    headers: { "Content-Type": "application/json" },
  });
});
