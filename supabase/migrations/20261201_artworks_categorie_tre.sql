-- Categorie dell'opera nell'app: solo Portrait, Landscape, Still Life.
update public.artworks set category = 'Portrait' where category not in ('Portrait','Landscape','Still Life');
alter table public.artworks alter column category set default 'Portrait';
alter table public.artworks drop constraint if exists artworks_category_check;
alter table public.artworks add constraint artworks_category_check check (category in ('Portrait','Landscape','Still Life'));
