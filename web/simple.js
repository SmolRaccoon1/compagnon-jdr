"use strict";
/* Mode simple : toute la fiche sur une page, façon feuille de papier.
   Survol à la souris ou appui : la description s'affiche dans une bulle. */
const simple = () => !!Store.s.opt.simple && !estMJ() && !!moi();
const inf = (k, a, h, c = "") => `<button class="in ${c}" data-inf="${esc(k + "|" + a)}">${h}</button>`;
function vSimple(p) {
  const k = calc(p), i = p.id, e = emplacements(p, k), co = D(CO()), moiC = co?.on && co.l.find(x => x.pj === i), aMoi = moiC && moiC.id === co.cur, L = (v, n, d, x = "") => `<button class="fs-l ${x}" data-do="${d}"><i></i><b>${v}</b><span>${n}</span></button>`;
  const li = p.sorts.map(x => SORT(p, x.n) && { ...SORT(p, x.n), pr: x.p }).filter(Boolean), nv = [...new Set([...li.map(s => s.niv), ...e.map(x => x.niv)])].sort((a, b) => a - b), mag = li.length || e.length;
  const boite = (t, h, c = "") => `<section class="fs-b ${c}"><h2>${t}</h2>${h}</section>`, caps = capacites(p, k);
  return `<div class="fs">${moiC ? `<div class="fs-t"><b>${aMoi ? "À toi de jouer !" : "Combat, round " + co.rd}</b>${p.iniC !== co.cid ? btn("Lancer l'initiative", "ini|" + i, "s pl") : aMoi ? btn("Fin de mon tour", "fin|" + i, "s pl") : ""}</div>` : ""}${alertes(p, k)}
  <header class="fs-h"><h1 data-nt="1">${esc(p.nom || T("Sans nom"))}</h1><dl>${[["Classe et niveau", `<span>${esc(p.cl)}</span> ${k.niv}`], ["Sous-classe", nomSous(p) ? `<span>${esc(nomSous(p))}</span>` : `<button class="in" data-do="ouvrir|perso|${i}">${k.niv >= nivSous(p.cl) ? "Choisir" : "–"}</button>`], ["Race", inf("race", "", esc(nomRace(p)))], ["Historique", `<span data-nt="1">${esc(p.hist || "–")}</span>`], ["Alignement", esc(p.align || "–")], ["Expérience", +p.px || 0]].map(([t, v]) => `<div><dd>${v}</dd><dt>${t}</dt></div>`).join("")}</dl></header>
  <div class="fs-g"><div class="fs-c">
    <div class="fs-car">${CARS.map(([c, n]) => `<button data-do="test|${i}|${c}" aria-label="Test de ${n}"><span>${n}</span><b>${sg(k.m[c])}</b><i>${k.car[c]}</i></button>`).join("")}</div>
    <p class="fs-m"><b>${sg(k.pb)}</b> <span>Bonus de maîtrise</span></p>
    ${boite("Jets de sauvegarde", CARS.map(([c, n]) => L(sg(k.sv[c]), n, `sauv|${i}|${c}`, k.mait(c) ? "m" : "")).join(""))}
    ${boite("Compétences", COMPS.map(([n]) => L(sg(k.comp(n)), n, `comp|${i}|${esc(n)}`, p.comp[n] ? (+p.comp[n] === 2 ? "m x" : "m") : "")).join(""))}
    <p class="fs-m"><b>${k.pp}</b> <span>Perception passive</span></p>
  </div><div class="fs-c">
    <div class="fs-3"><div><b>${k.ca}</b><span>CA</span></div><button data-do="ini|${i}"><b>${sg(k.ini)}</b><span>Initiative</span></button><div><b>${m_(k.vit)}</b><span>Vitesse</span></div></div>
    <section class="fs-b fs-pv"><h2>Points de vie</h2><div>${btn("\u2212", `pv|${i}|-1`, "p", 'aria-label="Un PV de moins"')}<label><input id="pv_s" data-pv="${i}" inputmode="text" autocomplete="off" value="${+p.pv}" aria-label="Points de vie actuels"><span>/ ${k.pvm}</span></label>${btn("+", `pv|${i}|1`, "v", 'aria-label="Un PV de plus"')}</div>
      <p class="mu">Tape 12, ou -5 pour des dégâts, +8 pour un soin.</p><div class="fs-pt"><label>Temporaires <input id="pvt_s" data-f="${i}/pvt" data-n inputmode="numeric" value="${+p.pvt || 0}"></label><span><span>Dés de vie</span> <b>${k.niv - cl01(p.dvu, 0, k.niv)}/${k.niv} d${k.dv}</b></span></div></section>
    ${boite("Attaques", armes(p).map((a, j) => { const c = armeCalc(p, k, a); return `<div class="fs-a">${inf("arme", j, esc(a.n))}<button data-do="att|${i}|${j}" aria-label="Attaquer avec ${esc(a.n)}">${sg(c.b)}</button><button data-do="degarme|${i}|${j}" aria-label="Dégâts de ${esc(a.n)}">${esc(c.d)}</button></div>`; }).join("") || `<p class="mu">Aucune arme pour l'instant.</p>`)}
    ${mag ? boite("Sorts", `${k.inc ? `<p class="fs-dd"><span>${X("DD", "DC")} ${k.dd}</span> <span>Attaque ${sg(k.att)}</span></p>` : ""}${nv.map(n => { const em = e.filter(x => x.niv === n), l = li.filter(s => s.niv === n); return `<div class="fs-n"><h3>${n ? "Niveau " + n : "Sorts mineurs"}</h3>${em.map(x => `<span class="fs-e">${Array.from({ length: x.max }, (_, j) => `<button class="${j < x.max - x.pris ? "" : "v"}" data-do="emp|${i}|${x.k}|${j < x.max - x.pris ? 1 : -1}" aria-label="${j < x.max - x.pris ? "Emplacement libre : dépenser" : "Emplacement dépensé : rendre"}"></button>`).join("")}</span>`).join("")}</div><div class="fs-w">${l.map(s => inf("sort", s.n, esc(s.n), s.niv && k.cl.prep && !s.pr ? "np" : "")).join("")}</div>`; }).join("")}`) : ""}
  </div><div class="fs-c">
    ${boite("Équipement", `<button class="fs-or" data-do="ouvrir|or|${i}">${esc(sousDe(p.or))}</button><p class="fs-ar"><b>${esc(p.arm)}</b>${p.bcl ? " <span>avec bouclier</span>" : ""}</p><div class="fs-w">${p.inv.map(x => inf("obj", x.id, `${+x.q > 1 ? `<small>${+x.q} ×</small> ` : ""}<span>${esc(x.n)}</span>`, +x.q > 0 ? "" : "np")).join("") || `<p class="mu">Sac vide.</p>`}</div>`)}
    ${boite("Capacités et traits", `<div class="fs-w">${k.ra.t.map((t, j) => inf("trait", j, esc(titreTrait(t)))).join("")}${caps.map((c, j) => { const r = c.res && k.res.find(x => x.k === c.res); return inf("cap", j, `<span>${esc(c.n)}</span>${r && r.max < 99 ? ` <small>${r.max - cl01(p.res[r.k], 0, r.max)}/${r.max}</small>` : ""}`); }).join("")}</div>`)}
    ${p.langues ? boite("Langues et maîtrises", `<p class="dsc" data-nt="1">${esc(p.langues)}</p>`) : ""}
    ${boite("Notes", `<textarea id="notes_s" data-f="${i}/notes" aria-label="Notes du personnage" placeholder="Historique, objectifs, liens…">${esc(p.notes)}</textarea>`)}
  </div></div>
  <div class="rg fs-p">${btn(pic("TreasureMap") + "Plateau", "plan", "a")}${btn(ic("plus") + "Lien AideDD", "ouvrir|lien|" + i, "v")}${btn(ic("plus") + X("Sort", "Spell"), "ouvrir|ajsorts|" + i)}${btn(ic("plus") + "Objet", "ouvrir|objet|" + i)}${btn(ic("ed") + "Modifier", "ouvrir|perso|" + i)}${btn("Repos court", "ouvrir|repos|" + i)}${btn("Repos long", "reposlong|" + i)}</div></div>`;
}
const titreTrait = t => { const m = String(t).match(/^([^.:]{2,48})[.:]\s/); return m ? m[1] : String(t).length > 46 ? String(t).slice(0, 44) + "…" : String(t); };

/* ---------- Bulle de description ---------- */
const Bulle = {
  el: null, de: null, fixe: false, t: 0,
  contenu(q) {
    const p = moi(); if (!p) return null; const j = q.indexOf("|"), k = q.slice(0, j), a = q.slice(j + 1), i = p.id, c = calc(p), lien = (u, ch) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">Voir sur AideDD</a>${ch && globalThis.AndroidJDR?.lirePage ? btn("Charger le texte complet", `liende|${i}|${u}`, "s") : ""}`, brut = t => `<p class="dsc" data-nt="1">${esc(t)}</p>`;
    if (k === "sort") { const s = SORT(p, a), x = p.sorts.find(y => y.n === a), tl = x?.tl || (s?.src !== undefined && s.src !== "" ? s.tx : ""), u = s?.src || (s && !s.perso && !MODIF.has(a) ? "https://www.aidedd.org/dnd/sorts.php?" + lienDD(a) : ""); return s && [s.n, `<p class="mu"><span>${s.niv ? "Niveau " + s.niv : "Sort mineur"}</span>${s.ec ? `, <span>${ECOLES[s.ec]}</span>` : ""}. <span>${esc(TEMPS[s.t] || s.t)}</span>${[s.po, s.du].filter(Boolean).map(y => `, <span>${esc(y)}</span>`).join("")}${s.c ? `, <span>Concentration</span>` : ""}</p>${tl ? brut(tl) : `<p>${esc(s.tx)}</p>`}`, btn("Lancer", `ouvrir|sort|${i}|${a}`, "s p") + (u ? lien(u, !tl) : "")]; }
    if (k === "obj") { const x = p.inv.find(y => String(y.id) === a); if (!x) return null; const u = lienAide(x.src) || (OMAG[x.n] && !MODIF.has(x.n) ? "https://www.aidedd.org/dnd/om.php?vf=" + slugMag(x.n) : ""), t = x.tx || aideObj(x.n) || OMAG[x.n]?.tx || ""; return [x.n, `${x.dg ? `<p>Rend ${esc(x.dg)} PV.</p>` : ""}${x.src ? brut(t) : `<p>${esc(t || "Pas de description. Touche Modifier pour en écrire une.")}</p>`}${special(x) ? `<div class="et">${effH(x)}</div>` : ""}`, (x.dg && +x.q > 0 ? btn("Boire", `boire|${i}|${a}`, "s p") : "") + btn("Modifier", `ouvrir|objet|${i}|${a}`, "s") + (u ? lien(u) : "")]; }
    if (k === "arme") { const w = armes(p)[a]; if (!w) return null; const z = armeCalc(p, c, w), o = w.inv && p.inv.find(y => String(y.id) === w.inv); return [w.n, `<p><b>${sg(z.b)}</b> <span>au toucher</span>, <b>${esc(z.d)}</b></p>${z.pr ? `<p>${esc(z.pr)}</p>` : ""}${o?.tx ? `<p>${esc(o.tx)}</p>` : ""}`, btn("Modifier", w.inv ? `ouvrir|objet|${i}|${w.inv}` : `ouvrir|arme|${i}|${a}`, "s")]; }
    if (k === "cap") { const x = capacites(p, c)[a]; return x && [x.n, x.sc ? brut(x.tx) : `<p>${esc(x.tx)}</p>`, btnCap(p, c, x)]; }
    if (k === "trait") { const t = c.ra.t[a]; return t && [titreTrait(t), p.race === "Autre" && p.rx ? brut(t) : `<p>${esc(t)}</p>`, ""]; }
    if (k === "race") { const u = p.race === "Autre" && lienAide(p.rx?.src); return [nomRace(p), `<div class="et">${CARS.filter(([z]) => c.ra.b[z]).map(([z, n]) => `<span class="tg c">${n} ${sg(c.ra.b[z])}</span>`).join("")}<span class="tg">Vitesse ${m_(c.ra.v)}</span></div>${c.ra.nuit ? "<p>Vision dans le noir.</p>" : ""}${c.ra.t.map(t => p.race === "Autre" && p.rx ? brut(t) : `<p>${esc(t)}</p>`).join("")}`, u ? lien(u) : ""]; }
    return null;
  },
  voir(b, fixe) {
    const r = this.contenu(b.dataset.inf); if (!r) return this.cacher(); clearTimeout(this.t); if (!this.el) { this.el = document.createElement("div"); this.el.id = "bulle"; this.el.setAttribute("role", "status"); document.body.append(this.el); this.el.addEventListener("pointerenter", () => clearTimeout(this.t)); this.el.addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && !this.fixe) this.tard(); }); }
    this.el.innerHTML = `<h3 data-nt="${b.dataset.inf.startsWith("trait") ? 1 : 0}">${esc(r[0])}</h3><div class="bu-t" tabindex="0">${r[1]}</div>${r[2] ? `<div class="bu-b">${r[2]}</div>` : ""}`; traduire(this.el); this.de = b.dataset.inf; this.fixe = !!fixe; const s = this.el.style; s.display = "grid"; s.left = s.top = "0"; const q = b.getBoundingClientRect(), w = this.el.offsetWidth, h = this.el.offsetHeight, W = document.documentElement.clientWidth, H = innerHeight;
    s.left = Math.max(8, Math.min(q.left, W - w - 8)) + "px"; s.top = (q.bottom + h + 8 < H ? q.bottom + 6 : q.top - h - 6 > 0 ? q.top - h - 6 : Math.max(8, H - h - 8)) + "px";
  },
  tard() { clearTimeout(this.t); this.t = setTimeout(() => this.cacher(), 220); },
  cacher() { clearTimeout(this.t); if (this.el) this.el.style.display = "none"; this.de = null; this.fixe = false; }
};
document.addEventListener("pointerover", e => { if (e.pointerType !== "mouse" || Bulle.fixe) return; const b = e.target.closest?.("[data-inf]"); if (b) Bulle.voir(b); });
document.addEventListener("pointerout", e => { if (e.pointerType === "mouse" && !Bulle.fixe && e.target.closest?.("[data-inf]")) Bulle.tard(); });
document.addEventListener("click", e => { const b = e.target.closest?.("[data-inf]"); if (b) return Bulle.fixe && Bulle.de === b.dataset.inf ? Bulle.cacher() : Bulle.voir(b, 1); if (Bulle.de && (!Bulle.el.contains(e.target) || e.target.closest("[data-do],a"))) Bulle.cacher(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") Bulle.cacher(); });
addEventListener("scroll", () => { if (Bulle.de) Bulle.cacher(); }, { passive: true });

/* PV tapés à la main : 12 remplace, -5 blesse, +8 soigne */
document.addEventListener("change", e => {
  const i = e.target.dataset?.pv, p = i && D(i); if (!p) return; const m = String(e.target.value).trim().replace(/[\u2212\u2013]/g, "-").match(/^([+-]?)\s*(\d{1,4})$/); if (!m) { dire("Tape un nombre, par exemple 12, -5 ou +8."); return rendre(); }
  const n = +m[2]; if (m[1] === "-") degats(i, n); else if (m[1] === "+") soigner(i, n); else { const v = cl01(n, 0, calc(p).pvm); if (v > p.pv) soigner(i, v - p.pv); else if (v < p.pv) { const t = +p.pvt || 0; if (t) M(i, { pvt: 0 }); degats(i, p.pv - v); if (t) M(i, { pvt: t }); } } e.target.blur(); rendre();
});
document.addEventListener("focusin", e => { if (e.target.dataset?.pv) e.target.select(); });
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.dataset?.pv) e.target.blur(); });
const ACT_SIMPLE = { simple(v) { Store.s.opt.simple = v === "1" ? 1 : 0; Store.sauver(); UI.sh = null; UI.pile = []; Bulle.cacher(); UI.tab = v === "1" ? "fiche" : UI.tab || "fiche"; rendre(); scrollTo(0, 0); } };
