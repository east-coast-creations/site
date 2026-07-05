"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { formatUsd, labelize } from "@/lib/format";
import type { Lead, Property } from "@/lib/types";
import { Card, ErrorNote, Pill, Spinner, Stat } from "@/components/app/ui";

const ACTIVE_STATUSES = ["under_contract", "owned", "renovating", "listed"] as const;

export default function DashboardPage() {
  const [properties, setProperties] = useState<Property[] | null>(null);
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const [propRes, leadRes] = await Promise.all([
        supabase.from("properties").select("*").order("created_at", { ascending: false }),
        supabase.from("leads").select("*").order("created_at", { ascending: false }),
      ]);
      if (cancelled) return;
      if (propRes.error || leadRes.error) {
        setError("Couldn't load dashboard data. Refresh to try again.");
        return;
      }
      setProperties(propRes.data as Property[]);
      setLeads(leadRes.data as Lead[]);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) return <ErrorNote message={error} />;
  if (!properties || !leads) return <Spinner label="Loading dashboard…" />;

  const active = properties.filter((p) =>
    (ACTIVE_STATUSES as readonly string[]).includes(p.status),
  );
  const totalBudget = active.reduce((sum, p) => sum + (p.renovation_budget ?? 0), 0);
  const totalSpend = active.reduce((sum, p) => sum + p.actual_spend, 0);
  const openLeads = leads.filter((l) => !["won", "lost"].includes(l.status));
  const pipelineValue = active.reduce(
    (sum, p) => sum + ((p.target_sale_price ?? 0) - (p.purchase_price ?? 0)),
    0,
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-3xl">Dashboard</h1>
        <p className="text-xs text-ink-soft">
          {active.length} active {active.length === 1 ? "property" : "properties"} ·{" "}
          {openLeads.length} open leads
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Active Pipeline Margin"
          value={formatUsd(pipelineValue)}
          hint="Target sale − purchase, active properties"
        />
        <Stat
          label="Renovation Budget"
          value={formatUsd(totalBudget)}
          hint="Across active properties"
        />
        <Stat
          label="Actual Spend"
          value={formatUsd(totalSpend)}
          hint={
            totalBudget > 0
              ? `${Math.round((totalSpend / totalBudget) * 100)}% of budget`
              : undefined
          }
        />
        <Stat label="Open Leads" value={String(openLeads.length)} hint="Excludes won / lost" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card
          title="Spend vs Budget · Active Renovations"
          actions={
            <Link href="/app/properties/" className="text-xs uppercase tracking-wider text-accent">
              All properties →
            </Link>
          }
        >
          {active.length === 0 ? (
            <p className="py-6 text-sm text-ink-soft">No active properties.</p>
          ) : (
            <ul className="space-y-5">
              {active.map((property) => {
                const budget = property.renovation_budget ?? 0;
                const pct = budget > 0 ? Math.min((property.actual_spend / budget) * 100, 100) : 0;
                const over = budget > 0 && property.actual_spend > budget;
                return (
                  <li key={property.id}>
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                      <Link
                        href={`/app/properties/detail/?id=${property.id}`}
                        className="font-medium hover:text-accent"
                      >
                        {property.address}
                      </Link>
                      <span className="text-xs text-ink-soft">
                        {formatUsd(property.actual_spend)} / {formatUsd(budget)}
                      </span>
                    </div>
                    <div className="h-2 w-full bg-parchment">
                      <div
                        className={over ? "h-2 bg-red-500" : "h-2 bg-accent"}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card
          title="Lead Pipeline"
          actions={
            <Link href="/app/leads/" className="text-xs uppercase tracking-wider text-accent">
              Kanban →
            </Link>
          }
        >
          <ul className="divide-y divide-line">
            {(["new", "contacted", "qualified", "quoted", "won", "lost"] as const).map(
              (status) => {
                const count = leads.filter((l) => l.status === status).length;
                return (
                  <li key={status} className="flex items-center justify-between py-2.5 text-sm">
                    <span>{labelize(status)}</span>
                    <Pill tone={status === "won" ? "green" : status === "lost" ? "red" : "neutral"}>
                      {count}
                    </Pill>
                  </li>
                );
              },
            )}
          </ul>
        </Card>
      </div>

      <Card title="Properties by Status">
        <div className="flex flex-wrap gap-3">
          {Object.entries(
            properties.reduce<Record<string, number>>((acc, p) => {
              acc[p.status] = (acc[p.status] ?? 0) + 1;
              return acc;
            }, {}),
          ).map(([status, count]) => (
            <Pill key={status} tone={status === "sold" ? "green" : "gold"}>
              {labelize(status)}: {count}
            </Pill>
          ))}
        </div>
      </Card>
    </div>
  );
}
