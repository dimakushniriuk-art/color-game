export interface ArtImage { path: string; caption?: string }

export interface Artwork {
  id: string;
  title: string;
  artist: string | null;
  year: string | null;
  category: string;
  difficulty: string;
  description: string;
  /** Source → Link */
  wiki_url: string | null;
  license: string | null;
  reference_number: string | null;
  iiif_manifest: string | null;
  images: ArtImage[];
  package_path: string | null;
  thumb_path: string | null;
  /** painting size in cm */
  height_cm: number | null;
  width_cm: number | null;
  /** package size in px */
  width: number | null;
  height: number | null;
  colors: number | null;
  zones: number | null;
  status: string;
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

/** Status shown in the design, computed from the publishing date. */
export type PubStatus = 'not_scheduled' | 'unpublished' | 'published';
export const STATUS_LABEL: Record<PubStatus, string> = {
  not_scheduled: 'Not scheduled',
  unpublished: 'Unpublished',
  published: 'Published',
};

export interface CatalogueRow extends Artwork {
  publish_at: string | null;
  pubStatus: PubStatus;
}

export interface StudioPicture {
  id: string;
  name: string;
  artwork_id: string | null;
  settings: Record<string, unknown>;
  prompts: Record<string, string>;
  has_sketch: boolean;
  has_package: boolean;
  created_at: string;
  updated_at: string;
}

export const CATEGORIES = ['Portrait', 'Landscape', 'Still Life'] as const;
export const UNTITLED = 'Untitled';
