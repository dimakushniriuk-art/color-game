import { createClient } from '@supabase/supabase-js';

// The "publishable" key is public by design: data is protected by RLS
// (only emails in team_members can read/write artworks and the studio).
const env = import.meta.env;
export const SUPABASE_URL: string = env.VITE_SUPABASE_URL || 'https://vcvboeioopplfqhqpqvf.supabase.co';
const SUPABASE_KEY: string = env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_dcPyb3gwCap83RYt-mcWig__ypgYX5S';
/** Studio editor (static page, same login). */
export const STUDIO_EDITOR_URL: string = env.VITE_STUDIO_URL || '/studio/';
/** Demo = the Flutter app, now the main site. */
export const DEMO_URL: string = env.VITE_DEMO_URL || '/';

/** Public bucket: packages and photos read by the app. */
export const BUCKET = 'artworks';
/** Private team bucket: studio work lives in studio/<id>/. */
export const STUDIO_BUCKET = 'coloring';
export const studioDir = (id: string) => `studio/${id}`;

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export function publicUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${path.split('/').map(encodeURIComponent).join('/')}`;
}

export async function upload(path: string, data: Blob | Uint8Array, contentType: string) {
  const { error } = await supabase.storage.from(BUCKET).upload(path, data, { contentType, upsert: true, cacheControl: '31536000' });
  if (error) throw new Error(`Upload of ${path.split('/').pop()} failed: ${error.message}`);
}

/** Deletes every file under a folder (subfolders included). */
export async function removeFolder(prefix: string, bucket = BUCKET) {
  const files: string[] = [];
  const walk = async (dir: string) => {
    const { data } = await supabase.storage.from(bucket).list(dir, { limit: 1000 });
    for (const f of data ?? []) {
      if (f.id) files.push(`${dir}/${f.name}`);
      else await walk(`${dir}/${f.name}`);
    }
  };
  await walk(prefix);
  for (let i = 0; i < files.length; i += 100) {
    const { error } = await supabase.storage.from(bucket).remove(files.slice(i, i + 100));
    if (error) throw new Error(`Delete failed: ${error.message}`);
  }
}

/** Signed URLs for private studio files (thumbnails in the Studio list). */
export async function signedUrls(paths: string[], seconds = 3600): Promise<Record<string, string>> {
  if (!paths.length) return {};
  const { data } = await supabase.storage.from(STUDIO_BUCKET).createSignedUrls(paths, seconds);
  const out: Record<string, string> = {};
  for (const d of data ?? []) if (d.signedUrl && d.path) out[d.path] = d.signedUrl;
  return out;
}
