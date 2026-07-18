import { z } from "zod";

export const PROJECT_TYPES = [
  "Full Renovation",
  "Kitchen & Bath",
  "Addition",
  "Whole-Home Flip",
  "Flip Partnership",
  "Other",
] as const;

export const BUDGET_RANGES = [
  "Under $50k",
  "$50k–$100k",
  "$100k–$250k",
  "$250k+",
  "Not sure yet",
] as const;

export const CONTACT_TIMES = [
  "Morning (8am to 12pm)",
  "Afternoon (12pm to 5pm)",
  "Evening (5pm to 8pm)",
  "Anytime",
] as const;

export const leadSchema = z
  .object({
    name: z.string().trim().min(2, "Please enter your name"),
    phone: z
      .string()
      .trim()
      .regex(/^[\d\s()+.-]{7,20}$/, "Please enter a valid phone number")
      .or(z.literal(""))
      .optional(),
    email: z
      .string()
      .trim()
      .email("Please enter a valid email")
      .or(z.literal(""))
      .optional(),
    address: z.string().trim().max(200, "Address is too long").optional(),
    preferred_contact_time: z
      .enum(CONTACT_TIMES)
      .or(z.literal(""))
      .optional(),
    // Honeypot: must stay empty. Bots that fill it are silently dropped.
    company_website: z.literal("").or(z.undefined()),
  })
  .refine((data) => Boolean(data.email) || Boolean(data.phone), {
    message: "Please provide an email or phone number",
    path: ["email"],
  });

export type LeadInput = z.infer<typeof leadSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid work email"),
});

export const paymentLinkSchema = z
  .object({
    kind: z.enum(["deposit", "plan"]),
    amount: z.coerce
      .number()
      .positive("Enter an amount")
      .max(500000, "Amount too large"),
    months: z.coerce.number().int().min(2).max(24).optional(),
    description: z.string().trim().min(3, "Describe what this payment is for"),
    customer_email: z
      .string()
      .trim()
      .email("Enter a valid email")
      .or(z.literal(""))
      .optional(),
  })
  .refine((d) => d.kind === "deposit" || typeof d.months === "number", {
    message: "Choose the number of monthly installments",
    path: ["months"],
  });

export type PaymentLinkInput = z.infer<typeof paymentLinkSchema>;

/** Flatten Zod errors into { fieldName: firstMessage } for simple form UIs. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!(key in out)) out[key] = issue.message;
  }
  return out;
}
