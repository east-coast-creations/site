import { supabase } from "./supabase";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/**
 * Resolve a photos row's storage_path to a displayable URL. Three forms:
 *   - full https URL (external imagery) — used as-is
 *   - "/images/..." or "/media/..." — bundled site asset (demo/seed content)
 *   - anything else — a path inside the public "photos" storage bucket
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
