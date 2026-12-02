# Arte da colorare

Trasforma un'opera d'arte in una pagina da colorare con i numeri, con colori presi dall'originale (anche su matite reali), e la colori sul telefono.

**Avvio su Windows:** doppio clic su `avvia.bat` (serve solo Node.js; al primo avvio installa da solo i componenti). Si apre `http://localhost:8787`.

## Pagine

| Pagina | A cosa serve |
|---|---|
| `/` **New picture** | Editor dello Studio (design Figma, 7 passi), aperto dalla scheda Studio dell'admin; `?id=<lavoro>` riapre un lavoro salvato |
| `/app.html` **App Colora** | Il gioco del passo 7 (in modalità `studio=1` la barra sta nella pagina dell'editor) |

## Passi (design Figma)

1. **Browse picture** — carica l'opera.
2. **Sketch** — Gemini disegna lo sketch (Auto-generate, oppure modello/risoluzione/varianti + Apply). Prompt 1 con preset.
3. **Segmentation and colors** (calcolo locale) — pezzi col colore prevalente dei pixel reali; viso; vista; contorni di Gemini; Prompt 2 alternativo.
4. **Sketch + real overlay** — allineamento (Auto-align, Shift, Scale).
5. **Dominant colors** — Detect color, tavolozza, zone minime, sfumature; Prompt 3 alternativo.
6. **Color with numbers** — stile pagina, numeri.
7. **Demo** — si colora come nell'app; **Upload to catalogue**, **Save** (lista condivisa dello Studio), **Save ZIP**.

Il login è quello dell'admin: senza sessione l'editor rimanda a `/admin/`.

## App Colora
Tocca una zona per colorarla col colore scelto in basso. Due dita / rotella per lo zoom, trascina per spostarti, ↶ annulla, 👁 tieni premuto per vedere l'originale. Opzione "solo il colore giusto". I progressi si salvano da soli.
Sul telefono: metti online il progetto (sotto), apri `…/app.html` e scegli "Aggiungi a schermata Home": funziona come un'app, anche senza internet.

## Metterlo online (Cloudflare, gratis)
```
npx wrangler login
npx wrangler secret put GEMINI_API_KEY
npx wrangler secret put APP_PASSWORD
npx wrangler deploy
```

## Pacchetto ZIP (per app future)
`immagini/` originale, sketch, colorate, pagine · `vettoriale/` SVG (zone con `id` e `data-colore`) · `stampa/` PDF · `dati/zone.json` (tavolozza con matite, zone con colore/area/posizione numero, parametri, prompt) · `dati/mappa_zone.png` (id zona = R + G·256 + B·65536) · `dati/legenda.csv`.

## Note
- I codici colore delle matite sono approssimazioni da schermo (fonte: jennyscrayoncollection.com): verifica con una prova su carta.
- La chiave Gemini sta solo nel server (`.dev.vars` in locale, "secret" su Cloudflare). Non condividere lo zip del progetto se contiene `.dev.vars`.
