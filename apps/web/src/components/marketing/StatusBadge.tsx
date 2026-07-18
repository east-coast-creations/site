import clsx from "clsx";
import type { ProjectStatus } from "@/lib/types";

const LABELS: Record<ProjectStatus, string> = {
  design_concept: "Design Concept",
  in_progress: "In Progress",
  completed: "Completed",
};

const STYLES: Record<ProjectStatus, string> = {
  design_concept: "bg-accent-soft text-ink border-accent/40",
  in_progress: "bg-parchment text-ink-soft border-line",
  completed: "bg-ink text-cream border-ink",
};

/**
 * Honest labeling: pre-completion renders carry a visible "Design Concept"
 * badge; switching the project's status to completed swaps it automatically.
 */
export function StatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center border px-3 py-1 text-[11px] font-semibold uppercase tracking-wider",
        STYLES[status],
      )}
    >
      {LABELS[status]}
    </span>
  );
}
