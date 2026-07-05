"use client";

import clsx from "clsx";
import { useState } from "react";

export function Spinner({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-sm text-ink-soft" role="status">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-line border-t-accent" />
      {label}
    </div>
  );
}

export function ErrorNote({ message }: { message: string }) {
  return (
    <p className="border border-red-200 bg-red-50 p-4 text-sm text-red-700" role="alert">
      {message}
    </p>
  );
}

export function Card({
  title,
  children,
  className,
  actions,
}: {
  title?: string;
  children: React.ReactNode;
  className?: string;
  actions?: React.ReactNode;
}) {
  return (
    <section className={clsx("border border-line bg-white/70 p-6", className)}>
      {(title || actions) && (
        <div className="mb-4 flex items-center justify-between gap-4">
          {title && (
            <h2 className="text-xs font-semibold uppercase tracking-luxe text-ink-soft">
              {title}
            </h2>
          )}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="border border-line bg-white/70 p-6">
      <p className="text-xs font-semibold uppercase tracking-luxe text-ink-soft">
        {label}
      </p>
      <p className="mt-2 font-display text-3xl">{value}</p>
      {hint && <p className="mt-1 text-xs text-ink-soft">{hint}</p>}
    </div>
  );
}

export function Pill({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "gold" | "green" | "red" | "dark";
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center whitespace-nowrap px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider",
        tone === "neutral" && "bg-parchment text-ink-soft",
        tone === "gold" && "bg-accent-soft text-ink",
        tone === "green" && "bg-emerald-100 text-emerald-900",
        tone === "red" && "bg-red-100 text-red-900",
        tone === "dark" && "bg-ink text-cream",
      )}
    >
      {children}
    </span>
  );
}

/**
 * Click-to-edit text/number cell used by the properties and contacts tables.
 * Commits on blur or Enter; Escape cancels.
 */
export function EditableCell({
  value,
  type = "text",
  placeholder = "–",
  onSave,
}: {
  value: string;
  type?: "text" | "number";
  placeholder?: string;
  onSave: (next: string) => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [saving, setSaving] = useState(false);

  async function commit() {
    if (draft === value) {
      setEditing(false);
      return;
    }
    setSaving(true);
    try {
      await onSave(draft);
    } finally {
      setSaving(false);
      setEditing(false);
    }
  }

  if (!editing) {
    return (
      <button
        type="button"
        className="block w-full min-w-16 cursor-text px-1 py-0.5 text-left hover:bg-accent-soft/40"
        onClick={() => {
          setDraft(value);
          setEditing(true);
        }}
      >
        {value || <span className="text-ink-soft/50">{placeholder}</span>}
      </button>
    );
  }

  return (
    <input
      autoFocus
      type={type}
      className="w-full border border-accent bg-white px-1 py-0.5 text-sm focus:outline-none"
      value={draft}
      disabled={saving}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => void commit()}
      onKeyDown={(e) => {
        if (e.key === "Enter") void commit();
        if (e.key === "Escape") setEditing(false);
      }}
    />
  );
}

/** Inline enum editor rendered as a select. */
export function EnumCell<T extends string>({
  value,
  options,
  labelize,
  onSave,
}: {
  value: T;
  options: readonly T[];
  labelize: (v: T) => string;
  onSave: (next: T) => Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  return (
    <select
      className="w-full cursor-pointer border border-transparent bg-transparent px-1 py-0.5 text-sm hover:border-line focus:border-accent focus:outline-none"
      value={value}
      disabled={saving}
      onChange={async (e) => {
        setSaving(true);
        try {
          await onSave(e.target.value as T);
        } finally {
          setSaving(false);
        }
      }}
    >
      {options.map((option) => (
        <option key={option} value={option}>
          {labelize(option)}
        </option>
      ))}
    </select>
  );
}
