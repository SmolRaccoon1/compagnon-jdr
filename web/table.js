"use strict";
/* Vie de la table : rôles, visibilité, échanges, bilans de combat, objets sur mesure, démo. */

/* ---------- Rôles ----------
   Chaque table garde son rôle sur l'appareil. Le MJ détient une clé ; la table n'en publie que l'empreinte. */
const tbl = c => "table-" + (c || Store.s.camp);
const cleMJ = c => Store.s.docs[tbl(c)]?.f.mjk?.[0] || "";
const demoOn = () => !!Store.s.tables[Store.s.camp]?.demo;
async function empreinte(k) {
  const s = "mj:" + k; try { return hex(new Uint8Array(await crypto.subtle.digest("SHA-256", te.encode(s)))).slice(0, 40); } catch { let h = 5381; for (const c of s) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return "s" + h.toString(16); }
}
/* L'appareil devient MJ de la table : crée la clé si besoin et publie son empreinte */
function devenirMJ(c, k) {
  c = c || Store.s.camp; const t = Store.s.tables[c]; t.role = "mj"; if (c === Store.s.camp) Store.s.role = "mj"; k = k || cleMJ(c) || nouveauCode();
  if (!Store.s.docs[tbl(c)]) Store.creer("table", { nom: t.nom, jour: 1, h: 8, sync: !!t.sync }, tbl(c));
  if (cleMJ(c) !== k) M(tbl(c), { mjk: k }); empreinte(k).then(h => { if (Store.s.docs[tbl(c)]?.f.mj?.[0] !== h) M(tbl(c), { mj: h }); }); Store.sauver();
}
/* Tables d'avant les rôles verrouillés : on déduit le rôle, ou on le demande */
function rolesAnciens() {
  const S = Store.s; for (const [c, t] of Object.entries(S.tables)) if (t.role === undefined) {
    const mj = cleMJ(c) || (S.camp === c && S.role === "mj") || Object.values(S.docs).some(d => d.c === c && d.m && ["quete", "pnj", "lieu", "note", "fight", "monstre"].includes(d.t));
    t.role = mj ? "mj" : S.moi[c] ? "joueur" : ""; if (mj) devenirMJ(c);
  }
  if (S.camp && !S.tables[S.camp]) S.camp = Object.keys(S.tables)[0] || ""; const t = S.tables[S.camp]; if (!t) S.role = ""; else if (!t.role || (t.role === "joueur" && !t.demo)) S.role = t.role; else if (!S.role) S.role = t.role;
}
function vRole() {
  const t = Store.s.tables[Store.s.camp], [e, x] = Synchro.etat();
  return `<main class="ac"><div class="af">${pic("ThreeFriends")}<h1>Ton rôle à cette table</h1><p data-nt="1">${esc(t.nom)}</p>${t.sync ? `<p style="font-size:15px;display:flex;gap:9px;align-items:center"><span class="pt ${e}"></span><span>${esc(x)}</span></p>` : ""}</div>
  <div class="ch2"><button class="j" data-do="role|joueur"><i>${ic("fiche")}</i><span>Joueur<small>Choix définitif : un joueur ne peut pas devenir MJ</small></span></button><button class="m" data-do="role|mj"><i>${ic("mj")}</i><span>Maître du jeu<small>Un seul par table, protégé par une clé</small></span></button></div>
  <div class="bas"><div class="rg">${btn("Mes tables", "ouvrir|table")}</div></div></main>`;
}

/* ---------- Visibilité entre joueurs ---------- */
const VIS = [["pv", "PV exacts", "Les autres voient seulement ton état : blessé, affaibli…"], ["sac", "Sac et bourse", "Objets, armure et argent"], ["sorts", "Sorts", "Ta liste et tes emplacements"], ["car", "Caractéristiques et compétences", ""], ["notes", "Notes", "Langues, historique, notes"]];
const pvTxt = (p, k) => cache(p, "pv") ? sante(santeDe(p.pv, k.pvm)) : `<b class="an" style="font-size:38px;line-height:1">${p.pv}</b><small class="mu"> / ${k.pvm}</small>`;
const puce = (x, f) => `<li class="ligne" style="min-height:48px;padding:8px 0">${f ? `<button class="x" data-do="${esc(f)}">` : `<span class="x">`}<b style="font-size:17px">${esc(x.n)}</b>${x.q > 1 ? ` <small data-nt="1">×${x.q}</small>` : ""}${x.s ? `<br><small>${esc(x.s)}</small>` : ""}${f ? "</button>" : "</span>"}</li>`;
const resumeSac = (p, mj) => `<p class="mu" data-nt="1" style="margin:8px 0">${sousDe(p.or)}</p><ul class="li">${puce({ n: p.arm, s: p.bcl ? "Avec bouclier." : "" })}${p.inv.filter(x => +x.q > 0 && voitObj(p, x)).map(x => puce({ n: x.n + (mj && x.vu ? " (" + T("caché") + ")" : ""), q: +x.q, s: x.tx || aideObj(x.n) || OMAG[x.n]?.tx }, mj ? `ouvrir|objet|${p.id}|${x.id}` : "")).join("")}</ul>`;
const resumeSorts = (p, mj) => { const l = p.sorts.filter(x => voitObj(p, x)).map(x => SORT(p, x.n)).filter(Boolean).sort((a, b) => a.niv - b.niv); return l.length ? `<ul class="li">${l.map(s => puce({ n: s.n, s: s.niv ? "Niveau " + s.niv : "Sort mineur" }, `ouvrir|sort|${mj ? p.id : ""}|${s.n}`)).join("")}</ul>` : `<p class="mu" style="padding:10px 0">Aucun sort.</p>`; };
const repli = (t, h, o) => `<details class="sf" ${o ? "open" : ""}><summary><b>${t}</b></summary>${h}</details>`;
/* Fiche d'un autre joueur : lecture seule, sans ce qu'il a caché */
function vAutre(p) {
  const k = calc(p), cc = x => cache(p, x), rien = VIS.filter(v => cc(v[0])).map(v => v[1]);
  return `<div class="tgp">${vPj(p, { c: "gm" })}<div><p style="font-size:19px;font-weight:700">${esc(nomRace(p))}, ${esc(p.cl.toLowerCase())} ${k.niv}</p><p>CA ${k.ca}, Perc. ${k.pp}</p><p style="margin-top:4px">${pvTxt(p, k)}</p></div></div>
  ${p.et.length || p.conc ? `<div class="et">${p.et.map(e => `<span class="tg r">${esc(e)}</span>`).join("")}${p.conc ? `<span class="tg c">Conc. : ${esc(p.conc)}</span>` : ""}</div>` : ""}
  <div class="rg">${btn("Dégâts, soins", "ouvrir|pv|" + p.id)}${moi() ? btn("Échanger", "ouvrir|echange|" + p.id, "p") : ""}</div>
  ${cc("car") ? "" : `<table class="st m6"><thead><tr>${CARS.map(([, n]) => `<th>${n.slice(0, 3).toUpperCase()}</th>`).join("")}</tr></thead><tbody><tr>${CARS.map(([c]) => `<td>${k.car[c]}<small>${sg(k.m[c])}</small></td>`).join("")}</tr></tbody></table>` + repli("Compétences", `<div class="cps" style="grid-template-columns:1fr">${COMPS.map(([n]) => `<div class="cp" style="min-height:40px"><span class="${p.comp[n] ? "m" : ""}">${n}</span><b>${sg(k.comp(n))}</b></div>`).join("")}</div>`)}
  ${cc("sac") ? "" : repli("Sac et bourse", resumeSac(p), 1)}${cc("sorts") ? "" : repli("Sorts", resumeSorts(p))}${cc("notes") || !(p.notes || p.langues) ? "" : repli("Notes", `<p class="dsc" style="margin-top:8px">${esc([p.langues, p.notes].filter(Boolean).join("\n\n"))}</p>`)}
  ${rien.length ? `<p class="mu"><span>Caché par ce joueur :</span> ${rien.map(x => `<span>${x}</span>`).join(", ")}</p>` : ""}`;
}

/* ---------- Argent et sac ---------- */
const VAL = { pp: 1000, po: 100, pe: 50, pa: 10, pc: 1 };
const valeur = o => Object.keys(VAL).reduce((s, k) => s + Math.max(0, +o?.[k] || 0) * VAL[k], 0);
const U = k => LANG === "en" ? { pp: "pp", po: "gp", pe: "ep", pa: "sp", pc: "cp" }[k] : k;
const sousDe = o => Object.keys(VAL).filter(k => +o?.[k] > 0).map(k => +o[k] + " " + U(k)).join(", ") || "0 " + U("po");
/* Paie un montant en pc en rendant la monnaie ; null si la bourse ne suffit pas */
function payer(or, t) {
  if (valeur(or) < t) return null; const c = { ...or }; for (const k in VAL) c[k] = Math.max(0, +c[k] || 0);
  for (const k of ["po", "pa", "pc", "pe", "pp"]) { const n = Math.min(c[k], Math.floor(t / VAL[k])); c[k] -= n; t -= n * VAL[k]; }
  if (t > 0) { const k = ["pa", "pe", "po", "pp"].find(x => c[x] > 0 && VAL[x] > t); if (!k) return null; c[k]--; let r = VAL[k] - t; for (const x of ["po", "pa", "pc"]) { const n = Math.floor(r / VAL[x]); c[x] += n; r -= n * VAL[x]; } } return c;
}
const verser = (or, d) => { const c = { ...or }; for (const k in VAL) if (+d?.[k] > 0) c[k] = (+c[k] || 0) + +d[k]; return c; };
const special = x => x.ef?.length || x.am || x.us || +x.ch > 0;
function ajoutInv(inv, x, q) { const z = !special(x) && inv.find(y => y.n === x.n && !special(y) && !y.vu === !x.vu); if (z) return inv.map(y => y === z ? { ...y, q: (+y.q || 0) + q } : y); const { id, ac, li, bt, vu, ...r } = x; return [...inv, { w: 0, ...r, ...(vu ? { vu: [] } : {}), id: uid("o"), q }]; }
const retraitInv = (inv, x, q) => inv.map(y => y === x ? { ...y, q: (+y.q || 0) - q } : y).filter(y => y !== x && (+y.q > 0 || y.id !== x.id));

/* Qui voit un objet : "*" tout le monde, "0" personne, sinon un personnage à ajouter ou retirer */
function basculeVu(vu, v) { if (v === "*") return undefined; if (v === "0") return []; const l = Array.isArray(vu) ? vu : []; return l.includes(v) ? l.filter(x => x !== v) : [...l, v]; }
const quiVoit = (i, o, vu, act = "vuobj") => { const g = groupe().filter(y => y.id !== i), l = Array.isArray(vu), b = (v, t, on, nt) => `<button class="tg" aria-pressed="${on}" data-do="${act}|${i}|${esc(o)}|${v}" ${nt ? 'data-nt="1"' : ""}>${t}</button>`; return `<div><h3>Qui peut le voir ?</h3><div class="et" style="margin-top:8px">${b("*", "Tout le monde", !l)}${b("0", estMJ() && i === "mj" ? "Son porteur" : "Moi seul", l && !vu.length)}${g.map(y => b(y.id, esc(y.nom || T("Sans nom")), l && vu.includes(y.id), 1)).join("")}</div><p class="mu" style="margin-top:6px">Le MJ voit toujours tout.</p></div>`; };
/* Modifie une arme (t = arms, r = rang) ou un objet (t = inv, r = identifiant) en gardant les PV cohérents */
function surObj(i, t, r, f) { const p = D(i), av = [p.pv, calc(p).pvm]; M(i, { [t]: p[t].map((x, j) => (t === "arms" ? j === +r : String(x.id) === r) ? f(x) : x) }); ajuster(i, av); }
const editBonus = (i, t, r, ef) => { const k = UI.d.nk || "ca"; return `<div><h3>Bonus</h3>${ef?.length ? `<div class="et" style="margin:8px 0">${ef.map((f, n) => `<button class="tg" data-do="efmoins|${i}|${t}|${r}|${n}" aria-label="Retirer ce bonus">${f.k === "txt" ? `<span data-nt="1">${esc(f.x)}</span>` : `<span>${esc(nomEff(f.k))}</span> <span data-nt="1">${String(f.k).startsWith("fix:") ? cl01(f.v, 0, 30) : sg(+f.v || 0)}</span>`} ${ic("x")}</button>`).join("")}</div>` : ""}<div class="efl"><label class="fl">Bonus à<select id="u_nk" data-u="nk" data-r="1">${options(EFF, k)}</select></label>${k === "txt" ? brou("Texte", "nx", { ph: "Résistance au feu" }) : brou("Valeur", "nv", { v: 1 })}${btn(ic("plus"), `efplus|${i}|${t}|${r}`, "v", 'aria-label="Ajouter ce bonus"')}</div></div>`; };

/* Arme tenue en main et logo au choix (t = arms ou inv, r = rang ou identifiant) */
const enMain = (p, a) => armePr(p)?.n === a.n ? `<p class="mu">${pic("Fist")} <span>En main : elle s'affiche à côté de toi en combat.</span></p>` : btn(pic("Fist") + "Prendre en main", `enmain|${p.id}|${esc(a.n)}`, "s");
const logoArme = (i, t, r, a) => repli("Choisir le logo", `<div class="logos">${[...new Set([...P_LA, ...Object.values(P_AR)])].map(x => `<button aria-label="${x}" aria-pressed="${artArme(a) === x}" data-do="logoarme|${i}|${t}|${r}|${x}">${pic(x)}</button>`).join("")}</div>`);

/* ---------- Échanges et messages ---------- */
const nomDe = i => i === "mj" ? "MJ" : i === "*" ? "Tout le monde" : D(i)?.nom || "?";
const ego = () => estMJ() ? "mj" : moiId();
const cleLu = i => i + ":" + ego();
const pourMoi = e => e.a === ego() || (e.a === "*" && e.de !== ego());
const mesEch = () => tous("ech").filter(e => e.de === ego() || pourMoi(e) || (estMJ() && e.st !== "msg")).sort((a, b) => b.cree - a.cree);
const nonLus = () => tous("ech").filter(e => pourMoi(e) && (e.st === "att" || !Store.s.lu?.[cleLu(e.id)])).length;
const bien = (l, o) => [...l.map(x => ({ n: x.n, q: cl01(x.q, 1, 9999) })), ...(valeur(o) ? [{ o: sousDe(o) }] : [])];
const bienH = (l, o) => bien(l, o).map(x => x.o ? `<b data-nt="1">${esc(x.o)}</b>` : `<span><b>${esc(x.n)}</b>${x.q > 1 ? ` <span data-nt="1">×${x.q}</span>` : ""}</span>`).join(", ");
function envoyerEch(o) {
  const g = o.don?.length || o.dem?.length || valeur(o.dor) || valeur(o.dmo), i = Store.creer("ech", { don: [], dor: {}, dem: [], dmo: {}, txt: "", ...o, st: g ? "att" : "msg", cree: Date.now() });
  for (const x of tous("ech").filter(e => e.de === o.de && e.st !== "att").sort((a, b) => b.cree - a.cree).slice(40)) Store.oublier(x.id); return i;
}
const ETE = { att: "En attente", ok: "Accepté", non: "Refusé", ann: "Annulé", msg: "Message" };
const lEch = n => { const l = mesEch().slice(0, n); return l.length ? `<ul class="li">${l.map(e => { const neuf = pourMoi(e) && (e.st === "att" || !Store.s.lu?.[cleLu(e.id)]), q = e.de !== "mj" && D(e.de); return `<li><button class="ligne" data-do="ouvrir|ech|${e.id}">${q ? vPj(q) : `<span class="vg t-h">${ic("mj")}</span>`}<span class="x"><b><span>${esc(nomDe(e.de))}</span> → <span>${esc(nomDe(e.a))}</span></b><br><small>${e.txt ? `<span data-nt="1">${esc(e.txt.slice(0, 90))}</span>` : ""}${e.txt && e.st !== "msg" ? "<br>" : ""}${e.st === "msg" ? "" : [bienH(e.don, e.dor), bienH(e.dem, e.dmo)].map((h, j) => h && `<span>${j ? "Demande" : "Donne"}</span> ${h}`).filter(Boolean).join(". ")}</small></span><span class="tg ${neuf ? "act" : e.st === "ok" ? "c" : ""}">${neuf && e.st === "msg" ? "Nouveau" : ETE[e.st] || ""}</span></button></li>`; }).join("")}</ul>` : `<p class="mu" style="padding:12px 0">Aucun échange pour l'instant.</p>`; };
const trouve = (p, x) => p.inv.find(y => String(y.id) === String(x.id) && y.n === x.n) || p.inv.find(y => y.n === x.n && +y.q >= +x.q);
/* Applique un échange accepté des deux côtés, après avoir vérifié que tout est encore là */
function conclure(e) {
  const A = e.de === "mj" ? null : D(e.de), B = e.a === "mj" ? null : D(e.a); if ((e.de !== "mj" && !A) || (e.a !== "mj" && !B)) return "Ce personnage n'est plus à la table.";
  const lot = (P, l) => { const o = []; for (const x of l) { if (!P) { o.push([null, x, cl01(x.q, 1, 9999)]); continue; } const y = trouve(P, x), q = cl01(x.q, 1, 9999); if (!y || +y.q < q) return x.n; o.push([y, y, q]); } return o; };
  const a = lot(A, e.don), b = lot(B, e.dem); for (const [P, r] of [[A, a], [B, b]]) if (typeof r === "string") return P.nom + " n'a plus : " + T(r) + ".";
  const pa = A ? payer(A.or, valeur(e.dor)) : {}, pb = B ? payer(B.or, valeur(e.dmo)) : {}; if (!pa || !pb) return (pa ? B : A).nom + " n'a pas assez d'argent.";
  const bilan = (P, moins, plus) => { let v = P.inv; for (const [y, , q] of moins) v = retraitInv(v, v.find(z => z.id === y.id), q); for (const [, x, q] of plus) v = ajoutInv(v, x, q); return v; };
  if (A) M(A.id, { inv: bilan(A, a, b), or: verser(pa, e.dmo) }); if (B) M(B.id, { inv: bilan(B, b, a), or: verser(pb, e.dor) });
  for (const x of e.dem) { const g = !B && x.bt && D(x.bt); if (g?.t === "gens") M(g.id, { stock: g.stock.map(y => y.n === x.n ? { ...y, q: Math.max(0, y.q - 1) } : y), bourse: g.bourse + valeur(e.dor) / 100 }); }
  return "";
}
const pas = (s, x, n, mx) => `<li class="ligne" style="min-height:52px;padding:6px 0"><span class="x"><b style="font-size:17px">${esc(x.n)}</b> <small data-nt="1">×${mx}</small></span>${btn("\u2212", `eq|${s}|${x.id}|-1`, "s", 'aria-label="Un de moins"')}<b class="an" style="min-width:34px;text-align:center;font-size:24px">${n}</b>${btn("+", `eq|${s}|${x.id}|1|${mx}`, "s", 'aria-label="Un de plus"')}</li>`;

/* ---------- Objets sur mesure ---------- */
const EFF = [["ca", "CA"], ["sv", "Toutes les sauvegardes"], ["att", "Toucher avec une arme"], ["deg", "Dégâts avec une arme"], ["dd", "DD et attaque des sorts"], ["ini", "Initiative"], ["vit", "Vitesse, en m"], ["pvm", "PV maximum"], ...CARS.map(([c, n]) => ["car:" + c, n]), ...CARS.map(([c, n]) => ["fix:" + c, n + " : valeur fixe"]), ...COMPS.map(([n]) => ["comp:" + n, n]), ["txt", "Effet libre (texte)"]];
const nomEff = k => EFF.find(x => x[0] === k)?.[1] || "?";
const effH = x => (Array.isArray(x.ef) ? x.ef : []).map(f => f.k === "txt" ? `<span class="tg mi" data-nt="1">${esc(f.x)}</span>` : `<span class="tg mi"><span>${esc(nomEff(f.k))}</span> ${String(f.k).startsWith("fix:") ? cl01(f.v, 0, 30) : sg(+f.v || 0)}</span>`).join("") + (x.am ? `<span class="tg mi">${esc([x.am.d, x.am.ty].filter(Boolean).join(" "))}${+x.am.m ? " " + sg(+x.am.m) : ""}</span>` : "") + (x.al ? `<span class="tg mi c">${x.li ? "Lié" : "À lier pour agir"}</span>` : "");
const equipable = x => (Array.isArray(x.ef) && x.ef.some(f => f.k !== "txt")) || !!x.am;
const lireObj = x => { const d = { zq: x.q ?? 1, zn: x.n || "", ztx: x.tx || "", zt: x.am ? "arme" : x.co ? "conso" : "objet", zd: x.am?.d || "1d8", zty: x.am?.ty || "tranchant", zp: x.am?.p || "", zm: x.am?.m || 0, zdx: x.am?.dx || "", zvu: x.vu, zut: x.us?.t || "", zuj: x.us?.dg || x.dg || "", zuk: x.us?.k || (x.dg ? "s" : "d"), zch: x.ch || 0, zcr: x.cr || "l", zal: !!x.al, zw: x.w || 0, zc: (x.ef || []).length }; (x.ef || []).forEach((f, i) => { d["zk" + i] = f.k; d["zv" + i] = f.v ?? ""; d["zx" + i] = f.x || ""; }); if (x.dg && !x.us) d.zut = "A"; return d; };
function batirObj(d, base = {}) {
  const ef = []; for (let i = 0; i < (d.zc || 0); i++) { const k = d["zk" + i] || "ca"; if (k === "txt") { if (d["zx" + i]) ef.push({ k, x: String(d["zx" + i]).slice(0, 200) }); } else { const v = parseFloat(String(d["zv" + i] ?? 1).replace(",", ".")) || 0; if (v) ef.push({ k, v }); } }
  const o = { ...base, n: String(d.zn || "").trim().replace(/\|/g, "/").slice(0, 80), tx: d.ztx || "", q: cl01(d.zq ?? 1, 0, 9999), w: Math.max(0, parseFloat(String(d.zw || 0).replace(",", ".")) || 0), ef, ch: cl01(d.zch, 0, 99), cr: d.zcr || "l", al: d.zal ? 1 : 0, co: d.zt === "conso" ? 1 : 0 }; if (Array.isArray(d.zvu)) o.vu = d.zvu; else delete o.vu;
  if (d.zt === "arme") o.am = { d: d.zd || "1d8", ty: d.zty || "tranchant", p: d.zp || "", m: Math.max(-5, Math.min(10, parseInt(d.zm, 10) || 0)), ...(d.zdx ? { dx: String(d.zdx).slice(0, 40) } : {}) }; else delete o.am;
  if (d.zut) o.us = { t: d.zut, dg: d.zuj || "", k: d.zuk || "d" }; else delete o.us; delete o.dg; if (o.co && o.us?.k === "s" && o.us.dg && !o.ch) { o.dg = o.us.dg; delete o.us; } return o;
}
const LIEUX_RECH = [["l", "Repos long"], ["c", "Repos court"], ["n", "Jamais"]];

/* ---------- Combat : recherche, tueur, bilan ---------- */
function lCq() {
  let q = plat(UI.cq || ""), n = 1; const m = q.match(/^(\d+) ?x? (.+)$/); if (m) { n = cl01(m[1], 1, 20); q = m[2]; } if (!q) return "";
  const f = fight(), va = t => plat(t).split(" ").some(w => w.startsWith(q)) || plat(t).includes(q), rg = (x, h, d, s) => `<li class="ligne" style="padding:8px 0">${h}<span class="x"><b>${esc(x)}</b><br><small>${s}</small></span>${btn(ic("plus") + (n > 1 ? n : ""), d, "p s", `aria-label="Ajouter ${esc(x)}"`)}</li>`;
  const pj = groupe().filter(p => va(p.nom) && !f.l.some(x => x.pj === p.id)).map(p => rg(p.nom, vPj(p), "ajpj|" + p.id, `<span>${esc(p.cl)} ${p.niv}</span>`));
  const ge = tous("gens").filter(g => va(g.nom + " " + metierPnj(g))).slice(0, 5).map(g => rg(g.nom, vGens(g), "gcbt|" + g.id, `<span data-nt="1">${esc(maj1(metierPnj(g)))}</span>`));
  const mo = triLang(bestiaire()).filter(x => !x.gens && va(x.n + " " + T(x.n))).sort((a, b) => plat(T(b.n)).startsWith(q) - plat(T(a.n)).startsWith(q)).slice(0, 8).map(x => rg(x.n, vMo(x), `aucbt|${x.n}|${n}`, `<span>FP ${x.fp}, CA ${x.ca}, ${x.pv} PV</span>`));
  const l = [...pj, ...ge, ...mo]; return l.length ? `<ul class="li">${l.join("")}</ul>` : `<p class="mu" style="padding:10px 0">Aucune créature trouvée.</p>`;
}
const pjDuCombat = () => fight().l.filter(x => x.pj && D(x.pj)).map(x => D(x.pj));
/* Un ennemi vient de tomber : on demande qui l'a abattu */
const demanderTueur = (id, avant) => { const x = fight().l.find(y => y.id === id); if (x && !x.pj && avant > 0 && x.pv <= 0 && pjDuCombat().length) ACT.ouvrir("tueur", id, UI.src || ""); UI.src = ""; };
const ISS = ["Victoire", "Fuite", "Négocié", "Défaite"], DIF = ["Facile", "Équilibré", "Rude", "Extrême"];
function preparerBilan() {
  const f = fight(), mo = f.l.filter(x => !x.pj), b = { iss: mo.length && mo.every(x => x.pv > 0) ? 1 : 0, dif: 1, mvp: "", note: "", px: 1, p: {} };
  for (const p of pjDuCombat()) { const k = calc(p), x = f.l.find(y => y.pj === p.id); b.p[p.id] = { ini: iniDe(x, f) ?? "", et: santeDe(p.pv, k.pvm), tu: mo.filter(y => y.tu === p.id).length, d: p.cs.c === f.cid ? p.cs.d : 0, s: p.cs.c === f.cid ? p.cs.s : 0, k: p.cs.c === f.cid ? p.cs.k : 0 }; }
  b.dif = Object.values(b.p).some(x => x.k || !x.et) ? 2 : 1; const h = Object.entries(b.p).sort((x, y) => y[1].tu - x[1].tu)[0]; if (h && h[1].tu) b.mvp = h[0]; return b;
}
const pxCombat = () => fight().l.filter(x => !x.pj && x.pv <= 0).reduce((a, x) => a + (PX_FP[monstre(x.mo)?.fp] || 0), 0);
const bilans = () => tous("bilan").sort((a, b) => b.cree - a.cree);
const grpMo = l => { const o = {}; for (const x of l) { const n = String(x.n).replace(/ \d+$/, ""); (o[n] ??= { n, q: 0 }).q++; } return Object.values(o); };
const nomsMo = l => grpMo(l).map(x => `<span>${esc(x.n)}</span>${x.q > 1 ? ` <span data-nt="1">×${x.q}</span>` : ""}`).join(", ");
function statsDe(id) {
  const o = { n: 0, tu: 0, best: null, d: 0, s: 0, k: 0, h: 0, moy: 0 }; let q = 0; for (const b of tous("bilan")) { const x = b.pj.find(y => y.i === id); if (!x) continue; o.n++; o.tu += +x.tu || 0; o.d += +x.d || 0; o.s += +x.s || 0; o.k += +x.k || 0; if (b.mvp === id) o.h++; if (typeof x.ini === "number") { q++; o.moy += x.ini; o.best = Math.max(o.best ?? -99, x.ini); } } o.moy = q ? Math.round(o.moy / q) : null; return o;
}
const statG = l => `<div class="stg">${l.map(([v, t]) => `<div><b>${v ?? "–"}</b><small>${t}</small></div>`).join("")}</div>`;
const statPj = id => { const s = statsDe(id); return statG([[s.n, "Combats"], [s.tu, "Ennemis abattus"], [s.best, "Meilleure initiative"], [s.d, "Dégâts subis"], [s.s, "PV soignés"], [s.k, "Fois à terre"]]); };
const lBilans = n => { const l = bilans().slice(0, n); return l.length ? `<ul class="li">${l.map(b => `<li><button class="ligne" data-do="ouvrir|bil|${b.id}"><span class="ini iss${cl01(b.iss, 0, 3)}">${cl01(b.rd, 1, 99)}<small>rounds</small></span><span class="x"><b>${ISS[cl01(b.iss, 0, 3)]}</b><br><small><span>Jour ${cl01(b.jour, 1, 99999)}</span>. ${nomsMo(b.mo)}</small></span></button></li>`).join("")}</ul>` : `<p class="mu" style="padding:12px 0">Aucun combat terminé pour l'instant.</p>`; };

/* ---------- Panneaux ---------- */
Object.assign(SH, {
  clemj() { return ["Clé MJ", `<p>Cette table a déjà un MJ. Entre la clé affichée sur son appareil, dans Table de jeu.</p><input class="ch" id="u_km" data-u="km" placeholder="ABCD-EFGH" style="text-transform:uppercase" autocapitalize="characters" autocomplete="off" aria-label="Clé MJ">${btn("Valider", "cleok", "p")}`]; },
  vis(i) {
    const p = D(i); if (!p) return ["", ""]; const au = groupe().filter(y => y.id !== i), cach = [...p.inv, ...p.sorts].filter(x => Array.isArray(x.vu));
    return ["Visibilité", `<p>Coche ce que les autres joueurs peuvent voir. Le MJ voit toujours tout.</p>${VIS.map(([k, t, s]) => `<div><label class="ck" style="align-items:flex-start"><input type="checkbox" data-do="vis|${i}|${k}" ${p.vis[k] ? "" : "checked"}><span><b>${t}</b>${s ? `<br><small class="mu">${s}</small>` : ""}</span></label>${p.vis[k] && au.length ? `<div class="et" style="margin:2px 0 8px 36px"><span class="mu">Sauf pour</span>${au.map(y => `<button class="tg" aria-pressed="${Array.isArray(p.vis[k]) && p.vis[k].includes(y.id)}" data-do="visp|${i}|${k}|${y.id}">${esc(y.nom || T("Sans nom"))}</button>`).join("")}</div>` : ""}</div>`).join("")}
    <div class="bul" style="margin:3px"><p>Pour cacher un seul objet ou un seul sort : touche sa carte, puis « Qui peut le voir ? ».</p></div>${cach.length ? `<p class="mu"><span>Déjà cachés :</span> ${cach.map(x => `<span>${esc(x.n)}</span>`).join(", ")}</p>` : ""}<p class="mu">En combat, les autres ne voient jamais tes PV exacts, seulement un état :</p><div class="et">${[4, 3, 2, 1, 0].map(sante).join("")}</div>${btn("Terminé", "fermer", "p")}`];
  },
  echange(a0) {
    const d = UI.d, mj = estMJ(), me = moi(); if (!mj && !me) return ["", ""]; if (d.ea === undefined) d.ea = a0 || ""; const a = d.ea, B = a && a !== "mj" && a !== "*" ? D(a) : null, eg = d.eg || {}, ew = d.ew || {}, inv = mj ? [] : me.inv.filter(x => +x.q > 0);
    const sousB = (t, p) => `<div class="g3">${[["po", "Or"], ["pa", "Argent"], ["pc", "Cuivre"]].map(([k, n]) => brou(n, p + k, { n: 1, ph: "0" })).join("")}</div>`;
    return ["Échanger", `<div><p class="mu" style="margin-bottom:6px">Avec</p><div class="et">${groupe().filter(p => p.id !== me?.id || mj).map(p => `<button class="tg" aria-pressed="${a === p.id}" data-do="brou|ea|${p.id}">${esc(p.nom)}</button>`).join("")}${mj ? "" : `<button class="tg" aria-pressed="${a === "mj"}" data-do="brou|ea|mj">MJ</button>`}<button class="tg" aria-pressed="${a === "*"}" data-do="brou|ea|*">Tout le monde</button></div></div>
    ${brou("Message", "et", { zone: 1, ph: a === "*" ? "Rendez-vous à la taverne" : "Je te laisse la potion si tu prends la garde" })}
    ${a && a !== "*" ? `${repli("Je donne", `${inv.length ? `<ul class="li">${inv.map(x => pas("eg", x, eg[x.id] || 0, +x.q)).join("")}</ul>` : ""}${mj ? `<div class="g2" style="margin-top:10px">${brou("Objet", "eon")}${brou("Effet ou description", "eox")}</div>` : ""}<div style="margin-top:12px">${sousB("", "eg_")}</div>${mj ? "" : `<p class="mu" style="margin-top:6px"><span>Tu as</span> <span data-nt="1">${sousDe(me.or)}</span></p>`}`, 1)}
    ${repli("En échange de", `${B ? (cache(B, "sac") ? `<p class="mu" style="margin:8px 0">Son sac est caché : écris ta demande dans le message.</p>` : `<ul class="li">${B.inv.filter(x => +x.q > 0 && voitObj(B, x)).map(x => pas("ew", x, ew[x.id] || 0, +x.q)).join("")}</ul>`) : ""}<div style="margin-top:12px">${sousB("", "ew_")}</div>`)}` : ""}
    ${btn("Envoyer", "echgo", "p", a ? "" : "disabled")}<p class="mu">L'échange se fait quand l'autre accepte. Sans objet ni argent, c'est un simple message.</p>`];
  },
  ech(i) {
    const e = D(i); if (!e) return ["", ""]; const moi_ = pourMoi(e), a = bienH(e.don, e.dor), b = bienH(e.dem, e.dmo); if (moi_ && !Store.s.lu?.[cleLu(i)]) { (Store.s.lu ??= {})[cleLu(i)] = 1; Store.sauver(); }
    return [T(nomDe(e.de)) + " → " + T(nomDe(e.a)), `${e.txt ? `<p class="dsc" style="font-size:20px">${esc(e.txt)}</p>` : ""}${a ? `<div class="lgp"><span class="mu">Donne</span><span>${a}</span></div>` : ""}${b ? `<div class="lgp"><span class="mu">Demande</span><span>${b}</span></div>` : ""}
    ${e.st === "msg" ? "" : `<p><span class="tg ${e.st === "ok" ? "c" : e.st === "non" ? "r" : ""}">${ETE[e.st] || ""}</span></p>`}
    ${e.st === "att" && moi_ ? `<div class="g2">${btn("Accepter", "echok|" + i, "p")}${btn("Refuser", "echnon|" + i, "d")}</div>` : ""}${e.st === "att" && e.de === ego() ? btn("Annuler l'offre", "echann|" + i, "d") : ""}
    ${moi_ && (estMJ() || moi()) ? btn("Répondre", "ouvrir|echange|" + e.de) : ""}${e.st !== "att" && (e.de === ego() || estMJ()) ? btn("Supprimer", "echsup|" + i, "s d") : ""}`];
  },
  echs() { return ["Échanges et messages", `${btn(ic("plus") + "Nouvel échange", "ouvrir|echange", "p")}${lEch(60)}`]; },
  creeobj(i, o, k) {
    const d = UI.d, p = i !== "mj" && D(i), lib = i === "mj" && o && D(o); if (d.zn === undefined) Object.assign(d, lireObj(o ? (lib ? lib.o : p?.inv.find(y => String(y.id) === o) || {}) : {}));
    const sel = (l, k, ch) => `<label class="fl">${l}<select id="u_${k}" data-u="${k}" data-r="1">${options(ch, d[k] ?? ch[0][0])}</select></label>`;
    return [o ? "Modifier l'objet" : "Créer un objet", `${brou("Nom", "zn", { ph: "Cape des brumes" })}${segm([["objet", "Objet"], ["arme", "Arme"], ["conso", "Consommable"]], "zt")}${brou("Description", "ztx", { zone: 1 })}
    ${d.zt === "arme" ? `<div class="g2">${brou("Dés de dégâts", "zd", { ph: "1d8" })}${brou("Type", "zty", { ch: ["tranchant", "perforant", "contondant", "feu", "froid", "acide", "foudre", "tonnerre", "poison", "nécrotique", "radiant", "psychique", "force"] })}</div><div><p class="mu" style="margin-bottom:4px">Bonus au toucher et aux dégâts</p><div class="sg">${[0, 1, 2, 3].map(v => `<button aria-pressed="${(+d.zm || 0) === v}" data-do="brou|zm|${v}">+${v}</button>`).join("")}</div></div><div class="g2">${brou("Dégâts en plus", "zdx", { ph: "1d6 feu" })}${brou("Propriétés", "zp", { ph: "finesse, distance 9/36 m…" })}</div>` : ""}
    <div><h3>Bonus quand il est équipé</h3><p class="mu" style="margin:4px 0 8px">Touche un bonus pour l'ajouter, puis règle sa valeur.</p><div class="et">${[["ca", "CA"], ["att", "Toucher"], ["deg", "Dégâts"], ["sv", "Sauvegardes"], ["dd", "Sorts"], ["ini", "Initiative"], ["vit", "Vitesse"], ["pvm", "PV max"], ["car:for", "Caractéristique"], ["comp:Discrétion", "Compétence"], ["txt", "Autre"]].map(([v, t]) => `<button class="tg" data-do="efaj|${v}">${ic("plus")}<span>${t}</span></button>`).join("")}</div>${Array.from({ length: d.zc || 0 }, (_, j) => `<div class="efl">${sel("Effet", "zk" + j, EFF)}${(d["zk" + j] || "ca") === "txt" ? brou("Texte", "zx" + j, { ph: "Résistance au feu" }) : brou("Valeur", "zv" + j, { n: 1, v: 1 })}${btn(ic("x"), "efsup|" + j, "s", 'aria-label="Retirer"')}</div>`).join("")}</div>
    <div><h3>Quand on l'utilise</h3><div class="g2" style="margin-top:8px">${sel("Type d'action", "zut", [["", "Rien de spécial"], ["A", "Action"], ["B", "Action bonus"], ["R", "Réaction"], ["G", "Gratuit"]])}${d.zut ? brou("Dés", "zuj", { ph: "2d6 feu" }) + brou("Résultat", "zuk", { ch: [["d", "Dégâts"], ["s", "Soins"], ["a", "Autre"]] }) : ""}${d.zut && d.zt !== "conso" ? brou("Charges (0 : illimité)", "zch", { n: 1 }) + brou("Recharge", "zcr", { ch: LIEUX_RECH }) : ""}</div></div>
    <div class="g2">${brou("Quantité", "zq", { n: 1 })}${brou("Poids (kg)", "zw", { n: 1 })}</div><label class="ck"><input type="checkbox" data-uc="zal" ${d.zal ? "checked" : ""}> Doit être lié pour agir (harmonisation)</label>
    ${quiVoit(i, "+", d.zvu)}${btn(o ? "Enregistrer" : "Créer", `objgo|${i}|${o || ""}`, "p")}`];
  },
  objmj(i) { const o = D(i); if (!o) return ["", ""]; const x = o.o; return [x.n || "Objet", `${x.tx ? `<p class="dsc" style="font-size:18px">${esc(x.tx)}</p>` : ""}<div class="et">${effH(x)}${x.us || x.dg ? `<span class="tg mi">${esc(x.us?.dg || x.dg || "")}</span>` : ""}</div><div><p class="mu" style="margin-bottom:6px">Mettre dans le sac de</p><div class="et">${groupe().map(p => `<button class="tg" data-do="objdon|${i}|${p.id}">${esc(p.nom)}</button>`).join("") || `<span class="mu">Aucun personnage à la table.</span>`}</div></div><div class="rg">${btn("Modifier", "ouvrir|creeobj|mj|" + i)}${btn("Supprimer", "objsup|" + i, "d")}</div>`]; },
  tueur(id, src) { const x = fight().l.find(y => y.id === id); if (!x) return ["", ""]; const g = pjDuCombat().sort((a, b) => (b.nom === src) - (a.nom === src)); return ["Qui l'a abattu ?", `<p style="font-size:20px"><b>${esc(x.n)}</b> <span>est hors de combat.</span></p><div class="tue">${g.map(p => `<button class="${p.nom === src ? "on" : ""}" data-do="tueurok|${id}|${p.id}">${vPj(p)}<b data-nt="1">${esc(p.nom)}</b></button>`).join("")}</div>${btn("Personne en particulier", `tueurok|${id}|`)}`]; },
  bilan() {
    const f = fight(), d = UI.d; if (!d.b) d.b = preparerBilan(); const b = d.b, g = pjDuCombat(), px = pxCombat(), nb = groupe().length, sans = f.l.filter(x => !x.pj && x.pv <= 0 && !x.tu), ch = (k, l) => `<div class="sg">${l.map((t, i) => `<button aria-pressed="${b[k] === i}" data-do="bil|${k}|${i}">${t}</button>`).join("")}</div>`;
    return ["Bilan du combat", `<p class="mu">Tout est prérempli : corrige si besoin, puis enregistre.</p><div><p class="mu qst">Comment ça s'est fini ?</p>${ch("iss", ISS)}</div>
    ${sans.length ? `<div><p class="mu qst">Qui les a abattus ?</p>${sans.map(x => `<div class="lgp"><b>${esc(x.n)}</b><select class="ch" id="tu_${x.id}" data-tu="${x.id}" aria-label="Abattu par">${options([["", "Personne en particulier"], ...g.map(p => [p.id, p.nom])], "")}</select></div>`).join("")}</div>` : ""}
    <div class="blp"><div class="blt"><span></span><small>Initiative</small><small>État</small><small>Abattus</small></div>${g.map(p => { const x = b.p[p.id]; return `<div><b data-nt="1">${esc(p.nom)}</b><input class="ch" id="bi_${p.id}" data-b="${p.id}/ini" inputmode="numeric" value="${esc(x.ini)}" aria-label="Initiative"><select class="ch h${x.et}" id="be_${p.id}" data-b="${p.id}/et" aria-label="État" data-nt="1">${[4, 3, 2, 1, 0].map(n => `<option value="${n}" ${x.et === n ? "selected" : ""}>${SANTE[n][LANG === "en" ? 1 : 0]}</option>`).join("")}</select><span class="pmb"><button data-do="bilk|${p.id}|-1" aria-label="Un de moins">\u2212</button><b>${x.tu}</b><button data-do="bilk|${p.id}|1" aria-label="Un de plus">+</button></span></div>`; }).join("")}</div>
    <div><p class="mu qst">Héros du combat</p><div class="et">${g.map(p => `<button class="tg" aria-pressed="${b.mvp === p.id}" data-do="bil|mvp|${p.id}">${esc(p.nom)}</button>`).join("")}</div></div>
    <div><p class="mu qst">Difficulté ressentie</p>${ch("dif", DIF)}</div>${brou("Un moment à retenir", "bn", { ph: "Le pont s'est effondré" })}
    ${px && nb ? `<label class="ck"><input type="checkbox" data-do="bil|px|${b.px ? 0 : 1}" ${b.px ? "checked" : ""}> Donner ${Math.floor(px / nb)} PX à chacun</label>` : ""}
    ${btn("Terminer et enregistrer", "bilgo|1", "p")}<div class="rg">${btn("Terminer sans bilan", "bilgo|0", "s")}${btn("Continuer le combat", "fermer", "s")}</div>`];
  },
  bil(i) {
    const b = D(i); if (!b) return ["", ""]; return [ISS[cl01(b.iss, 0, 3)], `<p class="mu"><span>Jour ${cl01(b.jour, 1, 99999)}</span>, <span>${cl01(b.rd, 1, 99)} rounds</span>, <span>${DIF[cl01(b.dif, 0, 3)].toLowerCase()}</span>${+b.px ? `, <span>${cl01(b.px, 0, 999999)} PX chacun</span>` : ""}</p>${b.note ? `<p class="dsc" style="font-size:18px">${esc(b.note)}</p>` : ""}
    <ul class="li">${b.pj.map(x => `<li class="ligne">${D(x.i) ? vPj(D(x.i)) : ""}<span class="x"><b data-nt="1">${esc(x.n)}</b>${b.mvp === x.i ? ` <span class="tg c mi">Héros</span>` : ""}<br><small><span>Initiative ${esc(x.ini)}</span>, <span>${cl01(x.d, 0, 99999)} dégâts subis</span>${+x.s ? `, <span>${cl01(x.s, 0, 99999)} PV soignés</span>` : ""}</small><br>${sante(x.et)}</span><span style="text-align:center"><b class="an" style="font-size:32px;line-height:1">${cl01(x.tu, 0, 999)}</b><br><small>abattus</small></span></li>`).join("")}</ul>
    <div><h3>Ennemis</h3><ul class="li">${b.mo.map(x => `<li class="ligne" style="min-height:44px;padding:8px 0"><span class="x"><b style="font-size:17px">${esc(x.n)}</b></span><small>${x.m ? (x.tu ? `<span>Abattu par</span> <span data-nt="1">${esc(x.tu)}</span>` : "Vaincu") : "En vie"}</small></li>`).join("")}</ul></div>${b.fil.length ? repli("Déroulé du combat", `<div class="fil2">${vFil(b.fil.filter(x => x && typeof x === "object"), { fin: 1, court: 1 })}</div>`) : ""}${estMJ() ? btn("Supprimer ce combat", "bilsup|" + i, "d s") : ""}`];
  },
  stats() { const g = groupe(), l = bilans(); return ["Statistiques", `${l.length ? g.map(p => `<div><h3 data-nt="1">${esc(p.nom)}</h3>${statPj(p.id)}</div>`).join("") : ""}<div><h3>Combats passés</h3>${lBilans(60)}</div>`]; }
});

/* ---------- Actions ---------- */
const ACT_TABLE = {
  role(r) {
    const S = Store.s, t = S.tables[S.camp]; UI.sh = null; UI.pile = [];
    if (!t) { const c = Object.keys(S.tables).find(k => S.tables[k].role === r); if (c) return ACT.camp(c); nouvelleTable(T("Ma table"), "", false, r); }
    else if (t.demo) return ACT.vue(r === "mj" ? "mj" : moiId() || groupe()[0]?.id);
    else if (r === "joueur" && !t.role) { t.role = S.role = "joueur"; }
    else if (r === "mj" && !t.role) { const d = D(TB()), k = cleMJ(); if (d?.mj && !k) return ACT.ouvrir("clemj"); if (t.sync && !d && !(Synchro.etat()[0] === "ok" && Date.now() - (t.rej || 0) > 4000)) { const c = S.camp; clearTimeout(ACT_TABLE.att); ACT_TABLE.att = setTimeout(() => { if (Store.s.camp === c && !Store.s.tables[c]?.role && !UI.sh) ACT.role("mj"); }, 900); return dire("Connexion à la table en cours…"); } devenirMJ(); }
    else if (t.role === "mj") S.role = r; else return dire("Tu es joueur à cette table : ce rôle est définitif.");
    UI.tab = "tour"; Store.sauver(); Synchro.maj(); if (estMJ()) publier(); scrollTo(0, 0); rendre();
  },
  async cleok() { const k = normCode(UI.d.km), h = k && await empreinte(k); if (!h || h !== D(TB())?.mj) return dire("Clé incorrecte."); devenirMJ("", k); UI.sh = null; UI.pile = []; UI.tab = "tour"; Synchro.maj(); publier(); rendre(); dire("Te voilà MJ de cette table."); },
  vis(i, k) { const p = D(i); M(i, { vis: { ...p.vis, [k]: !p.vis[k] } }); },
  visp(i, k, j) { const p = D(i), l = Array.isArray(p.vis[k]) ? p.vis[k] : []; const n = l.includes(j) ? l.filter(x => x !== j) : [...l, j]; M(i, { vis: { ...p.vis, [k]: n.length ? n : true } }); },
  vuobj(i, o, v) { if (o === "+") { UI.d.zvu = basculeVu(UI.d.zvu, v); return rendre(); } M(i, { inv: D(i).inv.map(x => { if (String(x.id) !== o) return x; const { vu, ...r } = x, n = basculeVu(vu, v); return n ? { ...r, vu: n } : r; }) }); },
  async mdpok() { const m = String(UI.d.mdp || "").trim(); if (m.length < 4) return dire("Quatre caractères au moins."); UI.d.att = 1; rendre(); await poserMdp(m); UI.sh = ["table"]; UI.pile = []; UI.d = {}; haut = true; rendre(); dire("Mot de passe en place."); },
  async mdpnon() { UI.d.att = 1; rendre(); await poserMdp(""); UI.sh = ["table"]; UI.pile = []; UI.d = {}; rendre(); dire("Mot de passe retiré."); },
  async mdpent() { const c = Store.s.camp, t = Store.s.tables[c], d = Store.s.docs["table-" + c], m = String(UI.d.mdp || "").trim(), u = UI.d; if (!m) return; u.att = 1; u.err = 0; rendre(); const ok = await controle(c, m) === d.f.ve?.[0]; u.att = 0; if (!ok) { u.err = 1; return rendre(); } t.mdp = m; t.vr = +d.f.vr[0]; Store.ecrire(); UI.sh = null; UI.pile = []; Synchro.maj(); rendre(); dire("Te voilà à la table."); },
  mdpplus() { UI.plusT = Store.s.camp + ":" + (Store.s.docs["table-" + Store.s.camp]?.f.vr?.[0] || 0); UI.sh = null; UI.pile = []; rendre(); },
  enmain(i, n) { M(i, { main: n }); dire(T(n) + " : " + T("en main.")); },
  logoarme(i, t, r, x) { surObj(i, t, r, y => t === "inv" ? { ...y, am: { ...y.am, ic: x } } : { ...y, ic: x }); },
  vusort(i, n, v) { M(i, { sorts: D(i).sorts.map(x => { if (x.n !== n) return x; const { vu, ...r } = x, l = basculeVu(vu, v); return l ? { ...r, vu: l } : r; }) }); },
  /* bonus ajoutés directement sur une arme ou un objet : t = arms ou inv */
  efplus(i, t, r) {
    const d = UI.d, k = d.nk || "ca", v = parseFloat(String(d.nv ?? 1).replace(",", ".").replace("\u2212", "-")) || 0, f = k === "txt" ? { k, x: String(d.nx || "").slice(0, 200) } : { k, v }; if (k === "txt" ? !f.x : !v) return dire("Donne une valeur.");
    surObj(i, t, r, x => ({ ...x, ef: [...(Array.isArray(x.ef) ? x.ef : []), f].slice(0, 10), ...(t === "inv" && !x.al && !(Array.isArray(x.ef) && x.ef.length) ? { ac: 1 } : {}) })); delete d.nx; dire("Bonus ajouté.");
  },
  efmoins(i, t, r, n) { surObj(i, t, r, x => ({ ...x, ef: x.ef.filter((_, j) => j !== +n) })); },
  armm(i, j, v) { surObj(i, "arms", j, x => ({ ...x, m: +v })); },
  /* échanges */
  eq(s, i, n, mx) { const o = UI.d[s] = { ...UI.d[s] }; o[i] = cl01((o[i] || 0) + +n, 0, mx === undefined ? 9999 : +mx); if (!o[i]) delete o[i]; rendre(); },
  echgo() {
    const d = UI.d, me = moi(), mj = estMJ(), B = D(d.ea), or = p => Object.fromEntries(["po", "pa", "pc"].map(k => [k, cl01(d[p + k], 0, 999999)]).filter(x => x[1])), pris = (P, o) => Object.entries(o || {}).map(([i, q]) => { const x = P?.inv.find(y => String(y.id) === i); return x && { ...x, q }; }).filter(Boolean);
    const all = d.ea === "*", don = all ? [] : mj ? (d.eon ? [{ n: d.eon, tx: d.eox || "", q: 1 }] : []) : pris(me, d.eg), dor = all ? {} : or("eg_"), dem = all ? [] : pris(B, d.ew), dmo = all ? {} : or("ew_"); if (!d.et && !don.length && !dem.length && !valeur(dor) && !valeur(dmo)) return dire("Ajoute un objet, de l'argent ou un message."); if (!mj && valeur(dor) > valeur(me.or)) return dire("Tu n'as pas assez d'argent.");
    const i = envoyerEch({ de: ego(), a: d.ea, txt: String(d.et || "").slice(0, 600), don, dor, dem, dmo }); ACT.fermer(); dire(D(i).st === "msg" ? "Message envoyé." : "Offre envoyée.");
  },
  echok(i) { const e = D(i); if (e?.st !== "att") return; const m = conclure(e); if (m) return dire(m); M(i, { st: "ok" }); ACT.fermer(); dire("Échange conclu."); }, echnon(i) { M(i, { st: "non" }); ACT.fermer(); dire("Offre refusée."); }, echann(i) { M(i, { st: "ann" }); ACT.fermer(); }, echsup(i) { Store.oublier(i); ACT.fermer(); },
  /* objets sur mesure */
  efaj(k = "ca") { const n = UI.d.zc || 0; if (n < 10) { UI.d.zc = n + 1; UI.d["zk" + n] = k; } rendre(); }, efsup(j) { const d = UI.d; for (let i = +j; i < d.zc - 1; i++) for (const k of ["zk", "zv", "zx"]) d[k + i] = d[k + (i + 1)]; d.zc--; for (const k of ["zk", "zv", "zx"]) delete d[k + d.zc]; rendre(); },
  objgo(i, o) {
    if (!String(UI.d.zn || "").trim()) return dire("Donne un nom.");
    if (i === "mj") { const x = batirObj(UI.d); if (o) M(o, { o: x }); else Store.creer("objet", { o: x, cree: Date.now() }); ACT.fermer(); return dire("Objet enregistré."); }
    const p = D(i), av = [p.pv, calc(p).pvm], b = o && p.inv.find(y => String(y.id) === o), x = batirObj(UI.d, b || { id: uid("o") }); if (!b && equipable(x) && !x.al) x.ac = 1; M(i, { inv: b ? p.inv.map(y => y === b ? x : y) : [...p.inv, x] }); ajuster(i, av); ACT.fermer(); if (UI.sh?.[0] === "objet" && !b) ACT.fermer(); dire(x.n + (b ? " modifié." : " ajouté."));
  },
  objdon(i, j) { const x = D(i).o, p = D(j); M(j, { inv: ajoutInv(p.inv, x, Math.max(1, +x.q || 1)) }); dire(x.n + " : dans le sac de " + p.nom + "."); }, objsup(i) { Coffre.copie("Avant une suppression"); Store.oublier(i); ACT.fermer(); },
  porter(i, o) { const p = D(i), av = [p.pv, calc(p).pvm]; M(i, { inv: p.inv.map(y => String(y.id) === o ? { ...y, ac: y.ac ? 0 : 1 } : y) }); ajuster(i, av); },
  usobj(i, o) {
    const p = D(i), x = p.inv.find(y => String(y.id) === o); if (!x?.us) return; if (+x.ch > 0 && (+x.cu || 0) >= +x.ch) return dire("Plus de charge."); if (x.co && !(+x.q > 0)) return;
    M(i, { inv: p.inv.map(y => y === x ? { ...y, ...(+x.ch > 0 ? { cu: (+x.cu || 0) + 1 } : {}), ...(x.co ? { q: y.q - 1 } : {}) } : y) }); utiliser(i, x.us.t); filPj(i, "objet", { n: x.n });
    if (x.us.dg) jetDes(x.n, x.us.dg, false, { soin: x.us.k === "s", qui: p.nom, bs: r => x.us.k === "s" ? [["Pour moi", `cible|${i}|${r.t}|s`], ["Pour un autre", `ouvrir|cible|${r.t}|s`]] : x.us.k === "d" ? appl(r) : [] }); else dire(x.n + " : utilisé.");
  },
  /* combat */
  tueurok(id, p) { setCb(id, { tu: p || "-" }); if (p && D(p)) filCb(fight().l.find(y => y.id === id), "ko", { z: D(p).nom }); ACT.fermer(); },
  bil(k, v) { const b = UI.d.b; b[k] = k === "mvp" ? (b.mvp === v ? "" : v) : +v; rendre(); }, bilk(i, n) { const x = UI.d.b.p[i]; x.tu = Math.max(0, x.tu + +n); rendre(); },
  bilgo(ok) {
    const f = fight(), b = UI.d.b, px = b.px ? Math.floor(pxCombat() / Math.max(1, groupe().length)) : 0;
    if (+ok) { const nom = i => D(i)?.nom || ""; Store.creer("bilan", { fil: filBilan(), cree: Date.now(), jour: D(TB())?.jour || 1, rd: f.rd, iss: b.iss, dif: b.dif, mvp: b.mvp, note: String(UI.d.bn || "").slice(0, 300), px, pj: Object.entries(b.p).map(([i, x]) => ({ i, n: nom(i), ...x, ini: x.ini === "" ? "" : +x.ini })), mo: f.l.filter(x => !x.pj && !(x.h && x.pv > 0)).map(x => ({ n: x.n, m: x.pv <= 0 ? 1 : 0, tu: x.tu && x.tu !== "-" ? nom(x.tu) : "" })) }); ACT.finir(px); dire("Combat enregistré."); } else ACT.finir(0);
  },
  bilsup(i) { Coffre.copie("Avant une suppression"); Store.oublier(i); ACT.fermer(); },
  /* démo */
  demo() { demo(); }, demoreset() { const v = estMJ() ? "mj" : D(moiId())?.nom; Store.viderTable(Store.s.camp); demo(); const p = groupe().find(x => x.nom === v); ACT.vue(p ? p.id : "mj"); dire("Démo remise à zéro."); },
  demofin() { const c = Store.s.camp; UI.sh = null; UI.pile = []; UI.hist = []; Store.viderTable(c); Store.s.camp = Object.keys(Store.s.tables)[0] || ""; Store.s.role = Store.s.tables[Store.s.camp]?.role || ""; UI.tab = ""; Store.sauver(); Synchro.maj(); scrollTo(0, 0); rendre(); },
  vue(v) { const S = Store.s; if (!demoOn()) return; UI.sh = null; UI.pile = []; if (v === "mj") S.role = "mj"; else { S.role = "joueur"; S.moi[S.camp] = v; } UI.tab = "tour"; UI.vu = ""; Store.sauver(); if (estMJ()) publier(); scrollTo(0, 0); rendre(); }
};

/* ---------- Mode démo : un MJ, quatre joueurs, une campagne en cours ---------- */
const barreDemo = () => !demoOn() ? "" : `<div class="dm"><b>Démo</b><div data-nt="1"><button aria-pressed="${estMJ()}" data-do="vue|mj">${LANG === "en" ? "GM" : "MJ"}</button>${groupe().map(p => `<button aria-pressed="${!estMJ() && p.id === moiId()}" data-do="vue|${p.id}">${esc(p.nom)}</button>`).join("")}</div><button class="ib" data-do="ouvrir|demoinfo" aria-label="À propos de la démo"><b class="rdi">i</b></button></div>`;
SH.demoinfo = () => ["Mode démo", `<p>Une table fictive pour tout essayer : un MJ, quatre joueurs, un combat en cours. En haut, passe du MJ à chaque joueur pour voir ce que chacun voit.</p><ul class="lst"><li>MJ : tape un nom dans la barre de recherche du combat, mets un ennemi à 0 PV, puis termine le combat.</li><li>MJ, Outils : crée un garde ou un vendeur.</li><li>Lyra : un échange l'attend dans Groupe.</li><li>Brakka : son sac contient une arme sur mesure.</li><li>Nessa cache ses PV et son sac : regarde sa fiche depuis un autre joueur.</li></ul><p class="mu">Rien n'est envoyé : la démo reste sur cet appareil et n'entre pas dans tes sauvegardes.</p><div class="rg">${btn("Remettre à zéro", "demoreset")}${btn("Quitter la démo", "demofin", "d")}</div>`];
function demo() {
  const S = Store.s, dej = Object.keys(S.tables).find(c => S.tables[c].demo); UI.sh = null; UI.pile = []; UI.hist = []; UI.renc = {}; UI.pn = null;
  if (dej) { S.camp = dej; S.role = "mj"; UI.tab = "tour"; Store.sauver(); Synchro.maj(); rendre(); return; }
  const c = nouveauCode(); S.tables[c] = { nom: X("Les cloches de Valbrume", "The Bells of Valbrume"), sync: false, role: "mj", demo: 1 }; S.camp = c; S.role = "mj"; Store.creer("table", { nom: S.tables[c].nom, jour: 12, h: 18, met: "Brume épaisse", sync: false }, TB());
  const Sp = a => a.map(n => ({ n, p: true })), J = 864e5, now = Date.now();
  const ly = creerPj({ nom: "Lyra", race: "Haut-elfe", cl: "Magicien", sous: true, niv: 5, joueur: "Alix", base: tableau("Magicien"), aut: { ...zero(), int: 2 }, comp: { Arcanes: 1, Histoire: 1, Investigation: 1, Perception: 1 }, arm: "Armure de mage / draconique", sorts: Sp(["Trait de feu", "Rayon de givre", "Main de mage", "Lumière", "Bouclier", "Projectile magique", "Détection de la magie", "Sommeil", "Foulée brumeuse", "Rayon ardent", "Toile d'araignée", "Boule de feu", "Contresort"]).concat([{ n: "Identification", p: false }]), arms: [{ n: "Dague", b: "Dague" }], inv: [{ id: "o1", n: "Potion de guérison", q: 2, dg: "2d4+2", w: 0.2 }, { id: "o2", n: "Rations (1 jour)", q: 5, w: 1 }, { id: "o3", n: "Grimoire", q: 1, w: 1.5, tx: X("Contient tous mes sorts.", "Holds all my spells.") }, { id: "o4", n: X("Broche de l'aube", "Dawn Brooch"), q: 1, w: 0, tx: X("Trouvée dans la crypte, tiède au toucher.", "Found in the crypt, warm to the touch."), ef: [{ k: "ca", v: 1 }, { k: "comp:Perception", v: 2 }], ac: 1 }], or: { pp: 0, po: 64, pe: 0, pa: 12, pc: 0 }, px: 6800, emp: { 1: 1, 2: 1 }, notes: X("Cherche son maître, disparu avec la cloche d'argent.", "Looking for her master, who vanished with the silver bell.") });
  const th = creerPj({ nom: "Torvald", race: "Nain des collines", cl: "Clerc", sous: true, niv: 5, joueur: "Noé", base: tableau("Clerc"), aut: { ...zero(), sag: 2 }, comp: { "Médecine": 1, Religion: 1, Intuition: 1 }, arm: "Cotte de mailles", bcl: true, sorts: Sp(["Flamme sacrée", "Assistance", "Stabilisation", "Thaumaturgie", "Soins", "Mot de guérison", "Bénédiction", "Éclair traçant", "Arme spirituelle", "Aide", "Esprits gardiens", "Retour à la vie"]), arms: [{ n: "Marteau de guerre", b: "Marteau de guerre" }], inv: [{ id: "o1", n: "Trousse de soins", q: 1, w: 1.5 }, { id: "o2", n: "Eau bénite", q: 2, w: 0.5 }], or: { pp: 0, po: 38, pe: 0, pa: 5, pc: 0 }, px: 6800, conc: "Bénédiction" });
  const br = creerPj({ nom: "Brakka", race: "Demi-orque", cl: "Barbare", sous: true, niv: 5, joueur: "Sacha", base: tableau("Barbare"), aut: { ...zero(), for: 2 }, comp: { "Athlétisme": 1, Intimidation: 1, Survie: 1, Perception: 1 }, arm: "Défense sans armure (CON)", arms: [{ n: "Javeline", b: "Javeline" }], inv: [{ id: "o1", n: X("Hache du sonneur", "Bellringer's Axe"), q: 1, w: 3.5, tx: X("Elle tinte quand un mort-vivant approche.", "It chimes when undead draw near."), am: { d: "1d12", ty: "tranchant", p: "lourde, deux mains", m: 1 }, us: { t: "B", dg: "2d6 tonnerre", k: "d" }, ch: 3, cu: 1, cr: "l", ac: 1 }, { id: "o2", n: "Potion de guérison", q: 1, dg: "2d4+2", w: 0.2 }], or: { pp: 0, po: 12, pe: 0, pa: 0, pc: 40 }, px: 6800, res: { rage: 1 } });
  const ne = creerPj({ nom: "Nessa", race: "Halfelin pied-léger", cl: "Roublard", sous: true, niv: 5, joueur: "Camille", base: tableau("Roublard"), aut: { ...zero(), dex: 2 }, comp: { "Discrétion": 2, Escamotage: 2, Perception: 1, Tromperie: 1, Acrobaties: 1, Investigation: 1 }, arm: "Cuir clouté", arms: [{ n: "Épée courte", b: "Épée courte" }, { n: "Arc court", b: "Arc court" }], inv: [{ id: "o1", n: "Outils de voleur", q: 1, w: 0.5 }, { id: "o2", n: X("Bourse d'un inconnu", "A stranger's purse"), q: 1, w: 0.1, tx: X("Surtout, n'en parler à personne.", "Tell no one about this.") }], or: { pp: 2, po: 141, pe: 0, pa: 3, pc: 0 }, px: 6800, vis: { pv: true, sac: true, notes: true }, notes: X("A volé la bourse du bourgmestre.", "Stole the mayor's purse.") });
  const N4 = [ly, th, br, ne], nm = i => D(i).nom, info = (t, f, h) => Store.creer(t, { secret: "", pub: true, cree: now - h * J, ...f });
  info("quete", { titre: X("Retrouver la cloche d'argent", "Find the silver bell"), st: "En cours", txt: X("Volée la nuit de la brume. Sans elle, les morts ne dorment plus.", "Stolen on the night of the fog. Without it, the dead no longer rest."), secret: X("Le sonneur l'a cachée lui-même sous l'autel.", "The bellringer hid it himself, under the altar.") }, 1);
  info("quete", { titre: X("Escorter le convoi de sel", "Escort the salt convoy"), st: "Réussie", txt: X("Trois chariots, payés 120 po.", "Three wagons, paid 120 gp.") }, 8); info("quete", { titre: X("La veuve du moulin", "The widow at the mill"), st: "Rumeur", pub: false, txt: X("Elle parle à son mari toutes les nuits.", "She talks to her husband every night.") }, 3);
  info("lieu", { titre: X("Le beffroi de Valbrume", "Valbrume Belfry"), txt: X("Quatre étages, un escalier effondré, aucune cloche.", "Four floors, a collapsed staircase, no bell.") }, 4); info("lieu", { titre: X("Crypte sous l'autel", "Crypt beneath the altar"), pub: false, txt: X("Porte DD 15. Deux ombres gardent la cloche.", "Door DC 15. Two shadows guard the bell.") }, 2);
  info("pnj", { titre: X("Aldous, le sonneur", "Aldous, the bellringer"), st: "Méfiant", txt: X("Vieil homme sourd, mains tremblantes.", "Deaf old man, trembling hands."), secret: X("Il a volé la cloche pour ne plus entendre sa femme.", "He stole the bell so he would stop hearing his wife.") }, 5); info("note", { titre: X("Résumé de la séance 4", "Session 4 recap"), txt: X("Le groupe a traversé le marais et perdu un cheval.", "The party crossed the marsh and lost a horse.") }, 2);
  const P = (o, sv, h) => { const i = creerPnj(o, sv); M(i, { cree: now - h * J }); return i; }, base = { race: [], sx: [], age: [], tmp: [], cat: [], prix: "" };
  P({ ...base, typ: "garde", lieu: 0, age: [0], tmp: [2, 11] }, false, .2); const bo = P({ ...base, typ: "vendeur", lieu: 0, age: [3], tmp: [5], cat: ["vi", "av"] }, true, 1.2); M(bo, { pub: true }); P({ ...base, typ: "vendeur", lieu: 3, age: [2], tmp: [4, 6], cat: ["ma", "po"] }, true, 6); P({ ...base, typ: "citoyen", lieu: 1 }, false, 2.1); P({ ...base, typ: "malfrat", lieu: 2, tmp: [3] }, false, 3.3);
  const bl = (h, jour, rd, iss, dif, mvp, note, px, pj, mo) => Store.creer("bilan", { cree: now - h * J, jour, rd, iss, dif, mvp, note, px, pj: pj.map(([i, ini, et, tu, d, s, k]) => ({ i, n: nm(i), ini, et, tu, d, s, k })), mo: mo.map(([n, tu]) => ({ n, m: tu === null ? 0 : 1, tu: tu ? nm(tu) : "" })) });
  bl(9, 3, 4, 0, 1, br, X("Brakka a lancé un loup dans la rivière.", "Brakka threw a wolf into the river."), 150, [[ly, 12, 4, 1, 0, 0, 0], [th, 7, 3, 0, 9, 0, 0], [br, 15, 3, 2, 14, 6, 0], [ne, 21, 4, 1, 0, 0, 0]], [["Loup 1", br], ["Loup 2", br], ["Loup 3", ne], ["Loup 4", ly]]);
  bl(5, 8, 6, 0, 2, th, X("Torvald a relevé Lyra deux fois.", "Torvald got Lyra back up twice."), 262, [[ly, 9, 1, 2, 31, 14, 2], [th, 11, 2, 1, 12, 0, 0], [br, 18, 2, 1, 27, 8, 0], [ne, 16, 3, 1, 5, 0, 0]], [["Goule 1", ly], ["Goule 2", ly], ["Goule 3", br], ["Nécrophage", th], ["Zombi", ne]]);
  bl(2, 11, 3, 1, 3, "", X("Fuite par le toit du beffroi.", "Escape across the belfry roof."), 0, [[ly, 17, 2, 0, 11, 0, 0], [th, 4, 1, 0, 30, 0, 0], [br, 13, 1, 0, 38, 0, 1], [ne, 19, 3, 0, 6, 0, 0]], [["Troll", null]]);
  const E = (o, h) => { const i = envoyerEch(o); M(i, { cree: now - h * J }); return i; }; E({ de: br, a: ly, txt: X("Ta potion contre mon or ? Je cogne, tu soignes.", "Your potion for my gold? I hit, you heal."), dor: { po: 12 }, dem: [{ ...D(ly).inv[0], q: 1 }] }, .05); E({ de: ne, a: "*", txt: X("Ne dites rien au bourgmestre. Rendez-vous au puits.", "Say nothing to the mayor. Meet at the well.") }, .1); const e3 = E({ de: th, a: br, txt: X("Tu en auras besoin.", "You'll need it."), don: [{ id: "x", n: "Potion de guérison", dg: "2d4+2", q: 1 }] }, 4); M(e3, { st: "ok" });
  Store.creer("objet", { cree: now, o: batirObj({ zn: X("Lanterne des égarés", "Lantern of the Lost"), ztx: X("Sa flamme penche toujours vers le nord.", "Its flame always leans north."), zc: 2, zk0: "comp:Survie", zv0: 2, zk1: "txt", zx1: X("Éclaire à travers la brume", "Shines through fog"), zut: "A", zuj: "", zuk: "a", zch: 1, zcr: "l", zal: true, zq: 1, zw: 1 }) });
  Store.creer("jets", { l: [["Nessa", "Discrétion", 27, "d20 (16) +11", 9], ["Brakka", "Athlétisme", 8, "d20 (1) +7", 14, "rate"], ["Lyra", "Arcanes", 24, "d20 (17) +7", 22], ["Torvald", "Médecine", 21, "d20 (14) +7", 35]].map(([w, l, t, d, m, k]) => ({ w, l, t, d, k: k || "", ts: now - m * 6e4 })) }, "jets-demo-" + c);
  ajouterMonstre(MONS["Nécrophage"] || MONS["Hobgobelin"], 1); ajouterMonstre(MONS["Squelette"], 3); const f = fight(); setFight({ l: [...f.l, ...N4.map(i => ({ id: uid("c"), n: nm(i), k: "pj", pj: i, dx: calc(D(i)).ini }))] }); for (const i of N4) M(i, { ini: de(20) + calc(D(i)).ini, iniC: fight().cid });
  ACT.debut(); degats(ly, 9); degats(br, 21); degats(ne, 26); soigner(br, 5); { const x = fight().l.find(y => y.mo === "Squelette"); if (x) setCb(x.id, { pv: 0, tu: th }); const y = fight().l.find(z => z.mo && z.mo !== "Squelette"); if (y) setCb(y.id, { pv: Math.ceil(y.max * .45) }); } setFight({ rd: 2, prep: false, cur: fight().l.find(z => z.pj === ly).id });
  /* Fil du premier round, pour montrer l'historique du combat */
  { const F = fight(), mo = F.l.filter(x => x.mo), nc = mo.find(x => x.mo !== "Squelette") || mo[0], [q1, q2] = mo.filter(x => x.mo === "Squelette"), C = x => ["c:" + x.id, x.n], P = i => [i, nm(i)], t0 = Store.temps() - 6e5; let n = 0;
    const ev = (rd, [q, w], a, o = {}) => ({ ts: t0 + ++n * 9e3, c: F.cid, rd, q, w, a, ...o }), J = [ev(1, P(ne), "tour"), ev(1, P(ne), "mvt", { v: 7.5 }), ev(1, P(ne), "jet", { n: "Arc court", v: 21, d: "d20 (14) +7" }), ev(1, P(ne), "deg", { n: "Arc court", v: 7, d: "1d6 (3) + 4" }), ev(1, C(nc), "tour"), ev(1, P(br), "pv", { v: -21, e: 3 }), ev(1, P(ne), "pv", { v: -26, e: 2 }), ev(1, P(br), "tour"), ev(1, P(br), "cap", { n: "Rage" }), ev(1, P(br), "jet", { n: X("Hache du sonneur", "Bellringer's Axe"), v: 19, d: "d20 (11) +8" }), ev(1, P(br), "deg", { n: X("Hache du sonneur", "Bellringer's Axe"), v: 13, d: "1d12 (8) + 5" }), ev(1, P(th), "tour"), ev(1, P(th), "sort", { n: "Bénédiction", v: 1 }), ...(q1 ? [ev(1, P(th), "jet", { n: "Marteau de guerre", v: 17, d: "d20 (12) +5" }), ev(1, C(q1), "ko", { z: nm(th) })] : []), ...(q2 ? [ev(1, C(q2), "tour"), ev(1, P(ly), "pv", { v: -9, e: 3 })] : []), ev(2, P(ly), "tour")];
    M("jets-demo-" + c, { f: J }); M(FI(), { log: [ev(1, C(nc), "jet", { n: "Griffes", v: 18, d: "d20 (14) +4" }), ev(1, C(nc), "pv", { v: -7, e: 3, s: "Arc court, " + nm(ne) })].map((e, i) => ({ ...e, ts: t0 + 5 * 9e3 + (i ? -4e3 : 5e2) })) }); if (D(JD())?.f?.length) M(JD(), { f: [] }); }
  S.moi[c] = ly; UI.tab = "tour"; Store.sauver(); Synchro.maj(); publier(); rendre(); scrollTo(0, 0); ACT.ouvrir("demoinfo");
}
