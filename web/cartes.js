"use strict";
/* Pièces du jeu : gemmes, cartes, pions, onglets et table animée. Formes dessinées pour cette appli. */
const GEM = {
  mana: ["M20 2 37 12v20L20 42 3 32V12z", "M20 2 37 12 20 20 3 12z"],
  pv: ["M20 41C9 33 2 25 2 15 2 8 7 3 13 3c3 0 6 2 7 5 1-3 4-5 7-5 6 0 11 5 11 12 0 10-7 18-18 26z", "M13 7c-4 0-7 3-7 8 0 2 0 3 1 5 2-6 5-9 10-10-1-2-2-3-4-3z"],
  ca: ["M20 2 37 8v13c0 11-7 17-17 21C10 38 3 32 3 21V8z", "M20 2 3 8v13c0 11 7 17 17 21z"],
  fp: ["M12 3h16l10 12-18 27L2 15z", "M12 3h16l10 12H2z"],
  q: ["M4 6h32v32H4z", "M4 6h32v8H4z"]
};
const gemme = (t, v, o = {}) => { const e = o.b ? "button" : "span"; return `<${e} class="gem g-${t} ${o.c || ""}" ${o.b ? `data-do="${esc(o.b)}"` : ""} ${o.l ? `aria-label="${esc(o.l)}"` : ""}><svg viewBox="0 0 40 44" aria-hidden="true"><path class="o" d="${GEM[t][0]}"/><path class="h" d="${GEM[t][1]}"/></svg><b class="${String(v).length > 2 ? "l" : ""}">${v}</b></${e}>`; };

/* Illustration d'une carte selon ce qu'elle fait */
const TYD = /(feu|froid|foudre|tonnerre|acide|poison|nécrotiques|radiants|psychiques|force|soins|perforants|tranchants|contondants)/;
const artSort = s => { const m = TYD.exec(s.dg || ""); return m ? m[1] : s.us === "s" ? "soins" : s.us === "m" ? "m" : s.ec || "div"; };
const OBR = Object.entries(P_OB).map(([k, v]) => [new RegExp("(^|[^a-zà-ÿœ])(" + k + ")", "i"), v]);
const artObj = n => (OBR.find(([r]) => r.test(n)) || [0, "Knapsack"])[1];
const artArme = a => P_AR[a.b] || P_AR[ARMES.find(x => a.n?.toLowerCase().startsWith(x.n.toLowerCase()))?.n] || (OBR.find(([r]) => r.test(a.n)) || [0, "Broadsword"])[1];
const TEINTE = { A: "a", B: "b", R: "r", G: "g" };

/* Carte : k cadre (a action, b bonus, r réaction, g gratuit, n neutre), pi ou im dessin, ac teinte du dessin, n nom, tx texte, g gemmes, d clic, f boutons */
const carte = o => `<article class="ct k-${o.k || "n"} ${o.c || ""}"><${o.d ? `button data-do="${esc(o.d)}"` : "div"} class="cb"><span class="ar ${o.ac || ""}">${o.im || pic(o.pi)}</span><b class="nm ${o.n.length > 17 ? "lg" : ""}" ${o.nt ? 'data-nt="1"' : ""}>${esc(o.n)}</b><span class="tx">${o.tx || ""}</span></${o.d ? "button" : "div"}>${o.g || ""}${o.f ? `<div class="cf">${o.f}</div>` : ""}</article>`;
const grille = l => `<div class="mn">${l.join("")}</div>`;

/* Pion du plateau */
const pion = o => `<div class="pn ${o.c || ""}">${o.d ? `<button class="pf" data-do="${esc(o.d)}" aria-label="${esc(o.nom)}">` : `<div class="pf">`}${o.v}${o.d ? "</button>" : "</div>"}${o.g || ""}<span class="pnl"><b class="${o.nom.split(/\s/).some(m => m.length > 9) ? "lg" : ""}">${esc(o.nom)}</b>${o.s || ""}</span></div>`;

/* Onglets d'un écran : le choix est gardé dans UI.st */
const st_ = (k, d) => UI.st[k] ?? d;
const onglets = (k, cur, l) => `<div class="ong" role="group" aria-label="Rubriques">${l.map(([v, t, i, n]) => `<button aria-pressed="${cur === v}" data-do="st|${k}|${v}">${i ? pic(i) : ""}<span>${t}</span>${n ? `<i class="nb1">${n}</i>` : ""}</button>`).join("")}</div>`;

/* ---------- Repères : où trouver quoi ---------- */
const REPERES = {
  joueur: { fiche: "Ton personnage : caractéristiques, attaques, pouvoirs et notes.", sorts: "Tes cristaux de magie et tes sorts en cartes. Touche une carte pour la lancer.", tour: "Le plateau. Choisis Action, Bonus ou Réaction, puis joue une carte.", sac: "Ta bourse, tes potions et ton équipement. Touche une carte pour la modifier.", groupe: "Tes alliés, les échanges, ce que vous savez et le journal." },
  mj: { groupe: "Les fiches de tes joueurs, leurs PV et les échanges.", bete: "Les créatures. Le bouton + prépare une rencontre, puis envoie-la au combat.", tour: "Le plateau : ennemis en haut, héros en bas. Touche un pion pour agir dessus.", camp: "Quêtes, PNJ, lieux et notes. Tu choisis ce que les joueurs voient.", outils: "PNJ, trésors, noms, pièges : tout pour improviser." }
};
const bulle = k => { const c = Store.s.role + "." + k; return Store.s.opt.vus?.includes(c) ? "" : `<div class="bul"><p>${REPERES[Store.s.role][k]}</p>${btn("Compris", "compris|" + c, "s pl")}</div>`; };

/* ---------- Table animée : volutes lentes sur un tout petit canevas agrandi ---------- */
const Fond = (() => {
  const TONS = { joueur: [[33, 12, 20], [48, 16, 28], [66, 21, 37], [87, 28, 47], [109, 38, 55]], mj: [[8, 26, 31], [11, 37, 43], [14, 49, 56], [18, 63, 70], [27, 80, 84]] };
  let cv, cx, im, w = 0, h = 0, t = Math.random() * 60, mode = "joueur", der = 0;
  const calme = globalThis.matchMedia?.("(prefers-reduced-motion:reduce)");
  function taille() { const p = Math.max(6, Math.sqrt(innerWidth * innerHeight / 11000)); w = Math.max(24, Math.ceil(innerWidth / p)); h = Math.max(24, Math.ceil(innerHeight / p)); cv.width = w; cv.height = h; im = cx.createImageData(w, h); }
  function dessiner() {
    const P = TONS[mode], d = im.data, e = 1 / Math.max(w, h); let o = 0;
    for (let y = 0; y < h; y++) { const v = (y - h / 2) * e * 3.4; for (let x = 0; x < w; x++) {
      const u = (x - w / 2) * e * 3.4, a = Math.sin(u * 1.7 + t * .23 + 1.6 * Math.sin(v * 1.9 - t * .11)), b = Math.sin(v * 2.1 - t * .17 + 1.5 * Math.sin(u * 1.4 + t * .09 + a)), c = Math.sin((u - v) * 1.5 + a * 1.4 + b * 1.7), q = P[Math.min(4, Math.max(0, (c * .7 + b * .3 + 1) * 2.5 | 0))];
      d[o++] = q[0]; d[o++] = q[1]; d[o++] = q[2]; d[o++] = 255;
    } }
    cx.putImageData(im, 0, 0);
  }
  function boucle(n) { requestAnimationFrame(boucle); if (n - der < 125 || document.hidden || document.querySelector("dialog[open]") || calme?.matches) return; der = n; t += .11; dessiner(); }
  return {
    lancer() { cv = document.querySelector("#fond"); cx = cv?.getContext?.("2d", { alpha: false }); if (!cx) return; taille(); dessiner(); addEventListener("resize", () => { taille(); dessiner(); }); requestAnimationFrame(boucle); },
    ton(m) { if (m !== mode && cx) { mode = m; dessiner(); } else mode = m; }
  };
})();
