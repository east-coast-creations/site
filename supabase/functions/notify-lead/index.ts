// notify-lead — called by the public site right after a lead row is inserted.
// Sends an email notification to the team via Resend. Intentionally does NOT
// write to the database (the browser inserts through the anon-key RLS policy);
// it only needs secrets, which is why it lives in an edge function.
//
// Secrets:
//   RESEND_API_KEY      re_... (resend.com — free tier is fine)
//   LEAD_NOTIFY_EMAIL   where notifications go, e.g. leads@eastcoastcreations.com
//   LEAD_FROM_EMAIL     optional verified sender; defaults to onboarding@resend.dev

import { corsHeaders, json } from "../_shared/cors.ts";

interface LeadPayload {
  name: string;
  email?: string;
  phone?: string;
  city?: string;
  project_type?: string;
  budget_range?: string;
  message?: string;
  source?: string;
}

const esc = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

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

    const apiKey = Deno.env.get("RESEND_API_KEY");
    const to = Deno.env.get("LEAD_NOTIFY_EMAIL");
    if (!apiKey || !to) {
      // Not configured yet — succeed silently so the form still works.
      console.warn("notify-lead: RESEND_API_KEY / LEAD_NOTIFY_EMAIL not set; skipping email");
      return json({ ok: true, emailed: false });
    }

    const rows = (
      [
        ["Name", payload.name],
        ["Email", payload.email],
        ["Phone", payload.phone],
        ["City", payload.city],
        ["Project type", payload.project_type],
        ["Budget", payload.budget_range],
        ["Source", payload.source ?? "website"],
        ["Message", payload.message],
      ] as const
    )
      .filter(([, v]) => Boolean(v))
      .map(
        ([k, v]) =>
          `<tr><td style="padding:4px 12px 4px 0;color:#6b6257"><strong>${k}</strong></td><td style="padding:4px 0">${esc(String(v))}</td></tr>`,
      )
      .join("");

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: Deno.env.get("LEAD_FROM_EMAIL") ?? "East Coast Creations <onboarding@resend.dev>",
        to: [to],
        subject: `New lead: ${payload.name} — ${payload.project_type ?? "General inquiry"}`,
        html: `<h2 style="font-family:Georgia,serif">New website lead</h2><table style="font-family:Arial,sans-serif;font-size:14px">${rows}</table><p style="font-family:Arial,sans-serif;font-size:13px;color:#6b6257">Manage this lead in the internal app → Leads.</p>`,
      }),
    });

    if (!response.ok) {
      console.error("Resend error", await response.text());
      return json({ ok: true, emailed: false });
    }
    return json({ ok: true, emailed: true });
  } catch (err) {
    console.error("notify-lead error", err);
    return json({ error: "Unexpected error" }, 500);
  }
});
