# Color Game Admin

Admin del team, copiato dal design Figma "Admin panel" (solo inglese, font Outfit).

- **Login**: email e password Supabase; entrano solo le email in `team_members`.
- **Catalogue**: lista con filtri (All / Not scheduled / Unpublished / Published), ricerca, paginazione, menu ⋯ (Details, Edit, Publish now / Unpublish, Delete).
  Stato calcolato dalla data di uscita: nessuna data = *Not scheduled*, data futura = *Unpublished*, data passata = *Published*.
- **Details / Edit**: Preview (originale) e Outlined (sketch) dal pacchetto; campi Name, Author, Year, Category, Height/Width (cm), Publishing date, Source (Link, License, Reference Number, IIIF Manifest). "Fill details automatically" compila i campi da un link artic.edu.
- **Studio**: lista condivisa dei lavori (`studio_pictures`), Upload nel catalogo, Edit apre l'editor `/studio/?id=…`, New picture apre l'editor vuoto.

Avvio in locale: `npm install && npm run dev` (oppure `avvia_admin.bat`) → http://localhost:5180/admin/

Database: `supabase/migrations/` (in particolare `20261202_figma_admin_studio.sql` per i campi Source e la tabella `studio_pictures`).
