// "Fill details automatically": paste a museum link, get the artwork details.
// Supported now: Art Institute of Chicago (artic.edu) through its public API (no key, CORS open).
import type { Artwork } from './types';

export type AutoFields = Partial<Pick<Artwork, 'title' | 'artist' | 'year' | 'category' | 'height_cm' | 'width_cm' | 'wiki_url' | 'license' | 'reference_number' | 'iiif_manifest'>>;

const ARTIC = /artic\.edu\/(?:api\/v1\/)?artworks\/(\d+)/i;

export async function autofill(link: string): Promise<AutoFields> {
  const url = link.trim();
  const m = url.match(ARTIC);
  if (m) return artic(m[1], url);
  throw new Error('This link is not supported yet. Supported: artic.edu (Art Institute of Chicago).');
}

interface ArticDim { height?: number; width?: number; depth?: number; clarification?: string | null }
interface ArticArtwork {
  id: number; title: string; artist_title: string | null; date_display: string | null;
  dimensions_detail?: ArticDim[]; main_reference_number: string | null; is_public_domain: boolean;
  subject_titles?: string[]; term_titles?: string[]; classification_titles?: string[];
}

async function artic(id: string, original: string): Promise<AutoFields> {
  const fields = 'id,title,artist_title,date_display,dimensions_detail,main_reference_number,is_public_domain,subject_titles,term_titles,classification_titles';
  const res = await fetch(`https://api.artic.edu/api/v1/artworks/${id}?fields=${fields}`);
  if (!res.ok) throw new Error(`artic.edu answered ${res.status}`);
  const a = (await res.json()).data as ArticArtwork;
  const dim = (a.dimensions_detail ?? []).find((d) => d.height && d.width);
  const words = [...(a.subject_titles ?? []), ...(a.term_titles ?? []), ...(a.classification_titles ?? [])].join(' ').toLowerCase();
  const category = /still[- ]li/.test(words) ? 'Still Life' : /landscape|seascape|cityscape/.test(words) ? 'Landscape' : /portrait/.test(words) ? 'Portrait' : undefined;
  return {
    title: a.title,
    artist: a.artist_title ?? undefined,
    year: a.date_display ?? undefined,
    category,
    height_cm: dim?.height ? Math.round(dim.height * 10) / 10 : undefined,
    width_cm: dim?.width ? Math.round(dim.width * 10) / 10 : undefined,
    wiki_url: original.includes('/api/') ? `https://www.artic.edu/artworks/${a.id}` : original,
    license: a.is_public_domain ? 'CC0 Public Domain Designation' : 'Copyrighted / unknown',
    reference_number: a.main_reference_number ?? undefined,
    iiif_manifest: `https://api.artic.edu/api/v1/artworks/${a.id}/manifest.json`,
  };
}
