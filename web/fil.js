"use strict";
/* Fil du combat : qui a fait quoi, dans l'ordre. Chaque appareil écrit ses propres évènements ; ceux que le MJ garde pour lui restent dans sa rencontre privée. */
/* e : { ts, c combat, rd round, q acteur (id du personnage, "c:" + id de créature, "mj"), w son nom, a genre, n quoi, v combien, d détail, k crit ou rate, s origine, e état de santé, z autre, x doublon public d'un évènement privé } */
const FIL_MAX = 120;
function fil(q, w, a, o = {}, prive) {
  const c = cidCb(); if (!c) return; const mj = estMJ(), rd = (mj ? fight() : D(CO())).rd, n = { ts: Store.temps(), c, rd, q, w, a, ...o };
  const src = mj && prive ? fight().log : D(JD())?.f || [], l = src.filter(x => x.c === c), der = l[l.length - 1];
  /* Les petits pas à la suite font un seul déplacement */
  if (a === "mvt" && der?.a === "mvt" && der.q === q && der.rd === rd) l.pop();
  l.push(n); const g = l.slice(-FIL_MAX);
  if (mj && prive) M(FI(), { log: g }); else if (D(JD())) M(JD(), { f: g }); else Store.creer("jets", { l: [], f: g }, JD());
}
const filPj = (i, a, o, pr) => { const p = D(i); if (p) fil(i, p.nom, a, o, pr); };
const filCb = (x, a, o, pr) => x.pj ? filPj(x.pj, a, o, pr) : fil("c:" + x.id, x.n, a, o, pr || !!x.h);
/* Un jet de dés entre dans le fil avec le bon acteur */
function filJet(r) {
  const mj = estMJ(), a = r.k === "deg" ? "deg" : r.k === "soin" ? "soin" : "jet", o = { n: r.l, v: r.t, d: r.d || "", ...(r.k === "crit" || r.k === "rate" ? { k: r.k } : {}) }, p = r.qui && r.qui !== "MJ" ? groupe().find(y => y.nom === r.qui) : !mj && moi();
  if (p) return fil(p.id, p.nom, a, o, mj && Store.s.opt.cache !== false); if (!mj) return;
  const f = fight(), cur = f.l.find(x => x.id === f.cur), x = cur?.mo && String(r.l).startsWith(cur.mo) ? cur : f.l.find(y => y.mo && y.pv > 0 && String(r.l).startsWith(y.mo));
  if (x) { o.n = String(r.l).slice(x.mo.length).replace(/^,\s*/, "") || r.l; filCb(x, a, o, Store.s.opt.cache !== false); } else fil("mj", "MJ", a, o, Store.s.opt.cache !== false);
}
/* PV d'une créature : le MJ garde le compte exact, les joueurs voient l'état */
function filPvCb(x, av, s) { const y = fight().l.find(z => z.id === x.id), v = (y?.pv ?? 0) - av; if (!y || !v) return; const e = santeDe(y.pv, y.max); fil("c:" + y.id, y.n, "pv", { v, e, s: s || "" }, 1); if (!y.h) fil("c:" + y.id, y.n, "pv", { v: Math.sign(v), e, x: 1 }); }
const leFil = () => { const c = cidCb(), mj = estMJ(); return c ? [...tous("jets").flatMap(j => j.f), ...(mj ? fight().log : [])].filter(x => x && typeof x === "object" && x.c === c && !(mj && x.x)).sort((a, b) => a.ts - b.ts) : []; };

const FIL_PIC = { jet: "DiceTwentyFacesTwenty", deg: "Broadsword", soin: "Healing", sort: "SpellBook", objet: "Knapsack", cap: "StarSwirl", geste: "Run", mvt: "Wingfoot", pv: "Healing", ko: "SkullCrossedBones", etat: "Hidden", tour: "Hourglass" };
const picFil = e => { const n = String(e.n || ""); return e.a === "sort" ? P_SO[SORTS[n] ? artSort(SORTS[n]) : "div"] || "SpellBook" : e.a === "geste" ? P_AC[n] || "Run" : e.a === "objet" ? artObj(n) : e.a === "deg" || (e.a === "jet" && P_AR[n]) ? P_AR[n] || "Broadsword" : e.a === "pv" && +e.v < 0 ? "Daggers" : FIL_PIC[e.a] || "DiceTwentyFacesTwenty"; };
/* Les créatures ont un nom traduit, pas les personnages */
const nomFil = e => String(e.q).startsWith("c:") ? T(String(e.w)) : String(e.w);
/* Texte d'un évènement, déjà dans la bonne langue */
function dit(e) {
  const n = esc(T(String(e.n || ""))), v = cl01(e.v, -9999, 9999), et = e.e != null ? esc(SANTE[cl01(e.e, 0, 4)][LANG === "en" ? 1 : 0]) : "", exact = estMJ() || e.q === moiId() || (D(e.q) && !cache(D(e.q), "pv"));
  switch (e.a) {
    case "jet": return `${n} <b class="${e.k === "crit" ? "bo" : e.k === "rate" ? "ma" : ""}">${v}</b>${e.k === "crit" ? " " + X("critique", "critical") : e.k === "rate" ? " " + X("raté", "miss") : ""}`;
    case "deg": return `${n} : <b class="ma">${v}</b> ${X("dégâts", "damage")}`;
    case "soin": return `${n} : <b class="bo">${v}</b> ${X("PV à rendre", "HP to restore")}`;
    case "sort": return `${X("lance", "casts")} <b>${n}</b>${v ? X(", niveau ", ", level ") + v : ""}`;
    case "objet": return `${X("utilise", "uses")} <b>${n}</b>`;
    case "cap": case "geste": return `<b>${n}</b>`;
    case "mvt": return `${X("se déplace de", "moves")} <b>${esc(LANG === "en" ? T(m_(+e.v || 0)) : m_(+e.v || 0))}</b>`;
    case "pv": return (exact && !e.x ? v < 0 ? `${X("perd", "loses")} <b class="ma">${-v}</b> ${X("PV", "HP")}` : `${X("récupère", "regains")} <b class="bo">${v}</b> ${X("PV", "HP")}` : v < 0 ? X("est touché", "is hit") : X("est soigné", "is healed")) + (e.s ? ` <small>(${esc(T(String(e.s)))})</small>` : "") + (et ? ` <small>${et}</small>` : "");
    case "ko": return `<b class="ma">${e.z ? X("abattu par ", "taken down by ") + esc(e.z) : X("tombe à 0 PV", "drops to 0 HP")}</b>`;
    case "etat": return `${+e.v ? X("devient", "becomes") : X("n'est plus", "is no longer")} <b>${n}</b>`;
    default: return n;
  }
}
const portFil = (e, c = "") => { const p = D(e.q); if (p?.t === "pj") return vPj(p, { c }); const i = String(e.q || "").slice(2), l = estMJ() ? fight().l : D(CO())?.l || [], x = l.find(y => y.id === i); return x ? estMJ() ? vMo(monstre(x.mo) || { n: x.n }, { c }) : vign(String(x.im || ""), String(x.pi || "FangedSkull"), String(x.ty || "s"), { c, fo: String(x.fo || "") }) : `<span class="vg ${c}">${pic(e.q === "mj" ? "Cowled" : "FangedSkull")}</span>`; };
/* Lignes groupées par round puis par tour */
function vFil(l, o = {}) {
  let h = "", rd = 0, act = null, ouvert = false; const ferme = () => { if (ouvert) h += "</ul></div>"; ouvert = false; }, entete = e => { ferme(); if (e.rd !== rd) { rd = e.rd; h += `<h3 class="frd">Round ${cl01(rd, 1, 99)}</h3>`; } act = e.a === "tour" ? e.q : null; h += `<div class="ft">${e.a === "tour" ? `<div class="fq">${portFil(e)}<b data-nt="1">${esc(nomFil(e))}</b></div>` : ""}<ul>`; ouvert = true; };
  l.forEach((e, i) => {
    if (e.a === "tour") { const s = l[i + 1]; if (o.f && !l.slice(i + 1).some((y, j, r) => o.f(y) && !r.slice(0, j).some(z => z.a === "tour"))) return; if (!s && !o.fin) return; return entete(e); }
    if (o.f && !o.f(e)) return; if (!ouvert || e.rd !== rd) entete(e);
    h += `<li class="${e.q === moiId() ? "moi" : ""}">${pic(picFil(e))}<span data-nt="1">${e.q !== act ? `<b>${esc(nomFil(e))}</b> ` : ""}${dit(e)}${e.d && !o.court ? `<br><small>${esc(tr_(String(e.d)))}</small>` : ""}</span></li>`;
  }); ferme(); return h || `<p class="mu" style="padding:10px 0">Rien pour l'instant.</p>`;
}
const tr_ = t => LANG === "en" ? T(t) : t;
/* Ce qu'un acteur a fait depuis le début du tour en cours */
function etapes(q, titre) {
  const l = leFil(), i = l.map(e => e.a).lastIndexOf("tour"), rd = l.length ? l[l.length - 1].rd : 1, m = l.filter((e, j) => e.q === q && e.a !== "tour" && (l[i]?.q === q ? j > i : e.rd === rd));
  return `<div class="etps"><b class="et0">${titre}</b>${m.length ? `<ol>${m.map((e, j) => `<li><i>${j + 1}</i>${pic(picFil(e))}<span data-nt="1">${dit(e)}</span></li>`).join("")}</ol>` : `<p class="mu">Rien encore.</p>`}</div>`;
}
const filMini = () => { const l = leFil().filter(e => e.a !== "tour").slice(-4); return `<section class="sec film"><header><h2>Fil du combat</h2>${btn("Tout voir", "ouvrir|fil", "s")}</header>${l.length ? `<ul class="fl4">${l.map(e => `<li class="${e.q === moiId() ? "moi" : ""}">${portFil(e)}<span data-nt="1"><b>${esc(nomFil(e))}</b> ${dit(e)}</span></li>`).join("")}</ul>` : `<p class="mu">Chaque action s'affichera ici, dans l'ordre.</p>`}</section>`; };
/* Ordre des tours, le prochain en tête */
const ordre = (l, cur, un) => { const i = Math.max(0, l.findIndex(x => x.id === cur)), t = [...l.slice(i), ...l.slice(0, i)]; return `<div class="ord" aria-label="Ordre du tour"><span class="mu">Ensuite</span>${t.slice(0, 12).map((x, j) => un(x, j)).join("")}</div>`; };
/* Version gardée avec le bilan : sans détails ni évènements privés du MJ */
const filBilan = () => { const c = cidCb(); return c ? tous("jets").flatMap(j => j.f).filter(x => x?.c === c).sort((a, b) => a.ts - b.ts).slice(-200).map(({ ts, c, d, x, ...e }) => e) : []; };

SH.fil = () => {
  const l = leFil(), f = UI.ff || "", qui = [...new Map(l.filter(e => e.a !== "tour").map(e => [e.q, nomFil(e)])).entries()];
  return ["Fil du combat", `<div class="sc">${[["", "Tout"], ...(moiId() && !estMJ() ? [["moi", "Moi"]] : [])].map(([k, n]) => `<button class="tg" aria-pressed="${f === k}" data-do="ff|${k}">${n}</button>`).join("")}${qui.filter(([q]) => estMJ() || q !== moiId()).map(([q, n]) => `<button class="tg" data-nt="1" aria-pressed="${f === q}" data-do="ff|${q}">${esc(n)}</button>`).join("")}</div><div class="fil2">${vFil(l, { fin: 1, f: f ? e => e.q === (f === "moi" ? moiId() : f) : null })}</div>`];
};
const ACT_FIL = { ff(v = "") { UI.ff = v; rendre(); } };
