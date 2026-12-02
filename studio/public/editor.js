// Studio editor (Figma "New picture"): page behaviour around the engine in index.html.
// Header, foldable prompts, collapsible steps 4–6, step 5 reset, step 7 toolbar driving the demo frame.
"use strict";
(function () {
  const el = (id) => document.getElementById(id);

  // ---------- header ----------
  el("btnEsci").onclick = async () => { await window.team.client.auth.signOut(); location.href = "/admin/"; };

  // ---------- step 1: the whole empty box opens the file picker ----------
  el("telaOrig").addEventListener("click", (e) => { if (!document.getElementById("cvOrig") && !e.target.closest("#btnFile")) el("fileOrig").click(); });

  // ---------- prompts: closed by default, open on click ----------
  document.querySelectorAll(".prompt .fold").forEach((b) => b.addEventListener("click", () => b.parentElement.classList.toggle("aperto")));

  // ---------- steps 4–6: arrow opens/closes ----------
  document.querySelectorAll(".step.chiudibile .step-head").forEach((h) => h.addEventListener("click", () => h.parentElement.classList.toggle("chiuso")));

  // ---------- step 5: Reset = engine defaults, then recalculate ----------
  const DEFAULT_5 = { kRange: 60, kNum: 60, soglia: 150, chiusura: 1, gap: 10, tavolozza: "libera", minArea: 30, toni: 3, vista: "piatta" };
  el("btnResetCol").onclick = () => {
    for (const [k, v] of Object.entries(DEFAULT_5)) { el(k).value = v; try { localStorage.setItem("lab_" + (k === "kNum" ? "k" : k), v); } catch (e) {} }
    el("lineeSopra").checked = true;
    etichette(); sincronizzaNumeri(); ricalcola(); if (st.res) disegnaRisultati();
  };

  // ---------- dropdowns (Fit to screen, More) ----------
  document.querySelectorAll(".dd").forEach((dd) => {
    dd.querySelector(":scope > .btn").addEventListener("click", (e) => { e.stopPropagation(); const o = dd.classList.toggle("aperto"); document.querySelectorAll(".dd").forEach((x) => x !== dd && x.classList.remove("aperto")); if (!o) return; });
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".dd-menu")) document.querySelectorAll(".dd.aperto").forEach((x) => x.classList.remove("aperto")); });

  // ---------- step 7 toolbar → demo frame (same origin: drives its own controls) ----------
  const demo = () => { try { const w = el("frameApp").contentWindow; return w && w.document && w.document.getElementById("tavolozza") ? w : null; } catch (e) { return null; } };
  const opt = (id) => { const w = demo(); return w && w.document.getElementById(id); };
  document.querySelectorAll("[data-opt]").forEach((c) => c.addEventListener("change", () => {
    const o = opt(c.dataset.opt); if (!o) return; o.checked = c.checked; o.dispatchEvent(new Event("change", { bubbles: true })); o.dispatchEvent(new Event("input", { bubbles: true }));
  }));
  el("tbRestart").onclick = () => { const b = opt("btnAzzera"); if (b) b.click(); };
  document.querySelectorAll("[data-zoom]").forEach((b) => b.addEventListener("click", () => {
    const w = demo(); if (!w) return; el("ddFit").classList.remove("aperto");
    const a = w.document.getElementById("area").getBoundingClientRect();
    if (b.dataset.zoom === "fit") w.document.getElementById("btnCentra").click();
    else if (typeof w.zoomIn === "function") w.zoomIn(a.width / 2, a.height / 2, b.dataset.zoom === "in" ? 1.25 : 0.8);
  }));
  // "Show original": the demo shows the original while its eye button is pressed
  el("tbOrig").addEventListener("change", () => {
    const b = opt("btnOcchio"); if (!b) return;
    b.dispatchEvent(new PointerEvent(el("tbOrig").checked ? "pointerdown" : "pointerup", { bubbles: true }));
  });
  // when a new demo loads: copy the toolbar state into it
  window.sincronizzaDemo = () => {
    el("tbOrig").checked = false;
    document.querySelectorAll("[data-opt]").forEach((c) => { const o = opt(c.dataset.opt); if (o) { c.checked = o.checked; c.disabled = o.disabled; } });
  };
})();

// ranges: dark part = value (CSS variable --p); values also change from code, so refresh often
(function () {
  const pinta = () => document.querySelectorAll('input[type=range]').forEach((r) => {
    const p = ((Number(r.value) - Number(r.min)) / (Number(r.max) - Number(r.min) || 1)) * 100;
    r.style.setProperty('--p', p.toFixed(1) + '%');
  });
  document.addEventListener('input', pinta); setInterval(pinta, 400); pinta();
})();
