-- Design Figma (02/12/2026): campi "Source" della scheda e lista condivisa dello Studio.
-- Solo aggiunte: il codice vecchio continua a funzionare.

-- Scheda dell'opera: licenza, numero di riferimento del museo, manifest IIIF (wiki_url = Link della fonte).
alter table public.artworks add column if not exists license text;
alter table public.artworks add column if not exists reference_number text;
alter table public.artworks add column if not exists iiif_manifest text;

-- Lavori dello Studio, condivisi dal team (prima stavano solo nel browser).
-- I file stanno nel bucket privato "coloring", cartella studio/<id>/:
--   base.jpg (originale), sketch.png, seg.png, thumb.jpg, outline.jpg, package.zip (pacchetto del passo 7)
create table if not exists public.studio_pictures (
  id          uuid primary key default gen_random_uuid(),
  name        text not null default 'Untitled',
  artwork_id  uuid references public.artworks(id) on delete set null, -- valorizzato = "Uploaded"
  settings    jsonb not null default '{}'::jsonb,  -- valori dei cursori e scelte dei passi
  prompts     jsonb not null default '{}'::jsonb,  -- p1/p2/p3 usati per questo lavoro
  has_sketch  boolean not null default false,
  has_package boolean not null default false,
  created_by  uuid default auth.uid() references auth.users(id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists studio_pictures_updated_idx on public.studio_pictures (updated_at desc);

drop trigger if exists studio_pictures_touch on public.studio_pictures;
create trigger studio_pictures_touch before update on public.studio_pictures
  for each row execute function private.touch_updated_at();

alter table public.studio_pictures enable row level security;
drop policy if exists studio_pictures_team on public.studio_pictures;
create policy studio_pictures_team on public.studio_pictures for all to authenticated
  using (private.is_team_member()) with check (private.is_team_member());
