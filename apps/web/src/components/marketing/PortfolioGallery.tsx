"use client";

import { useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import { supabase, supabaseConfigured } from "@/lib/supabase";
import { DEMO_PROJECTS } from "@/lib/demoData";
import { photoUrl, isVideo } from "@/lib/storage";
import { labelize } from "@/lib/format";
import type { Photo, Project, ProjectStatus } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";

interface ProjectWithPhotos extends Project {
  photos: Photo[];
}

type StatusFilter = "all" | ProjectStatus;

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All Projects" },
  { value: "completed", label: "Completed" },
  { value: "in_progress", label: "In Progress" },
  { value: "design_concept", label: "Design Concepts" },
];

function MediaTile({
  photo,
  wide = false,
}: {
  photo: Photo;
  wide?: boolean;
}) {
  const src = photoUrl(photo.storage_path);

  return (
    <figure className={clsx(wide && "sm:col-span-2")}>
      {isVideo(photo.storage_path) ? (
        <div className="flex justify-center bg-ink">
          <video
            src={src}
            className="max-h-[34rem] w-auto"
            autoPlay
            muted
            loop
            playsInline
            controls
            preload="metadata"
            aria-label={photo.alt_text ?? "Project video"}
          />
        </div>
      ) : (
        <div
          className={clsx(
            "overflow-hidden bg-parchment",
            wide ? "aspect-[16/9]" : "aspect-[3/2]",
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={photo.alt_text ?? photo.room ?? "Finished project photo"}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
          />
        </div>
      )}
      {photo.room && (
        <figcaption className="mt-2 text-xs uppercase tracking-wider text-ink-soft">
          {labelize(photo.room)}
        </figcaption>
      )}
    </figure>
  );
}

function ProjectCard({ project }: { project: ProjectWithPhotos }) {
  // Finished-work presentation: only "after" media appears publicly.
  const media = project.photos
    .filter((photo) => photo.stage === "after")
    .sort((a, b) => a.sort_order - b.sort_order);

  return (
    <article className="border border-line bg-white/60 p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-2xl">{project.title}</h3>
          <p className="mt-1 text-xs font-semibold uppercase tracking-luxe text-ink-soft">
            {project.city}, Florida
          </p>
        </div>
        <StatusBadge status={project.status} />
      </div>

      {project.summary && (
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-soft">
          {project.summary}
        </p>
      )}

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        {media.map((photo, index) => (
          <MediaTile
            key={photo.id}
            photo={photo}
            // A lone tile, or the leading tile of an odd-count set, spans full width.
            wide={media.length === 1 || (media.length % 2 === 1 && index === 0)}
          />
        ))}
      </div>

      {project.scope && (
        <p className="mt-6 border-t border-line pt-4 text-xs leading-relaxed text-ink-soft">
          <span className="font-semibold uppercase tracking-wider text-accent">
            Scope
          </span>
          {": "}
          {project.scope}
        </p>
      )}
    </article>
  );
}

export function PortfolioGallery({ limit }: { limit?: number }) {
  const [projects, setProjects] = useState<ProjectWithPhotos[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<StatusFilter>("all");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      // No backend configured (local preview / design review): use the demo
      // portfolio, which mirrors supabase/seed.sql.
      if (!supabaseConfigured) {
        setProjects(DEMO_PROJECTS);
        return;
      }
      const { data, error: queryError } = await supabase
        .from("projects")
        .select("*, photos(*)")
        .eq("published", true)
        .order("sort_order")
        .order("sort_order", { referencedTable: "photos" });
      if (cancelled) return;
      if (queryError) {
        setError("The portfolio is unavailable right now. Please check back soon.");
        return;
      }
      setProjects((data as ProjectWithPhotos[]) ?? []);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const visible = useMemo(() => {
    if (!projects) return null;
    const filtered =
      filter === "all" ? projects : projects.filter((p) => p.status === filter);
    return typeof limit === "number" ? filtered.slice(0, limit) : filtered;
  }, [projects, filter, limit]);

  if (error) {
    return (
      <p className="border border-line bg-parchment p-8 text-center text-sm text-ink-soft">
        {error}
      </p>
    );
  }

  if (!visible) {
    return (
      <div className="grid gap-8 lg:grid-cols-2" aria-busy="true">
        {[0, 1].map((i) => (
          <div key={i} className="h-96 animate-pulse border border-line bg-parchment" />
        ))}
      </div>
    );
  }

  return (
    <div>
      {typeof limit !== "number" && (
        <div className="mb-10 flex flex-wrap gap-2" role="group" aria-label="Filter projects">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              className={clsx(
                "border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors",
                filter === f.value
                  ? "border-ink bg-ink text-cream"
                  : "border-line text-ink-soft hover:border-accent hover:text-accent",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}

      {visible.length === 0 ? (
        <p className="border border-line bg-parchment p-8 text-center text-sm text-ink-soft">
          No projects in this category yet. New work is published regularly.
        </p>
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-2">
          {visible.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
