"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { formatUsd, labelize } from "@/lib/format";
import type { Property, PropertyStatus } from "@/lib/types";
import { EditableCell, EnumCell, ErrorNote, Spinner } from "@/components/app/ui";

const STATUSES: PropertyStatus[] = [
  "scouting",
  "under_contract",
  "owned",
  "renovating",
  "listed",
  "sold",
  "transferred_to_homes",
];

export default function PropertiesPage() {
  const [rows, setRows] = useState<Property[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const { data, error: queryError } = await supabase
        .from("properties")
        .select("*")
        .order("created_at", { ascending: false });
      if (cancelled) return;
      if (queryError) {
        setError("Couldn't load properties.");
        return;
      }
      setRows(data as Property[]);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function patch(id: string, changes: Partial<Property>) {
    setRows((prev) =>
      prev ? prev.map((r) => (r.id === id ? { ...r, ...changes } : r)) : prev,
    );
    const { error: updateError } = await supabase
      .from("properties")
      .update(changes)
      .eq("id", id);
    if (updateError) setError("A change failed to save — refresh before continuing.");
  }

  async function addProperty() {
    setAdding(true);
    const { data, error: insertError } = await supabase
      .from("properties")
      .insert({ address: "New property — edit me", status: "scouting" })
      .select()
      .single();
    setAdding(false);
    if (insertError || !data) {
      setError("Couldn't create the property.");
      return;
    }
    setRows((prev) => (prev ? [data as Property, ...prev] : [data as Property]));
  }

  const money = (v: number | null) => (v === null ? "" : String(v));
  const parseMoney = (v: string) => (v.trim() === "" ? null : Number(v));

  if (error && !rows) return <ErrorNote message={error} />;
  if (!rows) return <Spinner label="Loading properties…" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl">Properties</h1>
        <button type="button" className="btn-primary !py-2.5" onClick={addProperty} disabled={adding}>
          {adding ? "Adding…" : "+ Add Property"}
        </button>
      </div>

      {error && <ErrorNote message={error} />}

      <p className="text-xs text-ink-soft">Click any cell to edit inline. Changes save automatically.</p>

      <div className="overflow-x-auto border border-line bg-white/70">
        <table className="w-full min-w-[64rem] text-sm">
          <thead>
            <tr className="border-b border-line bg-parchment text-left text-[11px] uppercase tracking-wider text-ink-soft">
              <th className="px-3 py-3">Address</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3">Purchase</th>
              <th className="px-3 py-3">Target Sale</th>
              <th className="px-3 py-3">ARV</th>
              <th className="px-3 py-3">Reno Budget</th>
              <th className="px-3 py-3">Actual Spend</th>
              <th className="px-3 py-3">Parcel ID</th>
              <th className="px-3 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr key={row.id} className="hover:bg-parchment/40">
                <td className="px-3 py-2 font-medium">
                  <EditableCell
                    value={row.address}
                    onSave={(v) => patch(row.id, { address: v })}
                  />
                </td>
                <td className="px-3 py-2">
                  <EnumCell
                    value={row.status}
                    options={STATUSES}
                    labelize={labelize}
                    onSave={(v) => patch(row.id, { status: v })}
                  />
                </td>
                {(
                  [
                    "purchase_price",
                    "target_sale_price",
                    "arv_estimate",
                    "renovation_budget",
                  ] as const
                ).map((field) => (
                  <td key={field} className="px-3 py-2">
                    <EditableCell
                      type="number"
                      value={money(row[field])}
                      placeholder="—"
                      onSave={(v) => patch(row.id, { [field]: parseMoney(v) })}
                    />
                  </td>
                ))}
                <td className="px-3 py-2">
                  <EditableCell
                    type="number"
                    value={String(row.actual_spend)}
                    onSave={(v) => patch(row.id, { actual_spend: Number(v) || 0 })}
                  />
                </td>
                <td className="px-3 py-2">
                  <EditableCell
                    value={row.parcel_id ?? ""}
                    onSave={(v) => patch(row.id, { parcel_id: v || null })}
                  />
                </td>
                <td className="px-3 py-2 text-right">
                  <Link
                    href={`/app/properties/detail/?id=${row.id}`}
                    className="whitespace-nowrap text-xs font-semibold uppercase tracking-wider text-accent hover:text-ink"
                  >
                    Detail →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-ink-soft">
        <span>Totals:</span>
        <span>Budget {formatUsd(rows.reduce((s, r) => s + (r.renovation_budget ?? 0), 0))}</span>
        <span>Spend {formatUsd(rows.reduce((s, r) => s + r.actual_spend, 0))}</span>
      </div>
    </div>
  );
}
