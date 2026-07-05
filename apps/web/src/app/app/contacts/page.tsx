"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { labelize } from "@/lib/format";
import type { Contact, ContactRole } from "@/lib/types";
import { EditableCell, EnumCell, ErrorNote, Spinner } from "@/components/app/ui";

const ROLES: ContactRole[] = [
  "real_estate_agent",
  "contractor",
  "inspector",
  "buyer",
  "wholesaler",
  "lender",
  "title_company",
  "designer",
  "other",
];

export default function ContactsPage() {
  const [rows, setRows] = useState<Contact[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const { data, error: queryError } = await supabase
        .from("contacts")
        .select("*")
        .order("name");
      if (cancelled) return;
      if (queryError) {
        setError("Couldn't load contacts.");
        return;
      }
      setRows(data as Contact[]);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function patch(id: string, changes: Partial<Contact>) {
    setRows((prev) =>
      prev ? prev.map((r) => (r.id === id ? { ...r, ...changes } : r)) : prev,
    );
    const { error: updateError } = await supabase
      .from("contacts")
      .update(changes)
      .eq("id", id);
    if (updateError) setError("A change failed to save — refresh before continuing.");
  }

  async function addContact() {
    setAdding(true);
    const { data, error: insertError } = await supabase
      .from("contacts")
      .insert({ name: "New contact — edit me", role: "other" })
      .select()
      .single();
    setAdding(false);
    if (insertError || !data) {
      setError("Couldn't create the contact.");
      return;
    }
    setRows((prev) => (prev ? [data as Contact, ...prev] : [data as Contact]));
  }

  if (error && !rows) return <ErrorNote message={error} />;
  if (!rows) return <Spinner label="Loading contacts…" />;

  const text = (v: string | null) => v ?? "";
  const orNull = (v: string) => (v.trim() === "" ? null : v);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl">Contacts</h1>
        <button type="button" className="btn-primary !py-2.5" onClick={addContact} disabled={adding}>
          {adding ? "Adding…" : "+ Add Contact"}
        </button>
      </div>

      {error && <ErrorNote message={error} />}

      <div className="overflow-x-auto border border-line bg-white/70">
        <table className="w-full min-w-[60rem] text-sm">
          <thead>
            <tr className="border-b border-line bg-parchment text-left text-[11px] uppercase tracking-wider text-ink-soft">
              <th className="px-3 py-3">Name</th>
              <th className="px-3 py-3">Role</th>
              <th className="px-3 py-3">Company</th>
              <th className="px-3 py-3">Phone</th>
              <th className="px-3 py-3">Email</th>
              <th className="px-3 py-3">License #</th>
              <th className="px-3 py-3">Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr key={row.id} className="hover:bg-parchment/40">
                <td className="px-3 py-2 font-medium">
                  <EditableCell value={row.name} onSave={(v) => patch(row.id, { name: v })} />
                </td>
                <td className="px-3 py-2">
                  <EnumCell
                    value={row.role}
                    options={ROLES}
                    labelize={labelize}
                    onSave={(v) => patch(row.id, { role: v })}
                  />
                </td>
                {(["company", "phone", "email", "license_number", "notes"] as const).map(
                  (field) => (
                    <td key={field} className="px-3 py-2">
                      <EditableCell
                        value={text(row[field])}
                        onSave={(v) => patch(row.id, { [field]: orNull(v) })}
                      />
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
