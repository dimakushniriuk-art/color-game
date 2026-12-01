import { createClient } from '@supabase/supabase-js';
import { tr } from '../i18n/core';

// La chiave "publishable" è pubblica per definizione: i dati sono protetti dalle regole RLS
// (solo le email in team_members possono leggere/scrivere opere e calendario).
const env = import.meta.env;
export const SUPABASE_URL: string = env.VITE_SUPABASE_URL || 'https://vcvboeioopplfqhqpqvf.supabase.co';
const SUPABASE_KEY: string = env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_dcPyb3gwCap83RYt-mcWig__ypgYX5S';
export const STUDIO_URL: string = env.VITE_STUDIO_URL || '/studio/';
export const APP_URL: string = env.VITE_APP_URL || '/';
export const DEMO_URL: string = env.VITE_DEMO_URL || '/demo/';

export const BUCKET = 'artworks';
/** Bucket privato del team: lo Studio mette qui (inbox/) i pacchetti inviati all'admin. */
export const INBOX_BUCKET = 'coloring';
export const INBOX_DIR = 'inbox';
export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export function publicUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${path.split('/').map(encodeURIComponent).join('/')}`;
}

export async function upload(path: string, data: Blob | Uint8Array, contentType: string) {
  const { error } = await supabase.storage.from(BUCKET).upload(path, data, { contentType, upsert: true, cacheControl: '31536000' });
  if (error) throw new Error(tr('err.uploadFailed', { name: path.split('/').pop() ?? path, msg: error.message }));
}

/** Cancella tutti i file sotto una cartella del bucket, sottocartelle comprese (es. opere/<id>/pacchetto/<versione>/…). */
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
    if (error) throw new Error(tr('err.deleteFailed', { msg: error.message }));
  }
}
