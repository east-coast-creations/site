// notify-lead — called by the public site right after a lead row is inserted.
// Emails the team a formatted summary of the new contact request.
//
// Delivery uses FormSubmit (https://formsubmit.co), which needs no API key or
// domain verification: the first request triggers a one-time "Activate Form"
// email to LEAD_NOTIFY_EMAIL; after that link is clicked, all submissions are
// delivered. Sending server-side keeps the destination address out of the
// public site bundle. A web Origin header is required by FormSubmit.
//
// Secrets:
//   LEAD_NOTIFY_EMAIL   where notifications go, e.g. rwrossgroup@gmail.com
//   LEAD_FORM_ORIGIN    optional; the site origin sent to FormSubmit
//                       (defaults to https://rickrossw.github.io)

import { corsHeaders, json } from "../_shared/cors.ts";

interface LeadPayload {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  preferred_contact_time?: string;
  source?: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  try {
    const payload = (await req.json()) as Partial<LeadPayload>;
    if (typeof payload.name !== "string" || payload.name.trim().length === 0) {
      return json({ error: "name is required" }, 400);
    }
    if (!payload.email && !payload.phone) {
      return json({ error: "email or phone is required" }, 400);
    }

    const to = Deno.env.get("LEAD_NOTIFY_EMAIL");
    if (!to) {
      console.warn("notify-lead: LEAD_NOTIFY_EMAIL not set; skipping email");
      return json({ ok: true, emailed: false });
    }
    const origin =
      Deno.env.get("LEAD_FORM_ORIGIN") ?? "https://rickrossw.github.io";

    const response = await fetch(
      `https://formsubmit.co/ajax/${encodeURIComponent(to)}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Origin: origin,
          Referer: `${origin}/`,
        },
        body: JSON.stringify({
          _subject: `New contact request: ${payload.name}`,
          _template: "table",
          _captcha: "false",
          Name: payload.name,
          Phone: payload.phone ?? "",
          Email: payload.email ?? "",
          Address: payload.address ?? "",
          "Preferred time": payload.preferred_contact_time ?? "",
          Source: payload.source ?? "website",
        }),
      },
    );

    if (!response.ok) {
      console.error("FormSubmit error", await response.text());
      return json({ ok: true, emailed: false });
    }
    return json({ ok: true, emailed: true });
  } catch (err) {
    console.error("notify-lead error", err);
    return json({ error: "Unexpected error" }, 500);
  }
});
