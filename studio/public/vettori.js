// Linee vettoriali (SVG) per il pacchetto e per il motore di colorazione (app.html):
// - sketch del blocco 2: forme piene tracciate dall'immagine ad alta risoluzione (nitide a qualsiasi zoom)
// - confini tra le zone (pezzi da colorare): ogni confine una volta sola, tratti morbidi
// Stesso metodo del motore: bordi dei pixel -> semplificazione (Ramer-Douglas-Peucker) -> curve quadratiche.
(function () {
  const f1 = (v) => Math.round(v * 10) / 10;

  function rdp(p, a, b, eps, out) {
    let md = 0, mi = -1; const [x1, y1] = p[a], [x2, y2] = p[b], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
    for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * p[i][0] - dx * p[i][1] + x2 * y1 - y2 * x1) / L; if (d > md) { md = d; mi = i; } }
    if (md > eps) { rdp(p, a, mi, eps, out); out.push(p[mi]); rdp(p, mi, b, eps, out); }
  }
  function semplificaChiuso(pts, eps) {
    let far = 0, fd = -1; for (let i = 1; i < pts.length; i++) { const d = (pts[i][0] - pts[0][0]) ** 2 + (pts[i][1] - pts[0][1]) ** 2; if (d > fd) { fd = d; far = i; } }
    const loop = pts.concat([pts[0]]), out = [pts[0]]; rdp(loop, 0, far, eps, out); out.push(loop[far]); rdp(loop, far, loop.length - 1, eps, out); return out;
  }
  function semplificaAperto(pts, eps) { const out = [pts[0]]; rdp(pts, 0, pts.length - 1, eps, out); out.push(pts[pts.length - 1]); return out; }
  // curve: k = fattore di scala verso le coordinate del pacchetto.
  // Ogni vertice viene arrotondato solo per R pixel: i tratti lunghi restano dritti e gli angoli quasi vivi
  // (prima la curva passava per i punti medi dei lati: un rettangolo diventava un'ellisse).
  const R = 2;
  const verso = (c, p, r) => { const dx = p[0] - c[0], dy = p[1] - c[1], L = Math.hypot(dx, dy) || 1, t = Math.min(0.5, r / L); return [c[0] + dx * t, c[1] + dy * t]; };
  function dChiuso(q, k) {
    const n = q.length, P = (x) => `${f1(x[0] * k)} ${f1(x[1] * k)}`;
    const a0 = verso(q[0], q[n - 1], R); let d = `M${P(a0)}`;
    for (let i = 0; i < n; i++) { const c = q[i], b = verso(c, q[(i + 1) % n], R), aN = verso(q[(i + 1) % n], c, R);
      d += `Q${P(c)} ${P(b)}`; if (Math.hypot(aN[0] - b[0], aN[1] - b[1]) > 0.05) d += `L${P(aN)}`; }
    return d + "Z";
  }
  function dAperto(q, k) {
    const P = (x) => `${f1(x[0] * k)} ${f1(x[1] * k)}`; let d = `M${P(q[0])}`;
    for (let i = 1; i < q.length - 1; i++) { const a = verso(q[i], q[i - 1], R), b = verso(q[i], q[i + 1], R); d += `L${P(a)}Q${P(q[i])} ${P(b)}`; }
    return d + `L${P(q[q.length - 1])}`;
  }

  /** Bordo delle aree dove mask=1 (anelli orientati: i buchi restano buchi con fill-rule nonzero). */
  function tracciaMaschera(mask, W, H, k, eps = 0.75) {
    const V = (x, y) => y * (W + 1) + x, e = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!mask[i]) continue;
      if (y === 0 || !mask[i - W]) e.push(V(x + 1, y), V(x, y));
      if (y === H - 1 || !mask[i + W]) e.push(V(x, y + 1), V(x + 1, y + 1));
      if (x === 0 || !mask[i - 1]) e.push(V(x, y), V(x, y + 1));
      if (x === W - 1 || !mask[i + 1]) e.push(V(x + 1, y + 1), V(x + 1, y)); }
    const out = new Map(); for (let j = 0; j < e.length; j += 2) { const l = out.get(e[j]); if (l) l.push(j); else out.set(e[j], [j]); }
    const usato = new Uint8Array(e.length / 2), parti = [];
    for (let j0 = 0; j0 < e.length; j0 += 2) { if (usato[j0 / 2]) continue; const pts = []; let j = j0;
      while (j >= 0 && !usato[j / 2]) { usato[j / 2] = 1; const v = e[j]; pts.push([v % (W + 1), (v / (W + 1)) | 0]); const l = out.get(e[j + 1]); j = -1; if (l) for (const c of l) if (!usato[c / 2]) { j = c; break; } }
      if (pts.length < 4) continue; const q = semplificaChiuso(pts, eps); if (q.length < 3) continue; parti.push(dChiuso(q, k)); }
    return parti.join("");
  }

  /** Confini tra zone diverse (e bordo esterno escluso): tratti condivisi, una volta sola. */
  function confiniZone(zona, W, H, eps = 0.75) {
    const VW = W + 1, segA = [], segB = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, a = zona[i];
      if (y > 0 && zona[i - W] !== a) { segA.push(y * VW + x); segB.push(y * VW + x + 1); }
      if (x > 0 && zona[i - 1] !== a) { segA.push(y * VW + x); segB.push((y + 1) * VW + x); } }
    const S = segA.length, adj = new Map(); const lega = (v, s) => { let l = adj.get(v); if (!l) { l = []; adj.set(v, l); } l.push(s); };
    for (let s = 0; s < S; s++) { lega(segA[s], s); lega(segB[s], s); }
    const usato = new Uint8Array(S), parti = [];
    const segui = (v0, s0) => { const pts = [[v0 % VW, (v0 / VW) | 0]]; let v = v0, s = s0;
      while (s >= 0 && !usato[s]) { usato[s] = 1; v = segA[s] === v ? segB[s] : segA[s]; pts.push([v % VW, (v / VW) | 0]);
        const l = adj.get(v); s = -1; if (l.length === 2) for (const c of l) if (!usato[c]) { s = c; break; } }
      return { pts, chiuso: v === v0 }; };
    const tratti = [];
    for (const [v, l] of adj) if (l.length !== 2) for (const s of l) if (!usato[s]) tratti.push(segui(v, s));
    for (let s = 0; s < S; s++) if (!usato[s]) tratti.push(segui(segA[s], s));
    for (const t of tratti) { if (t.pts.length < 2) continue;
      if (t.chiuso && t.pts.length > 4) parti.push(dChiuso(semplificaChiuso(t.pts.slice(0, -1), eps), 1));
      else parti.push(dAperto(semplificaAperto(t.pts, eps), 1)); }
    return parti.join("");
  }

  /** Maschera delle linee dallo sketch (PNG trasparente: alfa; altrimenti luminosità scura). */
  function mascheraSketch(img) {
    const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
    const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data, N = c.width * c.height, m = new Uint8Array(N);
    let trasparente = false; for (let i = 3; i < d.length; i += 4 * 97) if (d[i] < 250) { trasparente = true; break; }
    for (let i = 0; i < N; i++) { const o = i * 4;
      m[i] = trasparente ? (d[o + 3] >= 110 ? 1 : 0) : (0.299 * d[o] + 0.587 * d[o + 1] + 0.114 * d[o + 2] < 128 ? 1 : 0); }
    return { m, w: c.width, h: c.height };
  }

  /**
   * SVG delle linee nelle coordinate della mappa delle zone (W×H):
   *   <path id="sketch"> forme piene dello sketch · <path id="confini"> confini tra le zone (tratto)
   */
  async function creaSVGLinee({ sketch, zona, W, H, colore = "#1c1c1c" }) {
    let dSketch = "";
    if (sketch) { const img = sketch instanceof Blob ? await createImageBitmap(sketch) : sketch, s = mascheraSketch(img); dSketch = tracciaMaschera(s.m, s.w, s.h, W / s.w); }
    const dConfini = zona ? confiniZone(zona, W, H) : "";
    return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">\n` +
      `<!-- Color Game: linee vettoriali. #sketch = sketch del blocco 2 (forme piene); #confini = confini tra le zone da colorare -->\n` +
      `<path id="confini" fill="none" stroke="#6e6e6e" stroke-width="0.9" stroke-linejoin="round" stroke-linecap="round" d="${dConfini}"/>\n` +
      `<path id="sketch" fill="${colore}" d="${dSketch}"/>\n</svg>\n`;
  }

  window.Vettori = { creaSVGLinee, tracciaMaschera, confiniZone };
})();
