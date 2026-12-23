"use strict";
/* Français = langue source (et clés des données, pour que joueurs FR et EN partagent la même table).
   L'anglais est appliqué à l'affichage : dictionnaire exact, puis motifs, puis jargon de jeu et unités. */
let LANG = "fr";
const EN = Object.create(null), EN_INV = Object.create(null), MANQUE = new Set();
{
  const paire = (a, b) => { a.forEach((x, i) => { if (x && b[i]) EN[x] = b[i]; }); }, L = s => s.trim().split("\n");
  L(SORTS_TXT).forEach((l, i) => { const p = l.split("|"), [n, t] = L(EN_SORTS)[i].split("|"); EN[p[0]] = n; EN[p[13]] = t; EN_INV[n.toLowerCase()] = p[0]; });
  const mo = L(MONSTRES_TXT).map(l => l.split("|")); paire(mo.map(m => m[0]), EN_MONS.split("|")); paire(mo.map(m => m[7]).filter(Boolean), L(EN_TRAITS));
  for (const c in CLASSES) { const e = L(EN_CAP[c]); L(CLASSES[c].cap).forEach((l, i) => { const p = l.trim().split("|"), [n, t] = e[i].split("|"); EN[p[2]] = n; EN[p[3]] = t; }); }
  Object.assign(EN, EN_RACES, EN_CLASSES); OMAG_L.forEach((o, i) => { const [n, t] = L(EN_OMAG)[i].split("|"); EN[o.n] = n; EN[o.tx] = t; });
  for (const l of L(EN_UI)) { const i = l.indexOf("|"); EN[l.slice(0, i)] = l.slice(i + 1); }
}
const pied = n => String(Math.round(+String(n).replace(",", ".") / 1.5 * 5));
const JARGON = [
  [/(\d+(?:,\d+)?)\/(\d+(?:,\d+)?) m\b/g, (_, a, b) => pied(a) + "/" + pied(b) + " ft"], [/(\d+(?:,\d+)?) km\b/g, (_, a) => { const k = +a.replace(",", ".") / 1.5; return k + (k > 1 ? " miles" : " mile"); }],
  [/cône (\d+(?:,\d+)?) m/gi, (_, a) => pied(a) + " ft cone"], [/ligne (\d+(?:,\d+)?) m/gi, (_, a) => pied(a) + " ft line"], [/cube (\d+(?:,\d+)?) m/gi, (_, a) => pied(a) + " ft cube"],
  [/(\d+(?:,\d+)?) m\b(?!i)/g, (_, a) => pied(a) + " ft"], [/(\d+(?:,\d+)?) kg/g, (_, a) => String(+a.replace(",", ".") * 2) + " lb"],
  [/\bDD\b/g, "DC"], [/\bCA\b/g, "AC"], [/\bPV\b/g, "HP"], [/\bFP\b/g, "CR"], [/\bPX\b/g, "XP"], [/\bFOR\b/g, "STR"], [/\bSAG\b/g, "WIS"], [/\bpo\b/g, "gp"], [/\bpa\b/g, "sp"], [/\bpp\b/g, "pp"],
  ...Object.entries({ "contondants?": "bludgeoning", "perforants?": "piercing", "tranchants?": "slashing", "nécrotiques?": "necrotic", "radiants?": "radiant", "psychiques?": "psychic", "foudre": "lightning", "tonnerre": "thunder", "froid": "cold", "acide": "acid", "feu": "fire", "force": "force", "soins": "healing", "temporaires": "temporary", "temp\\.": "temp.", "affectés": "affected", "arme": "weapon", "au choix": "of your choice", "selon la couleur": "by color",
    "maximum de PV réduit d'autant": "HP maximum reduced by as much", "maximum de HP réduit d'autant": "HP maximum reduced by as much", "maximum de HP réduit": "HP maximum reduced", "agrippé": "grappled", "entravé": "restrained", "moitié si réussi": "half on a success", "même poison": "same poison", "allonge": "reach", "tiré": "pulled", "paralysé": "paralyzed", "\\(sauf elfe\\)": "(except elves)", "deux fois": "twice", "pétrifié": "petrified", "puis (\\S+) par tour à l'intérieur": "then $1 per round inside", "projeté à": "thrown", "se noie": "drowning", "enflamme : (\\S+) par tour": "ignites: $1 per round", "empoisonné": "poisoned", "à distance": "at range", "à terre": "prone", "peut avaler": "can swallow", "malédiction": "curse", "lycanthropie": "lycanthropy", "à la moitié de ses HP": "at half its HP", "mort à 0": "dead at 0", "s'accroche et draine (\\S+) par tour": "attaches and drains $1 per round", "cible charmée": "charmed target", "Force -": "Strength -",
    "finesse": "finesse", "légère": "light", "lourde": "heavy", "polyvalente": "versatile", "deux mains": "two-handed", "lancer": "thrown", "distance": "range", "chargement": "loading", "spéciale": "special",
    "humanoïde": "humanoid", "gobelinoïde": "goblinoid", "elfe": "elf", "mort-vivant": "undead", "monstruosité": "monstrosity", "bête": "beast", "créature artificielle": "construct", "démon": "demon", "diable": "devil", "fiélon": "fiend", "vase": "ooze", "dragon": "dragon", "élémentaire": "elemental", "géant": "giant", "fée": "fey", "nuée": "swarm", "vol": "fly", "nage": "swim", "escalade": "climb", "creuse": "burrow", "en loup": "as a wolf",
    "instantanée": "instantaneous", "permanente": "permanent", "personnelle": "self", "contact": "touch", "illimitée": "unlimited", "vue": "sight", "variable": "varies", "jours": "days", "tours?": "round", "et": "and", "ou": "or", "sur": "of", "ko": "ko" }).map(([a, b]) => [new RegExp("(?<![\\p{L}\\d])" + a + "(?!\\p{L})", "giu"), b]),
  [/\bTG\b/g, "Huge"], [/\bGig\b/g, "Gargantuan"], [/^G (?=[a-z])/, "Large "], [/^TP /, "Tiny "], [/^P (?=[a-z])/, "Small "], [/^M (?=[a-z])/, "Medium "], [/ : /g, ": "]
];
const jarg = s => { for (const [a, b] of JARGON) s = s.replace(a, b); return s; };
/* Garde-fou : jamais de phrase à moitié traduite */
const FRANCAIS = /[àâçéèêëîïôûùœ]|(?<!\p{L})(le|la|les|des|du|un|une|ton|ta|tes|et|ou|pour|avec|sans|sur|dans|par|au|aux|est|sont|ne|pas|ce|cette|qui|que|jet|sort)(?!\p{L})/iu;
const UNITES = /^[\d\s+\u2212\-,./()×dD%:·•●○°]*$/;
/* Traduit un fragment ; renvoie le fragment inchangé s'il est inconnu */
function trc(c, prof = 0) {
  if (EN[c] !== undefined) return EN[c]; if (UNITES.test(c)) return /^\d+,\d+$/.test(c) ? c.replace(",", ".") : c;
  for (const [r, f] of EN_REGLES) { const m = c.match(r); if (m) return typeof f === "string" ? f.replace(/\$(\d)/g, (_, i) => m[i] ?? "") : f(...m.slice(1)); }
  if (/^\p{Lu}/u.test(c)) { const b = c[0].toLowerCase() + c.slice(1); if (EN[b] !== undefined) return EN[b][0].toUpperCase() + EN[b].slice(1); } else { const b = c[0]?.toUpperCase() + c.slice(1); if (EN[b] !== undefined) return /\b(HP|AC|DC|CR|GM)\b/.test(EN[b]) ? EN[b] : EN[b].toLowerCase(); }
  /* « Gobelin 2 », « Bandit, capitaine, Dague » */
  { const m = c.match(/^(.+) (\d+)$/); if (m && EN[m[1]] !== undefined) return EN[m[1]] + " " + m[2]; const i = c.lastIndexOf(", "); if (i > 0 && EN[c.slice(0, i)] !== undefined) return EN[c.slice(0, i)] + ", " + trc(c.slice(i + 2), 1); }
  if (prof < 4) for (const [sep, re] of [[" · ", / · /], [". ", /(?<=[^\d])\. /], [", ", /, /]]) if (re.test(c)) { const p = c.split(re), t = p.map(x => trc(x.replace(/\.$/, ""), prof + 1) + (x.endsWith(".") ? "." : "")); if (t.some((x, i) => x !== p[i]) && !t.some(x => FRANCAIS.test(x))) return t.join(sep); }
  if (/\d/.test(c) || prof) { const j = jarg(c); if (j !== c && !FRANCAIS.test(j)) return j; }
  if (/\p{L}{2}/u.test(c) && !prof) MANQUE.add(c); return c;
}
const T = s => { if (LANG !== "en" || s == null) return s; const m = String(s).match(/^(\s*)([\s\S]*?)(\s*)$/); return m[2] ? m[1] + trc(m[2]) + m[3] : s; };
/* En anglais, les listes suivent l'ordre alphabétique anglais */
const triLang = l => LANG === "en" ? [...l].sort((a, b) => (a.niv ?? 0) - (b.niv ?? 0) || T(a.n).localeCompare(T(b.n), "en")) : l;
/* Pastille bleue discrète : contenu remplacé par une version libre de droits */
const PM = `<i class="pm" role="img" aria-label="Modifié pour droits d'auteur" title="Modifié pour droits d'auteur"></i>`;
const NOTE = n => MODIF.has(n) ? `<p class="mu pmt">${PM}<span>Nom modifié pour droits d'auteur</span></p>` : "";
function pastilles(r) {
  const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT), l = []; while (w.nextNode()) l.push(w.currentNode);
  for (const n of l) { const p = n.parentElement, t = n.data.trim(); if (!t || p.closest("option,textarea,button.bt,button.tg:not(.c),label,.pmt,[data-nt]") || p.querySelector(":scope>.pm")) continue; if (MODIF.has(t) || (t.includes(", ") && MODIF.has(t.slice(0, t.indexOf(", "))))) p.insertAdjacentHTML("beforeend", PM); }
}
function traduire(r) {
  if (r) pastilles(r);
  if (LANG !== "en" || !r) return; const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT, n => n.parentElement.closest("[data-nt],textarea,script,.dsc") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT), l = []; while (w.nextNode()) l.push(w.currentNode);
  for (const n of l) { const t = T(n.data); if (t !== n.data) n.data = t; }
  for (const e of r.querySelectorAll("[placeholder],[aria-label],[alt],[title]")) for (const a of ["placeholder", "aria-label", "alt", "title"]) if (e.hasAttribute(a) && !e.dataset.nt) { const v = e.getAttribute(a), t = T(v); if (t !== v) e.setAttribute(a, t); }
}
function choisirLangue(l, garder = true) { LANG = l === "en" ? "en" : "fr"; document.documentElement.lang = LANG; document.title = LANG === "en" ? "Tabletop RPG companion" : "Compagnon de table JDR"; for (const [q, t] of [["#de", "Lancer des dés"], ["#dlg > header button", "Fermer"]]) document.querySelector(q)?.setAttribute("aria-label", T(t)); if (garder && Store.s) { Store.s.opt.lang = LANG; Store.sauver(); rendre(); } }
globalThis.choisirLangue = choisirLangue;
