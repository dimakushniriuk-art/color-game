import { useCallback, useEffect, useState } from 'react';
import { removeFolder, STUDIO_BUCKET, studioDir, supabase } from './supabase';
import { parseStudioZip, uploadPackage } from './studioPackage';
import type { Artwork, CatalogueRow, Publication, PubStatus, StudioPicture } from './types';

// ---------- catalogue ----------

/** One date per artwork: the past one if it already came out, otherwise the next one. */
export function pubInfo(pubs: Publication[], now = Date.now()): { publish_at: string | null; pubStatus: PubStatus } {
  const past = pubs.filter((p) => new Date(p.publish_at).getTime() <= now).sort((a, b) => b.publish_at.localeCompare(a.publish_at));
  if (past.length) return { publish_at: past[0].publish_at, pubStatus: 'published' };
  const next = pubs.filter((p) => new Date(p.publish_at).getTime() > now).sort((a, b) => a.publish_at.localeCompare(b.publish_at));
  if (next.length) return { publish_at: next[0].publish_at, pubStatus: 'unpublished' };
  return { publish_at: null, pubStatus: 'not_scheduled' };
}

export async function fetchCatalogue(): Promise<CatalogueRow[]> {
  const [arts, pubs] = await Promise.all([
    supabase.from('artworks').select('*').order('created_at', { ascending: false }),
    supabase.from('publications').select('*'),
  ]);
  if (arts.error) throw arts.error;
  if (pubs.error) throw pubs.error;
  const byArt = new Map<string, Publication[]>();
  for (const p of pubs.data as Publication[]) byArt.set(p.artwork_id, [...(byArt.get(p.artwork_id) ?? []), p]);
  return (arts.data as Artwork[]).map((a) => ({ ...a, ...pubInfo(byArt.get(a.id) ?? []) }));
}

export async function fetchArtwork(id: string): Promise<CatalogueRow> {
  const [art, pubs] = await Promise.all([
    supabase.from('artworks').select('*').eq('id', id).single(),
    supabase.from('publications').select('*').eq('artwork_id', id),
  ]);
  if (art.error) throw art.error;
  if (pubs.error) throw pubs.error;
  return { ...(art.data as Artwork), ...pubInfo(pubs.data as Publication[]) };
}

export async function updateArtwork(id: string, fields: Partial<Artwork>): Promise<Artwork> {
  const { data, error } = await supabase.from('artworks').update(fields).eq('id', id).select().single();
  if (error) throw error;
  return data as Artwork;
}

/** Sets the single publishing date of an artwork (null = not scheduled). */
export async function setPublishDate(artworkId: string, iso: string | null) {
  const del = await supabase.from('publications').delete().eq('artwork_id', artworkId);
  if (del.error) throw del.error;
  if (!iso) return;
  const { error } = await supabase.from('publications').insert({ artwork_id: artworkId, publish_at: iso, featured: true });
  if (error) throw error;
}

export const publishNow = (id: string) => setPublishDate(id, new Date().toISOString());
export const unpublish = (id: string) => setPublishDate(id, null);

/** Deletes the artwork: package and photos (bucket artworks), then the record (publications cascade). */
export async function deleteArtwork(id: string) {
  await removeFolder(`opere/${id}`);
  const { error } = await supabase.from('artworks').delete().eq('id', id);
  if (error) throw error;
}

// ---------- studio ----------

export async function fetchStudio(): Promise<StudioPicture[]> {
  const { data, error } = await supabase.from('studio_pictures').select('*').order('updated_at', { ascending: false });
  if (error) throw error;
  return data as StudioPicture[];
}

export async function deleteStudioPicture(id: string) {
  await removeFolder(studioDir(id), STUDIO_BUCKET);
  const { error } = await supabase.from('studio_pictures').delete().eq('id', id);
  if (error) throw error;
}

/**
 * "Upload" / "Upload to catalogue": takes the package saved by the Studio editor
 * (coloring/studio/<id>/package.zip) and puts it in the catalogue. Creates the artwork
 * the first time, replaces its package afterwards. Returns the artwork id.
 */
export async function uploadStudioPicture(pic: StudioPicture, onStep?: (m: string) => void): Promise<string> {
  if (!pic.has_package) throw new Error('This picture has no package yet: open it in the Studio and complete step 7.');
  onStep?.('Downloading the package…');
  const { data: zip, error } = await supabase.storage.from(STUDIO_BUCKET).download(`${studioDir(pic.id)}/package.zip`);
  if (error || !zip) throw new Error(`Package not found: ${error?.message ?? ''}`);
  const pkg = await parseStudioZip(new File([zip], 'package.zip'));

  let artworkId = pic.artwork_id;
  let oldFolder: string | null = null;
  if (artworkId) {
    const { data } = await supabase.from('artworks').select('package_path').eq('id', artworkId).maybeSingle();
    if (!data) artworkId = null; // the artwork was deleted from the catalogue: create it again
    else oldFolder = data.package_path;
  }
  if (!artworkId) {
    const { data, error: e } = await supabase.from('artworks').insert({ title: pic.name || pkg.name }).select('id').single();
    if (e) throw e;
    artworkId = data.id as string;
  }
  const folder = await uploadPackage(artworkId, pkg, onStep);
  await updateArtwork(artworkId, {
    package_path: folder, thumb_path: `${folder}/thumb.jpg`,
    width: pkg.width, height: pkg.height, colors: pkg.colors, zones: pkg.zones,
  });
  if (oldFolder && oldFolder !== folder) await removeFolder(oldFolder).catch(() => undefined);
  const link = await supabase.from('studio_pictures').update({ artwork_id: artworkId }).eq('id', pic.id);
  if (link.error) throw link.error;
  return artworkId;
}

// ---------- small loader hook ----------

export function useLoad<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const reload = useCallback(() => {
    fn().then((d) => { setData(d); setError(null); }).catch((e) => setError(e.message ?? String(e)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => { reload(); }, [reload]);
  return { data, setData, error, reload };
}
