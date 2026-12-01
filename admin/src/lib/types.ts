export type Difficulty = 'facile' | 'medio' | 'difficile';
export type Status = 'bozza' | 'pronta' | 'archiviata';

export interface ArtImage { path: string; caption?: string }

export interface Artwork {
  id: string;
  title: string;
  artist: string | null;
  year: string | null;
  technique: string | null;
  dimensions: string | null;
  location: string | null;
  movement: string | null;
  category: string;
  difficulty: Difficulty;
  description: string;
  wiki_url: string | null;
  tags: string[];
  images: ArtImage[];
  package_path: string | null;
  thumb_path: string | null;
  /** dimensioni del dipinto vero, in cm */
  height_cm: number | null;
  width_cm: number | null;
  /** dimensioni del pacchetto da colorare, in pixel */
  width: number | null;
  height: number | null;
  colors: number | null;
  zones: number | null;
  status: Status;
  created_at: string;
  updated_at: string;
}

export interface Publication {
  id: string;
  artwork_id: string;
  publish_at: string;
  featured: boolean;
  note: string | null;
}


/** Titolo predefinito salvato nel database (valore dati, non testo dell'interfaccia). */
export const UNTITLED = 'Senza titolo';
export const STATUSES: Status[] = ['bozza', 'pronta', 'archiviata'];
export const DIFFICULTIES: Difficulty[] = ['facile', 'medio', 'difficile'];

/** Categorie dell'opera nell'app: solo queste tre (vincolo anche nel database). */
export const CATEGORIES = ['Portrait', 'Landscape', 'Still Life'] as const;
