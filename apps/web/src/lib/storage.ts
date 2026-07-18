import { supabase } from "./supabase";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

// Public base for objects stored in Supabase Storage. Falls back to the
// project URL so marketing/demo imagery still resolves in a build that was
// run without env vars set.
const PUBLIC_STORAGE_BASE = `${
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://sqzcrgzierwbtwzbicpp.supabase.co"
}/storage/v1/object/public`;

/** Full public URL for an object in a public storage bucket. */
export function bucketUrl(bucket: string, path: string): string {
  return `${PUBLIC_STORAGE_BASE}/${bucket}/${path}`;
}

/**
 * Resolve a photos row's storage_path to a displayable URL. Three forms:
 *   - full https URL (external imagery): used as-is
 *   - "/images/..." or "/media/...": bundled site asset (demo/seed content)
 *   - anything else: a path inside the public "photos" storage bucket
 */
export function photoUrl(storagePath: string): string {
  if (storagePath.startsWith("http://") || storagePath.startsWith("https://")) {
    return storagePath;
  }
  if (storagePath.startsWith("/")) {
    return `${basePath}${storagePath}`;
  }
  return supabase.storage.from("photos").getPublicUrl(storagePath).data
    .publicUrl;
}

/** Media rows ending in a video extension render as <video>, not <img>. */
export function isVideo(storagePath: string): boolean {
  return /\.(mp4|mov|webm)$/i.test(storagePath.split("?")[0] ?? "");
}

/** Signed URL for a private document (documents bucket). */
export async function documentSignedUrl(
  storagePath: string,
): Promise<string | null> {
  const { data, error } = await supabase.storage
    .from("documents")
    .createSignedUrl(storagePath, 60 * 10);
  if (error) return null;
  return data.signedUrl;
}
