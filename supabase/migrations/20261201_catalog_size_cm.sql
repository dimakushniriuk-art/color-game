-- get_catalog(): also return the painting size in cm (artworks.height_cm / width_cm),
-- shown by the app under the picture ("100 cm / 81 cm"). Additive: older apps ignore the new keys.
CREATE OR REPLACE FUNCTION public.get_catalog()
 RETURNS json
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  with uscite as (
    select distinct on (a.id) a.*, p.publish_at, p.featured
    from public.publications p join public.artworks a on a.id = p.artwork_id
    where p.publish_at <= now() and a.package_path is not null and a.status <> 'archiviata'
    order by a.id, p.publish_at desc
  )
  select json_build_object(
    'now', now(),
    'next_at', (select min(p.publish_at) from public.publications p join public.artworks a on a.id = p.artwork_id
                where p.publish_at > now() and a.package_path is not null and a.status <> 'archiviata'),
    'daily_id', (select u.id from uscite u where u.featured order by u.publish_at desc limit 1),
    'items', coalesce((select json_agg(json_build_object(
        'id', u.id, 'title', u.title, 'category', u.category, 'difficulty', u.difficulty,
        'artist', u.artist, 'year', u.year, 'description', u.description,
        'packagePath', u.package_path, 'thumbPath', u.thumb_path,
        'imagePath', u.images->0->>'path', 'publishedAt', u.publish_at,
        'heightCm', u.height_cm, 'widthCm', u.width_cm
      ) order by u.publish_at desc) from uscite u), '[]'::json)
  );
$function$;
