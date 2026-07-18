"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import { supabase } from "@/lib/supabase";
import { formatDate, labelize } from "@/lib/format";
import type { Lead, LeadStatus } from "@/lib/types";
import { ErrorNote, Spinner } from "@/components/app/ui";
import { PaymentLinkForm } from "@/components/app/PaymentLinkForm";

const COLUMNS: LeadStatus[] = ["new", "contacted", "qualified", "quoted", "won", "lost"];

function LeadCard({
  lead,
  onDragStart,
  onOpenPayment,
}: {
  lead: Lead;
  onDragStart: (e: React.DragEvent, id: string) => void;
  onOpenPayment: (lead: Lead) => void;
}) {
  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, lead.id)}
      className="cursor-grab border border-line bg-white p-3 text-sm shadow-sm active:cursor-grabbing"
    >
      <p className="font-medium">{lead.name}</p>
      <p className="mt-0.5 text-xs text-ink-soft">
        {[lead.phone, lead.email].filter(Boolean).join(" · ")}
      </p>
      {(lead.address || lead.city) && (
        <p className="mt-1 text-xs text-ink-soft">
          {[lead.address, lead.city].filter(Boolean).join(" · ")}
        </p>
      )}
      {lead.preferred_contact_time && (
        <p className="mt-1 text-xs font-semibold text-accent">
          Prefers: {lead.preferred_contact_time}
        </p>
      )}
      {(lead.project_type || lead.budget_range) && (
        <p className="mt-1 text-xs text-ink-soft">
          {[lead.project_type, lead.budget_range].filter(Boolean).join(" · ")}
        </p>
      )}
      {lead.message && (
        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-soft">{lead.message}</p>
      )}
      <div className="mt-2 flex items-center justify-between border-t border-line pt-2">
        <span className="text-[10px] uppercase tracking-wider text-ink-soft/70">
          {lead.source} · {formatDate(lead.created_at)}
        </span>
        <button
          type="button"
          onClick={() => onOpenPayment(lead)}
          className="text-[10px] font-semibold uppercase tracking-wider text-accent hover:text-ink"
        >
          Payment link
        </button>
      </div>
    </div>
  );
}

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<LeadStatus | null>(null);
  const [paymentLead, setPaymentLead] = useState<Lead | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const { data, error: queryError } = await supabase
        .from("leads")
        .select("*")
        .order("created_at", { ascending: false });
      if (cancelled) return;
      if (queryError) {
        setError("Couldn't load leads.");
        return;
      }
      setLeads(data as Lead[]);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function moveLead(id: string, status: LeadStatus) {
    setLeads((prev) =>
      prev ? prev.map((l) => (l.id === id ? { ...l, status } : l)) : prev,
    );
    const { error: updateError } = await supabase
      .from("leads")
      .update({ status })
      .eq("id", id);
    if (updateError) {
      setError("Couldn't move the lead. Your change was not saved.");
    }
  }

  function handleDragStart(e: React.DragEvent, id: string) {
    e.dataTransfer.setData("text/plain", id);
    e.dataTransfer.effectAllowed = "move";
  }

  if (error && !leads) return <ErrorNote message={error} />;
  if (!leads) return <Spinner label="Loading leads…" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl">Leads</h1>
        <p className="text-xs text-ink-soft">Drag cards between columns to update the pipeline.</p>
      </div>

      {error && <ErrorNote message={error} />}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {COLUMNS.map((status) => {
          const columnLeads = leads.filter((l) => l.status === status);
          return (
            <div
              key={status}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(status);
              }}
              onDragLeave={() => setDragOver(null)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(null);
                const id = e.dataTransfer.getData("text/plain");
                if (id) void moveLead(id, status);
              }}
              className={clsx(
                "flex min-h-[24rem] flex-col gap-2 border p-2 transition-colors",
                dragOver === status ? "border-accent bg-accent-soft/30" : "border-line bg-parchment/60",
              )}
            >
              <p className="flex items-center justify-between px-1 py-1 text-[11px] font-semibold uppercase tracking-wider text-ink-soft">
                {labelize(status)}
                <span className="text-ink-soft/60">{columnLeads.length}</span>
              </p>
              {columnLeads.map((lead) => (
                <LeadCard
                  key={lead.id}
                  lead={lead}
                  onDragStart={handleDragStart}
                  onOpenPayment={setPaymentLead}
                />
              ))}
            </div>
          );
        })}
      </div>

      {paymentLead && (
        <PaymentLinkForm
          title={`Payment link · ${paymentLead.name}`}
          leadId={paymentLead.id}
          defaultEmail={paymentLead.email ?? ""}
          onClose={() => setPaymentLead(null)}
        />
      )}
    </div>
  );
}
