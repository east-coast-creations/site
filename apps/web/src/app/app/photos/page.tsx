"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import imageCompression from "browser-image-compression";
import { supabase } from "@/lib/supabase";
import { photoUrl, isVideo } from "@/lib/storage";
import { labelize } from "@/lib/format";
import type { Photo, PhotoStage, Project } from "@/lib/types";
import { Card, ErrorNote, Pill, Spinner } from "@/components/app/ui";

const STAGES: PhotoStage[] = ["before", "during", "after"];

interface UploadItem {
  name: string;
  status: "compressing" | "uploading" | "done" | "error";
  message?: string;
}

export default function PhotosPage() {
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [projectId, setProjectId] = useState<string>("");
  const [room, setRoom] = useState("");
  const [stage, setStage] = useState<PhotoStage>("after");

  const [dragActive, setDragActive] = useState(false);
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [publishing, setPublishing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function loadAll() {
    const [projRes, photoRes] = await Promise.all([
      supabase.from("projects").select("*").order("sort_order"),
      supabase.from("photos").select("*").order("created_at", { ascending: false }),
    ]);
    if (projRes.error || photoRes.error) {
      setError("Couldn't load photo data.");
      return;
    }
    const projectRows = projRes.data as Project[];
    setProjects(projectRows);
    setPhotos(photoRes.data as Photo[]);
    setProjectId((current) => current || projectRows[0]?.id || "");
  }

  useEffect(() => {
    void loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleFiles(files: FileList | File[]) {
    if (!projectId) {
      setError("Choose a project before uploading.");
      return;
    }
    setError(null);
    const list = Array.from(files).filter(
      (f) => f.type.startsWith("image/") || f.type.startsWith("video/"),
    );

    for (const file of list) {
      const item: UploadItem = { name: file.name, status: "compressing" };
      setUploads((prev) => [...prev, item]);
      const update = (changes: Partial<UploadItem>) =>
        setUploads((prev) =>
          prev.map((u) => (u === item ? Object.assign(item, changes) : u)),
        );

      try {
        // Videos upload as-is; images are compressed client-side first.
        const isVideoFile = file.type.startsWith("video/");
        const payload = isVideoFile
          ? file
          : await imageCompression(file, {
              maxSizeMB: 1.5,
              maxWidthOrHeight: 2400,
              useWebWorker: true,
            });
        update({ status: "uploading" });

        const ext = (file.name.split(".").pop() ?? "jpg").toLowerCase();
        const path = `projects/${projectId}/${stage}/${crypto.randomUUID()}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from("photos")
          .upload(path, payload, { contentType: payload.type, upsert: false });
        if (uploadError) throw new Error(uploadError.message);

        // Only "after" media appears on the public site; before/during stay
        // internal for project records.
        const { error: insertError } = await supabase.from("photos").insert({
          project_id: projectId,
          storage_path: path,
          room: room.trim() || null,
          stage,
          alt_text: `${room || "project"} ${stage} photo`,
          published: false,
        });
        if (insertError) throw new Error(insertError.message);

        update({ status: "done" });
      } catch (err) {
        update({
          status: "error",
          message: err instanceof Error ? err.message : "Upload failed",
        });
      }
    }
    await loadAll();
  }

  /** One click: publish every photo in the set AND the project itself. */
  async function publishSet(targetProjectId: string) {
    setPublishing(true);
    const [photoRes, projectRes] = await Promise.all([
      supabase.from("photos").update({ published: true }).eq("project_id", targetProjectId),
      supabase.from("projects").update({ published: true }).eq("id", targetProjectId),
    ]);
    setPublishing(false);
    if (photoRes.error || projectRes.error) {
      setError("Publishing failed — try again.");
      return;
    }
    await loadAll();
  }

  async function togglePhoto(photo: Photo) {
    const { error: updateError } = await supabase
      .from("photos")
      .update({ published: !photo.published })
      .eq("id", photo.id);
    if (updateError) {
      setError("Couldn't update the photo.");
      return;
    }
    setPhotos((prev) =>
      prev
        ? prev.map((p) => (p.id === photo.id ? { ...p, published: !p.published } : p))
        : prev,
    );
  }

  if (error && !projects) return <ErrorNote message={error} />;
  if (!projects || !photos) return <Spinner label="Loading photos…" />;

  const selectedProject = projects.find((p) => p.id === projectId) ?? null;
  const projectPhotos = photos.filter((p) => p.project_id === projectId);
  const unpublishedCount = projectPhotos.filter((p) => !p.published).length;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">Photo Management</h1>
      {error && <ErrorNote message={error} />}

      <Card title="Upload">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="field-label" htmlFor="ph-project">
              Project
            </label>
            <select
              id="ph-project"
              className="field-input"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
            >
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="ph-room">
              Room
            </label>
            <input
              id="ph-room"
              className="field-input"
              placeholder="kitchen"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="ph-stage">
              Stage
            </label>
            <select
              id="ph-stage"
              className="field-input"
              value={stage}
              onChange={(e) => setStage(e.target.value as PhotoStage)}
            >
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {labelize(s)}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-ink-soft">
              Only "after" media appears on the public portfolio.
            </p>
          </div>
        </div>

        <div
          className={clsx(
            "mt-5 flex min-h-40 cursor-pointer flex-col items-center justify-center border-2 border-dashed p-8 text-center transition-colors",
            dragActive ? "border-accent bg-accent-soft/30" : "border-line bg-parchment/50",
          )}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            void handleFiles(e.dataTransfer.files);
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") fileInputRef.current?.click();
          }}
        >
          <p className="text-sm font-medium">
            Drag &amp; drop photos or videos here, or click to browse
          </p>
          <p className="mt-1 text-xs text-ink-soft">
            Images are compressed in your browser (max ~1.5&nbsp;MB, 2400px) before
            upload; videos upload as-is (50&nbsp;MB limit).
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/mp4,video/quicktime,video/webm"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files) void handleFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </div>

        {uploads.length > 0 && (
          <ul className="mt-4 space-y-1 text-xs">
            {uploads.map((upload, index) => (
              <li key={`${upload.name}-${index}`} className="flex items-center justify-between gap-3">
                <span className="truncate">{upload.name}</span>
                <span
                  className={clsx(
                    "shrink-0 font-semibold uppercase tracking-wider",
                    upload.status === "done" && "text-emerald-700",
                    upload.status === "error" && "text-red-700",
                    (upload.status === "compressing" || upload.status === "uploading") &&
                      "text-ink-soft",
                  )}
                >
                  {upload.status === "error" ? upload.message : upload.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card
        title={
          selectedProject
            ? `${selectedProject.title} — ${projectPhotos.length} photos`
            : "Photos"
        }
        actions={
          selectedProject && (
            <button
              type="button"
              className="btn-primary !px-4 !py-2 text-xs"
              disabled={publishing || (unpublishedCount === 0 && selectedProject.published)}
              onClick={() => void publishSet(selectedProject.id)}
            >
              {publishing
                ? "Publishing…"
                : unpublishedCount === 0 && selectedProject.published
                  ? "All published"
                  : `Publish set to portfolio (${unpublishedCount})`}
            </button>
          )
        }
      >
        {projectPhotos.length === 0 ? (
          <p className="py-6 text-sm text-ink-soft">No photos for this project yet.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {projectPhotos.map((photo) => (
              <figure key={photo.id} className="group relative">
                <div className="aspect-square overflow-hidden bg-parchment">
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
                      alt={photo.alt_text ?? "Project photo"}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <figcaption className="mt-1.5 flex items-center justify-between gap-2">
                  <span className="truncate text-[10px] uppercase tracking-wider text-ink-soft">
                    {[photo.room, photo.stage].filter(Boolean).join(" · ")}
                  </span>
                  <button
                    type="button"
                    onClick={() => void togglePhoto(photo)}
                    className="shrink-0"
                    aria-label={photo.published ? "Unpublish photo" : "Publish photo"}
                  >
                    <Pill tone={photo.published ? "green" : "neutral"}>
                      {photo.published ? "Live" : "Draft"}
                    </Pill>
                  </button>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
