-- Scheda dell'opera: altezza e larghezza del dipinto in cm (wiki_url diventa "Link all'immagine").
alter table public.artworks add column if not exists height_cm numeric(8,1) check (height_cm is null or height_cm > 0);
alter table public.artworks add column if not exists width_cm numeric(8,1) check (width_cm is null or width_cm > 0);
comment on column public.artworks.height_cm is 'Altezza del dipinto in cm';
comment on column public.artworks.width_cm is 'Larghezza del dipinto in cm';
comment on column public.artworks.wiki_url is 'Link all''immagine / fonte';
