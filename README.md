# Color Game

Gioco "colora con i numeri" con generatore automatico di disegni. **Un solo sito** (un progetto Vercel), un solo database (Supabase `color-game`), un solo login del team.

| Indirizzo | Cartella | Cosa contiene | Chi lo usa |
|---|---|---|---|
| `/` | `mobile/` | **Demo**: app Flutter (la stessa che diventa Android e iOS) compilata per il web | tutti |
| `/admin/` | `admin/` | Admin (design Figma): **Catalogue** (opere, dettagli, modifica, data di uscita) e **Studio** (lista dei lavori) | team |
| `/studio/` | `studio/public/` | Editor dello Studio "New picture" (7 passi), aperto dalla scheda Studio dell'admin | team |
| `/api/*` | `api/proxy.js` → `studio/src/worker.js` | Proxy Gemini | team |
| — | `supabase/migrations/` | Tabelle opere, uscite, lavori dello Studio, `get_catalog()`, bucket | — |

Admin e Studio sono solo in inglese (design Figma). Differenze col vecchio sistema: documento "Figma_differenze" nel progetto Claude.

## Come comunicano
1. **Studio:** ogni lavoro si salva nella lista condivisa (`studio_pictures` + bucket privato `coloring/studio/<id>/`). "Upload to catalogue" (o "Upload" nella lista) mette il pacchetto del passo 7 nel catalogo e apre la scheda da completare.
2. **Admin → Demo:** l'admin salva opere (`artworks`), pacchetti (bucket pubblico `artworks`) e data di uscita (`publications`); la Demo chiama `get_catalog()` e vede solo le opere già uscite.
3. **Login unico:** Studio e Admin usano lo stesso account Supabase (email in `team_members`). Le API dello Studio accettano il token del team (o, come riserva, `APP_PASSWORD`).

## Vercel (un solo progetto)
- Root Directory: **vuota** (radice del repository). `vercel.json` alla radice fa tutto: `npm run build` → `scripts/build-site.mjs` costruisce `admin`, copia lo Studio e compila la Demo Flutter alla radice di `dist/`.
- Demo: su Vercel Flutter non c'è, quindi la build scarica Flutter **3.50.1** da GitHub (la prima volta qualche minuto in più). Se la build Flutter fallisce, il resto del sito viene pubblicato lo stesso e `/` mostra una pagina di avviso. Variabili facoltative: `SKIP_DEMO=1` (salta la Demo), `DEMO_REQUIRED=1` (fallisci la build se la Demo non si costruisce), `FLUTTER_VERSION`.
- Variabili d'ambiente: **`GEMINI_API_KEY`** (obbligatoria). Facoltative: `APP_PASSWORD` (riserva al login), `SUPABASE_URL` / `SUPABASE_ANON_KEY` (predefiniti: progetto `color-game`).
- Supabase → Authentication → URL Configuration: Site URL = indirizzo del sito; Redirect URLs = `<sito>/admin/` (per il link via email).

## In locale
- Tutto il sito: `npm run build` e servi `dist/` (le API servono Vercel o `studio/avvia.bat`).
- Solo Studio (Windows): `studio/avvia.bat` (serve `studio/.dev.vars` con `GEMINI_API_KEY` e `APP_PASSWORD`).
- Solo Admin: `admin/avvia_admin.bat` → http://localhost:5180/admin/
- Solo Demo / app mobile (serve Flutter 3.50.1): `cd mobile && flutter run -d chrome`; Android/iOS: `flutter run` con il telefono collegato.
