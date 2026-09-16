/**
 * Supabase connection settings. The publishable (anon) key is safe to ship to
 * browsers — row level security in the database decides what each user can do.
 * Local development overrides these through .env.local.
 */
export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://ymximatofrqhhfdhosit.supabase.co";

export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlteGltYXRvZnJxaGhmZGhvc2l0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk1MDMzNDksImV4cCI6MjEwNTA3OTM0OX0.xRkX4r_5hXiXP6cOGcvp7U_HuDL84gAWaN22zEfAA_I";

/** Public URL for a file in a public storage bucket (avatars, media). */
export function publicStorageUrl(bucket: "avatars" | "media", path: string) {
  return `${SUPABASE_URL}/storage/v1/object/public/${bucket}/${path}`;
}
