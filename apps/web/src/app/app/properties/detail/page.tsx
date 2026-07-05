"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { documentSignedUrl, photoUrl, isVideo } from "@/lib/storage";
import { formatCents, formatDate, formatUsd, labelize } from "@/lib/format";
import type {
  DocumentRow,
  Payment,
  Photo,
  Project,
  Property,
  PropertyContact,
  Transaction,
} from "@/lib/types";
import { Card, ErrorNote, Pill, Spinner } from "@/components/app/ui";
import { PaymentLinkForm } from "@/components/app/PaymentLinkForm";

interface Detail {
  property: Property;
  transactions: Transaction[];
  contacts: PropertyContact[];
  documents: DocumentRow[];
  payments: Payment[];
  projects: (Project & { photos: Photo[] })[];
}

function paymentTone(status: Payment["status"]) {
  if (status === "succeeded" || status === "active") return "green" as const;
  if (status === "failed" || status === "canceled") return "red" as const;
  return "neutral" as const;
}

function PropertyDetail() {
  const params = useSearchParams();
  const id = params.get("id");
  const [detail, setDetail] = useState<Detail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showPayment, setShowPayment] = useState(false);

  useEffect(() => {
    if (!id) {
      setError("No property selected.");
      return;
    }
    let cancelled = false;
    async function load(propertyId: string) {
      const [property, transactions, contacts, documents, payments, projects] =
        await Promise.all([
          supabase.from("properties").select("*").eq("id", propertyId).maybeSingle(),
          supabase
            .from("transactions")
            .select("*")
            .eq("property_id", propertyId)
            .order("closing_date", { ascending: false }),
          supabase
            .from("property_contacts")
            .select("*, contact:contacts(*)")
            .eq("property_id", propertyId),
          supabase.from("documents").select("*").eq("property_id", propertyId),
          supabase
            .from("payments")
            .select("*")
            .eq("property_id", propertyId)
            .order("created_at", { ascending: false }),
          supabase
            .from("projects")
            .select("*, photos(*)")
            .eq("property_id", propertyId),
        ]);
      if (cancelled) return;
      if (property.error || !property.data) {
        setError("Property not found (or you don't have access).");
        return;
      }
      setDetail({
        property: property.data as Property,
        transactions: (transactions.data as Transaction[]) ?? [],
        contacts: (contacts.data as PropertyContact[]) ?? [],
        documents: (documents.data as DocumentRow[]) ?? [],
        payments: (payments.data as Payment[]) ?? [],
        projects: (projects.data as Detail["projects"]) ?? [],
      });
    }
    void load(id);
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (error) return <ErrorNote message={error} />;
  if (!detail) return <Spinner label="Loading property…" />;

  const { property, transactions, contacts, documents, payments, projects } = detail;
  const photos = projects.flatMap((p) => p.photos);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/app/properties/"
          className="text-xs font-semibold uppercase tracking-wider text-ink-soft hover:text-accent"
        >
          ← All properties
        </Link>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl">{property.address}</h1>
            <p className="mt-1 text-sm text-ink-soft">
              {property.city}, FL
              {property.parcel_id ? ` · Parcel ${property.parcel_id}` : ""}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Pill tone="gold">{labelize(property.status)}</Pill>
            <button type="button" className="btn-primary !py-2.5" onClick={() => setShowPayment(true)}>
              Create Payment Link
            </button>
          </div>
        </div>
      </div>

      {/* Financial summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {(
          [
            ["Purchase", property.purchase_price],
            ["Target Sale", property.target_sale_price],
            ["ARV Estimate", property.arv_estimate],
            ["Reno Budget", property.renovation_budget],
            ["Actual Spend", property.actual_spend],
          ] as const
        ).map(([label, value]) => (
          <div key={label} className="border border-line bg-white/70 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-soft">
              {label}
            </p>
            <p className="mt-1 font-display text-xl">{formatUsd(value)}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Transactions">
          {transactions.length === 0 ? (
            <p className="py-4 text-sm text-ink-soft">No transactions recorded.</p>
          ) : (
            <ul className="divide-y divide-line">
              {transactions.map((tx) => (
                <li key={tx.id} className="py-3">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium">
                      {labelize(tx.type)} — {formatUsd(tx.price)}
                    </span>
                    <span className="text-xs text-ink-soft">{formatDate(tx.closing_date)}</span>
                  </div>
                  <p className="mt-1 text-xs text-ink-soft">
                    {[
                      tx.title_company && `Title: ${tx.title_company}`,
                      tx.lender && `Lender: ${tx.lender}`,
                      tx.commission !== null && `Commission: ${formatUsd(tx.commission)}`,
                    ]
                      .filter(Boolean)
                      .join(" · ") || "—"}
                  </p>
                  {tx.notes && <p className="mt-1 text-xs italic text-ink-soft">{tx.notes}</p>}
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Contacts">
          {contacts.length === 0 ? (
            <p className="py-4 text-sm text-ink-soft">No contacts linked.</p>
          ) : (
            <ul className="divide-y divide-line">
              {contacts.map((pc) => (
                <li key={pc.id} className="flex items-start justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-medium">{pc.contact?.name ?? "Unknown"}</p>
                    <p className="text-xs text-ink-soft">
                      {[pc.contact?.company, pc.contact?.phone, pc.contact?.email]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    {pc.notes && <p className="mt-1 text-xs italic text-ink-soft">{pc.notes}</p>}
                  </div>
                  <Pill>{labelize(pc.role)}</Pill>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Documents">
          {documents.length === 0 ? (
            <p className="py-4 text-sm text-ink-soft">
              No documents. Upload contracts, inspections, permits, and insurance
              to the private bucket via Supabase Studio or the photos workflow.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {documents.map((doc) => (
                <li key={doc.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-medium">{doc.title}</p>
                    <p className="text-xs text-ink-soft">{formatDate(doc.created_at)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Pill>{labelize(doc.kind)}</Pill>
                    <button
                      type="button"
                      className="text-xs font-semibold uppercase tracking-wider text-accent hover:text-ink"
                      onClick={async () => {
                        const url = await documentSignedUrl(doc.storage_path);
                        if (url) window.open(url, "_blank", "noopener");
                      }}
                    >
                      Open
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Payments">
          {payments.length === 0 ? (
            <p className="py-4 text-sm text-ink-soft">
              No payments yet. Use "Create Payment Link" to invoice a deposit or
              set up an installment plan.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {payments.map((payment) => (
                <li key={payment.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-medium">{formatCents(payment.amount_cents)}</p>
                    <p className="text-xs text-ink-soft">
                      {[payment.plan_terms, payment.description].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <Pill tone={paymentTone(payment.status)}>{labelize(payment.status)}</Pill>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card title={`Photos (${photos.length})`}>
        {photos.length === 0 ? (
          <p className="py-4 text-sm text-ink-soft">
            No photos linked. Tag uploads to this property's project on the{" "}
            <Link href="/app/photos/" className="text-accent">
              Photos
            </Link>{" "}
            page.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {photos.map((photo) => (
              <figure key={photo.id} className="relative aspect-square overflow-hidden bg-parchment">
                {isVideo(photo.storage_path) ? (
                  <video
                    src={photoUrl(photo.storage_path)}
                    className="h-full w-full object-cover"
                    muted
                    playsInline
                    controls
                    preload="metadata"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={photoUrl(photo.storage_path)}
                    alt={photo.alt_text ?? photo.room ?? "Project photo"}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                )}
                <figcaption className="absolute bottom-0 left-0 right-0 bg-ink/70 px-2 py-1 text-[10px] uppercase tracking-wider text-cream">
                  {[photo.room, photo.stage].filter(Boolean).join(" · ")}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </Card>

      {property.notes && (
        <Card title="Notes">
          <p className="whitespace-pre-wrap text-sm leading-relaxed">{property.notes}</p>
        </Card>
      )}

      {showPayment && (
        <PaymentLinkForm
          title={`Payment link — ${property.address}`}
          propertyId={property.id}
          onClose={() => setShowPayment(false)}
        />
      )}
    </div>
  );
}

export default function PropertyDetailPage() {
  // useSearchParams requires a Suspense boundary under static export.
  return (
    <Suspense fallback={<Spinner label="Loading property…" />}>
      <PropertyDetail />
    </Suspense>
  );
}
