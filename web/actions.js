"use strict";
/* Actions des boutons, rendu et démarrage */
const N = () => cl01(String(UI.d.n ?? "").replace(",", "."), 0, 9999);
const modif = (i, k, v) => M(i, { [k]: v });
const PRIO = { Barbare: "for con dex sag cha int", Barde: "cha dex con sag int for", Clerc: "sag con for dex cha int", Druide: "sag con dex int cha for", Ensorceleur: "cha con dex sag int for", Guerrier: "for con dex sag cha int", Magicien: "int dex con sag cha for", Moine: "dex sag con for int cha", Occultiste: "cha con dex sag int for", Paladin: "for cha con sag dex int", "Rôdeur": "dex sag con for int cha", Roublard: "dex con int cha sag for" };
const tableau = (cl, v = [15, 14, 13, 12, 10, 8]) => Object.fromEntries(PRIO[cl].split(" ").map((c, i) => [c, v[i]]));
/* Après un changement de fiche : garde les PV cohérents avec le nouveau maximum */
function ajuster(i, avant) { const p = D(i); if (!p || p.t !== "pj") return; const k = calc(p); if (p.pv > k.pvm || (avant && avant[0] >= avant[1])) { if (p.pv !== k.pvm) M(i, { pv: k.pvm }); } }
function nouvelleTable(nom, code, sync) { code = code || nouveauCode(); Store.s.tables[code] = Store.s.tables[code] || { nom, sync: !!sync }; if (sync) Store.s.tables[code].sync = true; Store.s.camp = code; if (!Store.s.docs[TB()] && !sync) Store.creer("table", { nom, jour: 1, h: 8, sync: false }, TB()); Store.sauver(); return code; }
function creerPj(f) { const i = Store.creer("pj", { dev: Store.s.dev, ...f }); const k = calc(D(i)); M(i, { pv: k.pvm }); return i; }
const invit = (p, x) => ({ inv: [...p.inv, { id: uid("o"), q: 1, w: 0, ...x }] });
const boire = (i, o) => { const p = D(i), x = p.inv.find(y => String(y.id) === o); if (!x || !(+x.q > 0)) return; M(i, { inv: p.inv.map(y => y === x ? { ...y, q: y.q - 1 } : y) }); utiliser(i, "A"); jetDes(x.n, x.dg, false, { soin: 1, qui: p.nom, bs: r => [["Pour moi", `cible|${i}|${r.t}|s`], ["Pour un autre", `ouvrir|cible|${r.t}|s`]] }); };

const ACT = {
  role(r) { Store.s.role = r; if (!Store.s.camp) { const c = Object.keys(Store.s.tables)[0]; if (c) Store.s.camp = c; else nouvelleTable(T("Ma table")); } UI.tab = TABS[r][0][0]; UI.sh = null; UI.pile = []; Store.sauver(); Synchro.maj(); if (r === "mj") publier(); scrollTo(0, 0); rendre(); },
  rejoindre() { const c = normCode(UI.d.code || $("#u_code")?.value); if (!c) return dire("Le code compte 8 caractères, par exemple ABCD-EFGH."); nouvelleTable("Table " + c, c, true); if (!Store.s.role) Store.s.role = "joueur"; UI.tab = estMJ() ? "groupe" : "fiche"; UI.sh = null; UI.pile = []; UI.d = {}; Synchro.maj(); rendre(); dire("Table rejointe."); },
  ouvrir(n, ...a) { if (UI.sh) UI.pile.push([UI.sh, UI.d]); UI.sh = [n, ...a]; UI.d = {}; UI.voir = 60; if (n === "ajsorts" || n === "tsorts") { UI.q = ""; UI.fn = ""; UI.fe = ""; UI.fx = ""; UI.fc = n === "tsorts" ? "*" : ""; } if (n === "magie") { UI.qm = ""; UI.mr = ""; UI.mc = ""; } if (n === "aide") UI.aq = ""; haut = true; cacher(); rendre(); },
  fermer() { const x = UI.pile.pop(); UI.sh = x ? x[0] : null; UI.d = x ? x[1] : {}; rendre(); },
  tab(t) { UI.tab = t; UI.sh = null; UI.pile = []; UI.voir = 60; cacher(); rendre(); scrollTo(0, 0); },
  av(v) { UI.av = +v; rendre(); }, but(v = "") { UI.but = v; rendre(); }, bf(v = "") { UI.bf = v; UI.voir = 60; rendre(); }, cf(v = "") { UI.cf = v; rendre(); },
  brou(k, v) { UI.d[k] = v; rendre(); }, mettren(v) { UI.d.n = v; rendre(); }, plusvoir() { UI.voir += 80; rendre(); },
  /* personnage */
  nouveau(mj) { UI.sh = null; UI.pile = []; const i = creerPj({ nom: "", cl: "Guerrier", base: tableau("Guerrier") }); if (!mj) { Store.s.moi[Store.s.camp] = i; UI.tab = "fiche"; } ACT.ouvrir("perso", i); },
  jouer(i) { Store.s.moi[Store.s.camp] = i; Store.sauver(); UI.tab = "fiche"; UI.sh = null; UI.pile = []; rendre(); },
  copierpj(i) { const f = Object.fromEntries(Object.entries(Store.s.docs[i].f).map(([k, v]) => [k, structuredClone(v[0])])); f.iniC = ""; f.fin = ""; f.dev = Store.s.dev; const j = Store.creer("pj", f), im = Store.s.docs["img-" + i]?.f.d?.[0]; if (im) poserImage(j, { d: im, pub: true }); ACT.jouer(j); },
  suppr(i) { M(i, { del: true }); if (D("img-" + i)) M("img-" + i, { d: "", del: true }); if (Store.s.moi[Store.s.camp] === i) delete Store.s.moi[Store.s.camp]; const f = D(FI()); if (f && f.l.some(x => x.pj === i)) setFight({ l: f.l.filter(x => x.pj !== i) }); UI.sh = null; UI.pile = []; rendre(); dire("Supprimé."); },
  tableau(i, r) { const p = D(i), a = [p.pv, calc(p).pvm]; const v = r ? Array.from({ length: 6 }, () => { const d = [de(6), de(6), de(6), de(6)].sort((x, y) => y - x); return d[0] + d[1] + d[2]; }).sort((x, y) => y - x) : undefined; M(i, { base: tableau(p.cl, v) }); ajuster(i, a); },
  mcomp(i, n) { const p = D(i); M(i, { comp: { ...p.comp, [n]: ((+p.comp[n] || 0) + 1) % 3 } }); },
  msauv(i, c) { const p = D(i); M(i, { sv: { ...p.sv, [c]: !p.sv[c] } }); },
  pv(i, n) { n = +n; n < 0 ? degats(i, -n) : soigner(i, n); },
  deg(i, m) { const n = N(); if (!n) return dire("Entre un nombre."); degats(i, m ? Math.floor(n / 2) : n); ACT.fermer(); }, soin(i) { const n = N(); if (!n) return dire("Entre un nombre."); soigner(i, n); ACT.fermer(); },
  pvt(i) { const n = N(), p = D(i); if (n > p.pvt) M(i, { pvt: n }); else dire("Tu gardes les " + p.pvt + " PV temporaires actuels, plus élevés."); ACT.fermer(); },
  plein(i) { soigner(i, 9999); ACT.fermer(); }, azero(i) { const p = D(i); degats(i, p.pv + p.pvt); ACT.fermer(); },
  etat(i, e) { const p = D(i), a = !p.et.includes(e), f = { et: a ? [...p.et, e] : p.et.filter(x => x !== e) }; if (a && p.conc && ["Étourdi", "Paralysé", "Inconscient", "Incapable d'agir", "Pétrifié"].includes(e)) { f.conc = ""; f.cdd = 0; dire("Concentration perdue."); } M(i, f); },
  epuis(i, n) { M(i, { ep: +n }); ajuster(i); }, insp(i) { M(i, { insp: !D(i).insp }); }, conc(i, s = "") { M(i, { conc: s, cdd: 0 }); },
  test(i, c) { const p = D(i), k = calc(p); d20("Test de " + CARS.find(x => x[0] === c)[1], k.m[c], { qui: p.nom, auto: tAuto(p) }); },
  sauv(i, c) { const p = D(i), k = calc(p); d20("Sauvegarde de " + CARS.find(x => x[0] === c)[1], k.sv[c], { qui: p.nom, auto: (p.ep >= 3 ? -1 : 0) + (c === "dex" && p.et.includes("Entravé") ? -1 : 0) }); },
  comp(i, n) { const p = D(i), k = calc(p); d20(n, k.comp(n), { qui: p.nom, auto: tAuto(p) + (n === "Discrétion" && k.disc ? -1 : 0) }); },
  ini(i) { const p = D(i), k = calc(p), co = D(CO()), r = d20("Initiative", k.m.dex + (p.cl === "Barde" && k.niv > 1 ? Math.floor(k.pb / 2) : 0), { qui: p.nom, auto: (p.cl === "Barbare" && k.niv >= 7 ? 1 : 0) + tAuto(p) }); M(i, { ini: r.t, iniC: co?.cid || fight().cid || "" }); },
  att(i, j) { const p = D(i), k = calc(p), a = p.arms[j], c = armeCalc(p, k, a); utiliser(i, "A"); d20(a.n, c.b, { att: 1, crit: k.crit, auto: autoAv(p, k), qui: p.nom, bs: r => r.k === "rate" ? [] : [[r.k === "crit" ? "Dégâts critiques" : "Dégâts " + c.d, `degarme|${i}|${j}${r.k === "crit" ? "|1" : ""}`]] }); },
  degarme(i, j, cr) { const p = D(i), c = armeCalc(p, calc(p), p.arms[j]); jetDes(p.arms[j].n, c.d, !!cr, { qui: p.nom, bs: appl }); },
  res(i, r, d) { const p = D(i), x = calc(p).res.find(y => y.k === r); M(i, { res: { ...p.res, [r]: cl01((+p.res[r] || 0) + +d, 0, x?.max || 0) } }); },
  cap(i, r, t, n) { if (!depenser(i, r)) return; utiliser(i, t); const p = D(i), k = calc(p); if (r === "sec") return jetDes(n, "1d10+" + k.niv, false, { soin: 1, qui: p.nom, bs: x => [["Récupérer " + x.t + " PV", `cible|${i}|${x.t}|s`]] }); if (r === "fou") M(i, { tr: { ...p.tr, a: 0 } }); if (r === "imp") return ACT.ouvrir("cible", "1", "s"); if (r === "souffle") return jetDes("Souffle, DD " + (8 + k.pb + k.m.con), (k.niv >= 16 ? 5 : k.niv >= 11 ? 4 : k.niv >= 6 ? 3 : 2) + "d6", false, { qui: p.nom, bs: appl }); if (r === "endurance") M(i, { pv: 1, mort: { s: 0, e: 0 }, et: p.et.filter(e => e !== "Inconscient" && e !== "À terre") }); dire(n + " : utilisé."); },
  tr(i, c) { const p = D(i); M(i, { tr: { ...p.tr, [c]: p.tr[c] ? 0 : 1 } }); },
  bouge(i) { const p = D(i), v = calc(p).vit; M(i, { tr: { ...p.tr, m: p.tr.m >= v ? 0 : Math.min(v, p.tr.m + 1.5) } }); },
  neuf(i) { M(i, { tr: { a: 0, b: 0, r: 0, m: 0 } }); dire("Actions et mouvement remis à neuf."); },
  fin(i) { const co = D(CO()); M(i, { fin: co.cid + ":" + co.rd }); dire("Fin de tour envoyée au MJ."); },
  mort(i) { jetMort(i); },
  cconc(i) { const p = D(i), k = calc(p), r = d20("Concentration : " + p.conc, k.sv.con, { dd: p.cdd, qui: p.nom }); if (r.reussi) M(i, { cdd: 0 }); else { dire("Concentration perdue : " + p.conc + "."); M(i, { conc: "", cdd: 0 }); } },
  /* sorts */
  emp(i, k, d) { const p = D(i); M(i, { emp: { ...p.emp, [k]: Math.max(0, (+p.emp[k] || 0) + +d) } }); },
  prep(i, n) { const p = D(i), k = calc(p), x = p.sorts.find(s => s.n === n); if (!x.p && k.cl.prep && p.sorts.filter(s => s.p && SORT(p, s.n)?.niv).length >= k.prep) dire("Tu dépasses tes " + k.prep + " sorts préparés."); M(i, { sorts: p.sorts.map(s => s.n === n ? { ...s, p: !s.p } : s) }); },
  ajsort(i, n) { const p = D(i), a = p.sorts.some(s => s.n === n), k = calc(p); M(i, { sorts: a ? p.sorts.filter(s => s.n !== n) : [...p.sorts, { n, p: !k.cl.prep || p.sorts.filter(s => s.p && SORT(p, s.n)?.niv).length < k.prep }], ...(a && p.psorts.some(s => s.n === n) ? { psorts: p.psorts.filter(s => s.n !== n) } : {}) }); if (a && UI.sh?.[0] === "sort") ACT.fermer(); },
  ajpsort(i) { const d = UI.d, p = D(i), n = String(d.sn || "").trim().replace(/\|/g, "/"); if (!n) return dire("Donne un nom au sort."); M(i, { psorts: [...p.psorts.filter(s => s.n !== n), { n, niv: +(d.sniv ?? 1), tps: d.stps || "A", po: d.spo || "", du: d.sdu || "", us: d.sus || "d", jet: d.sjet || "", dg: d.sdg || "", up: d.sup || "", c: !!d.sc, tx: d.stx || "", ad: d.sad || 0 }], sorts: [...p.sorts.filter(s => s.n !== n), { n, p: true }] }); ACT.fermer(); dire(n + " ajouté."); },
  lance(i, n, e) {
    const p = D(i), s = SORT(p, n), f = {}; if (e.startsWith("arc")) { if (!depenser(i, e)) return; } else if (e !== "0" && e !== "r") f.emp = { ...p.emp, [e]: (+p.emp[e] || 0) + 1 };
    let m = n + (e === "r" ? " lancé en rituel." : " lancé."); if (s.c) { if (p.conc && p.conc !== n) m += " Concentration sur " + p.conc + " terminée."; f.conc = n; f.cdd = 0; } UI.d = { emp: e }; const nv = emplacements(p).find(x => x.k === e)?.niv || s.niv; M(i, f); if (e !== "r") utiliser(i, s.t); dire(m);
    const k = calc(D(i)), des = sortDes(s, nv, D(i), k); if (s.jet === "att") ACT.satt(i, n, nv); else if (des) ACT.sdes(i, n, nv); else ACT.fermer();
  },
  satt(i, n, nv) { const p = D(i), k = calc(p), s = SORT(p, n), des = sortDes(s, +nv, p, k); d20(n, k.att, { att: 1, auto: autoAv(p, k), qui: p.nom, bs: r => r.k === "rate" || !des ? [] : [[r.k === "crit" ? "Dégâts critiques" : "Dégâts", `sdes|${i}|${n}|${nv}${r.k === "crit" ? "|1" : ""}`]].concat(/rayon/i.test(s.tx) && s.us === "d" && s.jet === "att" && (n === "Rayon ardent" || n === "Décharge occulte") ? [["Rayon suivant", `satt|${i}|${n}|${nv}`]] : []) }); },
  sdes(i, n, nv, cr) { const p = D(i), s = SORT(p, n), so = s.us === "s", t = n + (s.jet && s.jet !== "att" ? ", " + s.jet.replace("½", "") + " DD " + calc(p).dd : ""); jetDes(t, sortDes(s, +nv, p, calc(p)), !!cr, { soin: so, qui: p.nom, bs: r => so ? [["Qui soigner ?", `ouvrir|cible|${r.t}|s`]] : /temporaires/.test(s.dg) ? [["Prendre " + r.t + " PV temporaires", `pvtn|${i}|${r.t}`]] : s.us === "d" ? appl(r) : [] }); },
  pvtn(i, n) { if (+n > D(i).pvt) M(i, { pvt: +n }); cacher(); },
  /* sac, armes, capacités */
  ajarme(i, n) { const p = D(i), a = ARMES[n]; M(i, { arms: [...p.arms, a ? { n: a.n, b: a.n } : { n: "Arme", d: "1d6", ty: "tranchant" }] }); UI.sh = null; UI.pile = []; if (!a) ACT.ouvrir("arme", i, String(p.arms.length)); else { rendre(); dire(a.n + " ajoutée."); } },
  suparme(i, j) { M(i, { arms: D(i).arms.filter((_, x) => x !== +j) }); ACT.fermer(); },
  ajcap(i) { const d = UI.d, p = D(i); if (!d.cn) return dire("Donne un nom."); M(i, { caps: [...p.caps, { id: uid("k"), n: d.cn, tx: d.ctx || "", t: d.ct || "A", max: cl01(d.cm, 0, 99), r: d.cr || "l" }] }); ACT.fermer(); },
  supcap(i, c) { M(i, { caps: D(i).caps.filter(x => String(x.id) !== c) }); ACT.fermer(); },
  ajobj(i, n) { const p = D(i), d = UI.d; if (n === "-1") { if (!d.on) return dire("Donne un nom."); M(i, invit(p, { n: d.on, tx: d.otx || "", q: cl01(d.oq ?? 1, 0, 9999), dg: d.odg || "" })); return ACT.fermer(); } const o = OBJETS[n], x = p.inv.find(y => y.n === o[0]); M(i, x ? { inv: p.inv.map(y => y === x ? { ...y, q: (+y.q || 0) + o[1] } : y) } : invit(p, { n: o[0], q: o[1], dg: o[2] || "" })); dire(o[0] + " ajouté."); },
  supobj(i, o) { M(i, { inv: D(i).inv.filter(x => String(x.id) !== o) }); ACT.fermer(); },
  qte(i, o, d) { M(i, { inv: D(i).inv.map(x => String(x.id) === o ? { ...x, q: Math.max(0, (+x.q || 0) + +d) } : x) }); },
  boire, donner(i, o, j) { const p = D(i), x = p.inv.find(y => String(y.id) === o), q = D(j), z = q.inv.find(y => y.n === x.n); ACT.qte(i, o, -1); M(j, z ? { inv: q.inv.map(y => y === z ? { ...y, q: (+y.q || 0) + 1 } : y) } : invit(q, { n: x.n, tx: x.tx || "", dg: x.dg || "", w: x.w || 0 })); dire(x.n + " donné à " + q.nom + "."); },
  cible(i, n, t, m) { n = m ? Math.floor(n / 2) : +n; if (i.startsWith("c:")) { const x = fight().l.find(y => y.id === i.slice(2)); setCb(x.id, { pv: cl01(x.pv + (t === "s" ? n : -n), 0, x.max) }); dire(x.n + (t === "s" ? " : +" : " : \u2212") + n + " PV."); } else { t === "s" ? soigner(i, n) : degats(i, n); dire(D(i).nom + (t === "s" ? " : +" : " : \u2212") + n + " PV."); } cacher(); if (t === "s" && UI.sh?.[0] === "cible") ACT.fermer(); },
  /* repos */
  dv(i) { const p = D(i), k = calc(p); M(i, { dvu: p.dvu + 1 }); const r = jetDes("Dé de vie", "1d" + k.dv + (k.m.con ? sg(k.m.con).replace("\u2212", "-") : ""), false, { soin: 1, qui: p.nom }); soigner(i, r.t); },
  reposcourt(i) { const p = D(i), k = calc(p), r = { ...p.res }; for (const x of k.res) if (x.r === "c") r[x.k] = 0; M(i, { res: r, emp: { ...p.emp, p: 0 } }); ACT.fermer(); dire("Repos court terminé."); },
  reposlong(i, muet) { const p = D(i), k = calc(p), ep = Math.max(0, p.ep - 1), mx = calc({ ...p, ep }).pvm; M(i, { pv: mx, pvt: 0, res: {}, emp: {}, ep, dvu: Math.max(0, p.dvu - Math.max(1, Math.floor(k.niv / 2))), conc: "", cdd: 0, mort: { s: 0, e: 0 }, et: p.et.filter(e => e !== "Inconscient" && e !== "À terre"), tr: { a: 0, b: 0, r: 0, m: 0 } }); if (!muet) dire("Repos long : PV, sorts et capacités récupérés."); },
  tousrepos() { for (const p of groupe()) ACT.reposlong(p.id, 1); const t = D(TB()); if (t) ACT.heure(8); dire("Le groupe a dormi."); },
  /* dés */
  dplus(n) { UI.dq[n] = (UI.dq[n] || 0) + 1; rendre(); }, dmod(n) { UI.dm += +n; rendre(); }, dvide() { UI.dq = {}; UI.dm = 0; rendre(); },
  dgo() { const f = Object.entries(UI.dq).map(([a, b]) => b + "d" + a).join("+") + (UI.dm ? (UI.dm > 0 ? "+" : "-") + Math.abs(UI.dm) : ""); jetDes(f, f, false, { bs: appl }); UI.dq = {}; UI.dm = 0; rendre(); },
  dav(v) { UI.av = +v; d20("d20", UI.dm); UI.dm = 0; rendre(); }, des(l, f, c) { jetDes(l, f, !!c, { bs: appl }); },
  cache(_, el) { Store.s.opt.cache = !(Store.s.opt.cache !== false); Store.sauver(); rendre(); },
  /* combat */
  ajgroupe() { const f = fight(), g = groupe().filter(p => !f.l.some(x => x.pj === p.id)); setFight({ cid: f.cid || uid("c"), l: [...f.l, ...g.map(p => ({ id: uid("c"), n: p.nom, k: "pj", pj: p.id, dx: calc(p).m.dex }))] }); UI.sh = null; rendre(); },
  ajpj(i) { const f = fight(), p = D(i); setFight({ cid: f.cid || uid("c"), l: [...f.l, { id: uid("c"), n: p.nom, k: "pj", pj: i, dx: calc(p).m.dex }] }); },
  ajx() { const d = UI.d, f = fight(), pv = cl01(d.xpv ?? 11, 1, 9999), b = cl01(d.xi ?? 1, -10, 30); setFight({ cid: f.cid || uid("c"), l: [...f.l, { id: uid("c"), n: d.xn || "Combattant", k: "m", ini: de(20) + b, dx: b, pv, max: pv, ca: cl01(d.xca ?? 13, 1, 40), st: [] }] }); ACT.fermer(); },
  aucbt(n) { ajouterMonstre(monstre(n), 1); dire(n + " rejoint le combat."); },
  debut() { const f = fight(), cid = f.cid || uid("c"); setFight({ cid, on: true, rd: 1, prep: true, cur: tri({ ...f, cid })[0]?.id || "" }); attendreIni(); },
  inimanq() { const f = fight(); for (const x of f.l) if (x.pj && iniDe(x, f) == null) { const p = D(x.pj); if (p) M(x.pj, { ini: de(20) + calc(p).m.dex, iniC: f.cid }); } attendreIni(); },
  inival(id) { fixIni(id, cl01(UI.d.n, -20, 99)); ACT.fermer(); }, inijet(id) { const x = fight().l.find(y => y.id === id); fixIni(id, de(20) + (x.dx || 0)); ACT.fermer(); },
  suiv() { suivant(1); vibre(); }, prec() { suivant(-1); }, vider() { setFight({ l: [], on: false, cid: "", cur: "", rd: 1 }); },
  finir(px) { if (+px) for (const p of groupe()) M(p.id, { px: p.px + +px }); setFight({ l: [], on: false, cid: "", cur: "", rd: 1 }); UI.sh = null; UI.pile = []; rendre(); dire("Combat terminé."); },
  cpv(id, s) { const x = fight().l.find(y => y.id === id); if (s !== "0" && !N()) return dire("Entre un nombre."); const n = s === "0" ? -x.pv : +s === 1 ? N() : +s === -1 ? -N() : -Math.floor(N() / 2); setCb(id, { pv: cl01(x.pv + n, 0, x.max) }); ACT.fermer(); },
  cbtetat(id, e) { const x = fight().l.find(y => y.id === id), s = x.st || []; setCb(id, { st: s.includes(e) ? s.filter(z => z !== e) : [...s, e] }); },
  cbtcache(id) { const x = fight().l.find(y => y.id === id); setCb(id, { h: !x.h }); }, aqui(id) { setFight({ cur: id, on: true }); ACT.fermer(); },
  cbtsup(id) { const f = fight(); if (f.cur === id && f.l.length > 1) suivant(1); setFight({ l: fight().l.filter(x => x.id !== id) }); ACT.fermer(); },
  matt(n, j) { const a = monstre(n).at[j]; d20(n + ", " + a.n, parseInt(a.b, 10), { att: 1, qui: "MJ", bs: r => r.k === "rate" || !a.d ? [] : [["Dégâts " + a.d, `mdeg|${n}|${j}${r.k === "crit" ? "|1" : ""}`]] }); },
  mdeg(n, j, c) { const a = monstre(n).at[j]; jetDes(n + ", " + a.n, a.d, !!c, { qui: "MJ", bs: appl }); },
  renc(d, n) { const q = (UI.renc[n] || 0) + +d; if (q > 0) UI.renc[n] = q; else delete UI.renc[n]; if (UI.sh) dire(n + " : " + Math.max(0, q) + " dans la rencontre."); rendre(); }, rencvide() { UI.renc = {}; rendre(); },
  rencgo() { for (const [n, q] of Object.entries(UI.renc)) { const m = monstre(n); if (m) ajouterMonstre(m, q); } UI.renc = {}; ACT.tab("tour"); },
  mcree() { const d = UI.d; if (!d.mn) return dire("Donne un nom."); Store.creer("monstre", { n: d.mn.replace(/\|/g, "/"), fp: d.mfp || "1", ic: d.mic || "Gobelin", ca: cl01(d.mca ?? 13, 1, 40), pv: cl01(d.mpv ?? 20, 1, 9999), tr: d.mtr || "", at: d.mat || "" }); ACT.fermer(); },
  /* campagne */
  nouvinfo(t) { const i = Store.creer(t, { titre: "", txt: "", secret: "", pub: false, st: DEF[t].st, cree: Date.now() }); ACT.ouvrir("info", i); },
  heure(n) { const t = D(TB()); if (!t) return; const h = t.h + +n; M(TB(), { h: h % 24, jour: t.jour + Math.floor(h / 24) }); }, meteo() { M(TB(), { met: pioche(GEN.meteo) }); },
  gen(k) { const r = pioche(Object.keys(NOMS_R)), t = k === "pnj" ? `${nomRaceAleatoire(r)}, ${r.toLowerCase()}, ${pioche(GEN.metiers)}, ${pioche(GEN.traits)}, ${pioche(GEN.secrets)}.` : k === "taverne" ? pioche(GEN.tav1) + " " + pioche(GEN.tav2) : pioche(GEN[k]) + (k === "lieux" ? "" : "."); UI.gen = { k, t }; rendre(); },
  gengarde() { const g = UI.gen, pnj = g.k === "pnj", s = g.t.replace(/\.$/, "").split(", "); const i = Store.creer(pnj ? "pnj" : "lieu", { titre: pnj ? s[0] : T(s[0]), txt: pnj ? s.slice(1, 4).map(T).join(", ") : "", secret: pnj ? s.slice(4).map(T).join(", ") : "", pub: false, st: pnj ? "Neutre" : "", cree: Date.now() }); UI.gen = null; ACT.ouvrir("info", i); },
  noms() { const r = UI.d.gr || Object.keys(NOMS_R)[0], l = new Set(); while (l.size < 6) l.add(nomRaceAleatoire(r)); UI.noms = [...l]; rendre(); },
  tresor() { UI.tre = { l: tresor(+(UI.d.tfp || 0), UI.d.tty || "i") }; rendre(); },
  donmag(i, n) { const p = D(i), o = OMAG[n], z = p.inv.find(y => y.n === n); M(i, z ? { inv: p.inv.map(y => y === z ? { ...y, q: (+y.q || 0) + 1 } : y) } : invit(p, { n, mg: 1, ...(o.dg ? { dg: o.dg } : {}) })); dire(n + " : dans le sac de " + p.nom + "."); },
  lier(i, o) { const p = D(i), x = p.inv.find(y => String(y.id) === o); if (!x.li && p.inv.filter(y => y.li).length >= 3) { dire("Déjà trois objets liés."); return rendre(); } M(i, { inv: p.inv.map(y => y === x ? { ...y, li: x.li ? 0 : 1 } : y) }); },
  px(ch) { const n = N(), g = groupe(); if (!n || !g.length) return dire("Entre un nombre."); const v = +ch ? n : Math.floor(n / g.length); for (const p of g) M(p.id, { px: p.px + v }); UI.d = {}; rendre(); dire(v + " PX pour chacun."); },
  jetgroupe() { const t = UI.d.jg || "Perception", dd = cl01(UI.d.jdd ?? 15, 0, 60); UI.d.jr = groupe().map(p => { const k = calc(p), b = t.startsWith("s:") ? k.sv[t.slice(2)] : k.comp(t), d = de(20); return { n: p.nom, d, b, t: d + b, ok: d + b >= dd }; }); rendre(); },
  /* tables et sauvegarde */
  sync(v) { const t = Store.s.tables[Store.s.camp]; t.sync = v === "1"; if (D(TB())) M(TB(), { sync: t.sync }); Store.sauver(); Synchro.maj(); rendre(); },
  camp(c) { Store.s.camp = c; Store.sauver(); Synchro.maj(); UI.sh = null; UI.pile = []; UI.hist = []; if (estMJ()) publier(); rendre(); }, nouvtable() { nouvelleTable("Table " + (Object.keys(Store.s.tables).length + 1)); ACT.camp(Store.s.camp); dire("Nouvelle table créée."); },
  copier(t) { copier(t); }, copiertxt() { copier(UI.d.txt); },
  export() { const t = Store.exporter(true), d = new Date(); enregistrer(`jdr-sauvegarde-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}.json`, t); },
  importer(txt) { try { const n = Store.importer(typeof txt === "string" && txt ? txt : UI.d.imp || ""); UI.sh = null; UI.pile = []; if (!Store.s.role) Store.s.role = "joueur"; UI.tab = TABS[Store.s.role][0][0]; Synchro.maj(); rendre(); dire(n + " fiches restaurées."); } catch { dire("Ce texte n'est pas une sauvegarde de l'appli."); } },
  /* images et AideDD */
  imgpub(o) { M("img-" + o, { pub: !D("img-" + o)?.pub }); }, imgsup(o) { M("img-" + o, { d: "", pub: true }); ACT.fermer(); dire("Image retirée."); }, tourner() { if (CR) tournerCR(); }, garderphoto() { garderPhoto(); },
  adlire() { analyserAidedd(UI.d.xt || ""); },
  adcreer() { const f = UI.d.ad.f, mj = estMJ(); UI.sh = null; UI.pile = []; const i = creerPj(f); if (!mj) { Store.s.moi[Store.s.camp] = i; UI.tab = "fiche"; } rendre(); scrollTo(0, 0); dire(f.nom + " importé."); },
  admaj(i) { const { inv, or, ...f } = UI.d.ad.f, p = D(i), av = [p.pv, calc(p).pvm]; M(i, f); ajuster(i, av); UI.sh = null; UI.pile = []; rendre(); dire(f.nom + " mis à jour."); },
  langue(l) { choisirLangue(l); }, exemple() { exemple(); }, "": () => {}
};
const tAuto = p => p.et.includes("Empoisonné") || p.et.includes("Effrayé") || p.ep >= 1 ? -1 : 0;
const appl = r => !estMJ() ? [] : [["Appliquer à…", `ouvrir|cible|${r.t}|d`]];
const pioche = a => a[de(a.length) - 1];
const nomRaceAleatoire = r => { const [a, b, c] = NOMS_R[r]; return pioche(a) + pioche(b) + (c ? " " + pioche(c) : ""); };
/* Trésors : tirages maison, dans l'ordre de grandeur des règles 2014 */
function tresor(n, t) {
  const l = [], po = (f, x = 1) => lancerDes(f).t * x, a = (q, u) => { if (q) l.push({ t: q + " " + u }); };
  if (t === "i") { if (n === 0) { a(po("3d6"), "pa"); a(po("1d6"), "po"); } else if (n === 1) { a(po("4d6", 2), "po"); a(po("2d6", 5), "pa"); } else if (n === 2) { a(po("4d6", 50), "po"); a(po("1d6", 5), "pp"); } else { a(po("6d6", 250), "po"); a(po("3d6", 20), "pp"); } return l; }
  a(po("6d6", [10, 150, 800, 6000][n]), "po"); a(po("3d6", [0, 5, 60, 600][n]), "pp");
  const g = [[20, 40], [75, 150], [400, 800], [1500, 4000]][n], o = [30, 200, 600, 2000][n]; l.push({ t: po("2d4") + " gemmes de " + pioche(g) + " po" }); l.push({ t: po("1d4") + " objets d'art de " + o + " po" });
  const R = [["Commun", "Peu commun", "Peu commun"], ["Peu commun", "Peu commun", "Rare"], ["Rare", "Rare", "Très rare"], ["Très rare", "Légendaire", "Rare"]][n]; for (let i = 0, q = [de(3) - 1, de(3), de(4), de(4) + 1][n]; i < q; i++) { const r = pioche(R), c = OMAG_L.filter(x => x.r === r); l.push({ m: pioche(c).n }); } return l;
}
const vibre = () => { try { navigator.vibrate?.(18); } catch {} };
function fixIni(id, v) { const f = fight(), x = f.l.find(y => y.id === id); if (x.pj) M(x.pj, { ini: v, iniC: f.cid }); else setCb(id, { ini: v }); }
async function copier(t) { try { await navigator.clipboard.writeText(t); dire("Copié."); } catch { const a = document.createElement("textarea"); a.value = t; ($("#dlg").open ? $("#dlg") : document.body).append(a); a.select(); const ok = document.execCommand("copy"); a.remove(); dire(ok ? "Copié." : "Copie bloquée : sélectionne le texte à la main."); } }
async function enregistrer(nom, txt) {
  try {
    if (globalThis.AndroidJDR?.enregistrer) return globalThis.AndroidJDR.enregistrer(nom, txt);
    if (WEBC()) { const d = await claude.use("downloads"); if (!d) throw 0; await d.save({ filename: nom, data: txt }); return dire("Sauvegarde enregistrée."); }
    const f = new File([txt], nom, { type: "application/json" });
    if (/iPhone|iPad|iPod/.test(navigator.userAgent) && navigator.canShare?.({ files: [f] })) return await navigator.share({ files: [f] });
    const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = nom; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); dire("Sauvegarde enregistrée.");
  } catch (e) { if (e?.name === "AbortError") return; ACT.ouvrir("texte"); UI.d.txt = txt; rendre(); }
}

/* ---------- Résultats et messages ---------- */
let trs, tms, haut = false;
function montrer(r, bs) {
  const e = $("#res"), c = r.k === "crit" ? "#1d6b42" : r.k === "rate" ? "#b3261e" : r.k === "soin" ? "#1c57c9" : "#8c1a35"; ($("#dlg").open ? $("#dlg") : document.body).append(e);
  e.innerHTML = `<span class="gd" style="background:${c}">${esc(r.t)}</span><div class="tx"><b>${esc(r.l)}</b><small>${esc(r.d)}</small></div><button class="ib" data-do="cacher" aria-label="Fermer">${ic("x")}</button><div class="bs">${bs.map(([l, d]) => btn(esc(l), d)).join("")}</div>`;
  traduire(e); e.classList.remove("v"); void e.offsetWidth; e.classList.add("v"); vibre(); clearTimeout(trs); trs = setTimeout(cacher, bs.length ? 20000 : 7000);
}
const cacher = () => $("#res").classList.remove("v"); ACT.cacher = cacher;
function dire(t) { $(".msg")?.remove(); const m = document.createElement("div"); m.className = "msg"; m.setAttribute("role", "status"); m.textContent = T(t); ($("#dlg").open ? $("#dlg") : document.body).append(m); clearTimeout(tms); tms = setTimeout(() => m.remove(), 3500); }

/* ---------- Rendu ---------- */
const champActif = () => { const a = document.activeElement; return a && a.matches?.("input:not([type=checkbox]):not([type=file]),textarea") ? a : null; };
let attente = false;
function rendre() {
  attente = false; const S = Store.s, app = $("#app"), nav = $("nav"), dlg = $("#dlg"), ac = document.activeElement, fid = ac?.id, sel = champActif() && ac.type !== "search" ? [ac.selectionStart, ac.selectionEnd] : null;
  const acc = !S.role || !S.camp; document.body.className = (S.role === "mj" ? "mj" : "") + (acc ? " acc" : "");
  $("#de").hidden = nav.hidden = $(".top").hidden = acc; app.style.paddingBottom = acc ? "0" : "";
  try {
    if (acc) app.innerHTML = vAccueil();
    else {
      const tabs = TABS[S.role]; if (!tabs.some(t => t[0] === UI.tab)) UI.tab = tabs[0][0]; const [e, x] = Synchro.etat(), t = S.tables[S.camp], p = moi();
      const nm = D(TB())?.nom || t.nom; if (nm !== t.nom) { t.nom = nm; Store.sauver(); }
      $(".top").innerHTML = `<div><button class="ib" data-do="ouvrir|menu" aria-label="Menu">${ic("menu")}</button><button class="nt ib" style="width:auto" data-do="ouvrir|table"><b>${esc(t.nom)}</b><small><span class="pt ${e}"></span>${{ local: "Local", ok: "En ligne", att: "Connexion…", err: "Erreur" }[e]}</small></button><button class="ib" data-do="ouvrir|aide" aria-label="Aide de jeu">${ic("aide")}</button></div>`;
      const sansPj = !estMJ() && !p && UI.tab !== "groupe";
      app.innerHTML = sansPj ? `<div class="g"><div class="sec">${vide(`<span class="an" style="font-size:44px;line-height:1.05;color:var(--ink)">Qui joues-tu ?</span><br>Crée ton personnage, importe-le d'AideDD, ou reprends-en un déjà présent à la table.`, btn(ic("plus") + "Créer un personnage", "nouveau", "p") + btn("Importer d'AideDD (XML)", "ouvrir|aidedd") + (groupe().length || Object.values(S.docs).some(d => d.t === "pj" && d.m) ? btn("Choisir un personnage", "ouvrir|choix") : ""))}</div></div>` : (estMJ() ? { tour: vCombat, groupe: vGroupe, bete: vBete, camp: vCamp, outils: vOutils } : { fiche: () => vFiche(p), tour: () => vTour(p), sorts: () => vSorts(p), sac: () => vSac(p), groupe: vGroupe })[UI.tab]();
      nav.innerHTML = `<div>${tabs.map(([k, n]) => `<button data-do="tab|${k}" ${UI.tab === k ? 'aria-current="page"' : ""}>${ic(k)}${n}</button>`).join("")}</div>`; $("#de").innerHTML = ic("de");
    }
    if (UI.sh) {
      const [t, h] = SH[UI.sh[0]](...UI.sh.slice(1)); if (!t && !h) { UI.sh = null; UI.pile = []; } else {
        const cx = dlg.querySelector(".cx"), y = haut ? 0 : cx.scrollTop, ouverts = haut ? [] : [...cx.querySelectorAll("details")].map(d => d.open); dlg.querySelector("h2").textContent = t; cx.innerHTML = h; cx.querySelectorAll("details").forEach((d, i) => { if (ouverts[i]) d.open = true; }); if (!dlg.open) dlg.showModal(); cx.scrollTop = y; if (UI.sh[0] === "cadre") monterCadre();
      }
    }
    traduire(app); traduire(nav); traduire($(".top")); if (UI.sh) traduire(dlg);
    if (!UI.sh && dlg.open) { document.body.append($("#res")); dlg.close(); }
  } catch (e) { console.error(e); if (UI.sh) { UI.sh = null; UI.pile = []; if (dlg.open) dlg.close(); dire("Cet écran n'a pas pu s'afficher."); } }
  haut = false;
  if (fid && document.activeElement?.id !== fid) { const n = document.getElementById(fid); if (n && n.matches("input,select,textarea")) { n.focus({ preventScroll: true }); if (sel) try { n.setSelectionRange(...sel); } catch {} } }
}
let raf = 0; const planifier = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; rendre(); }); setTimeout(() => { if (raf) { cancelAnimationFrame(raf); raf = 0; rendre(); } }, 120); };
Store.cb = (id, distant) => {
  const d = Store.s.docs[id]; if (!d) return;
  if (d.c === Store.s.camp) {
    if (d.t === "pj" && estMJ()) { const f = D(FI()); if (f?.on) { const x = f.l.find(y => y.id === f.cur); if (distant && x?.pj === id && D(id)?.fin === f.cid + ":" + f.rd) { suivant(1); dire((D(id).nom || "Le joueur") + " a fini son tour."); } else { publier(); attendreIni(); } } }
    if (d.t === "combat" && !estMJ()) { const co = D(id), p = moi(), x = co?.on && co.l.find(y => y.id === co.cur), v = co ? co.cid + ":" + co.rd + ":" + co.cur : ""; if (x && p && x.pj === p.id && UI.vu !== v) { UI.vu = v; M(p.id, { tr: { a: 0, b: 0, r: 0, m: 0 } }); dire("À toi de jouer !"); vibre(); } }
  }
  if (distant && champActif()) attente = true; else planifier();
};

/* ---------- Évènements ---------- */
document.addEventListener("click", e => { const b = e.target.closest("[data-do]"); if (!b || b.disabled) return; const [n, ...a] = b.dataset.do.split("|"); if (Object.prototype.hasOwnProperty.call(ACT, n)) ACT[n](...a); });
function chemin(f, v) { const [i, k, ...r] = f.split("/"), p = D(i); if (!p) return; const av = p.t === "pj" ? [p.pv, calc(p).pvm] : null; if (!r.length) M(i, { [k]: v }); else { const o = structuredClone(p[k]); let q = o; for (const x of r.slice(0, -1)) q = q[x]; q[r[r.length - 1]] = v; M(i, { [k]: o }); } if (av) { if (k === "cl" && JSON.stringify(p.base) === JSON.stringify(tableau(p.cl))) M(i, { base: tableau(v) }); ajuster(i, av); } }
document.addEventListener("change", e => {
  const t = e.target, d = t.dataset;
  if (d.f) { let v = t.value; const p = D(d.f.split("/")[0]), k = d.f.split("/"); if (t.hasAttribute("data-n") || (k.length === 2 && typeof p?.[k[1]] === "number")) v = parseFloat(String(v).replace(",", ".")) || 0; if (k[1] === "h") v = cl01(v, 0, 23); chemin(d.f, v); }
  else if (d.c) chemin(d.c, t.checked); else if (d.uc) UI.d[d.uc] = t.checked; else if (d.v) { UI[d.v] = t.value; UI.voir = 60; rendre(); } else if (d.cn) setCb(d.cn, { note: t.value });
  else if (t.id === "fimg" && t.files[0]) chargerPhoto(t.files[0], d.own, d.ty === "pj" ? true : null);
  else if (t.id === "fxml" && t.files[0]) fichierAidedd(t.files[0]);
  else if (t.id === "fic" && t.files[0]) t.files[0].text().then(x => ACT.importer(x));
});
document.addEventListener("input", e => {
  const t = e.target, d = t.dataset; if (d.u) UI.d[d.u] = t.value;
  if (d.q) { UI[d.q] = t.value; UI.voir = 60; if (d.q === "bq") { $("#lb").innerHTML = lBete(); traduire($("#lb")); } else if (d.q === "q") { const i = UI.sh[1] || "", p = i && D(i); $("#ls").innerHTML = lSorts(i, p ? Math.max(0, ...emplacements(p).map(x => x.niv)) : 9); traduire($("#ls")); } else if (d.q === "qm") { $("#lm").innerHTML = lMagie(); traduire($("#lm")); } else rendre(); }
});
document.addEventListener("focusout", () => setTimeout(() => { if (attente && !champActif()) planifier(); }, 80));
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.id === "u_code") ACT.rejoindre(); if (e.key === "Enter" && e.target.matches("input[data-f]")) e.target.blur(); });
globalThis.retour = () => { if ($("#res").classList.contains("v")) { cacher(); return true; } if (UI.sh) { ACT.fermer(); return true; } const t = Store.s.role && TABS[Store.s.role][0][0]; if (t && UI.tab !== t) { ACT.tab(t); return true; } return false; };

/* ---------- Exemple ---------- */
const X = (f, e) => LANG === "en" ? e : f;
function exemple() {
  nouvelleTable(X("Exemple : la mine aux échos", "Example: the echoing mine"));
  const S = a => a.map(n => ({ n, p: true }));
  const ly = creerPj({ nom: "Lyra", race: "Haut-elfe", cl: "Magicien", sous: true, niv: 5, joueur: "Alix", base: tableau("Magicien"), aut: { ...zero(), int: 2 }, comp: { Arcanes: 1, Histoire: 1, Investigation: 1, Perception: 1 }, arm: "Armure de mage / draconique", sorts: S(["Trait de feu", "Rayon de givre", "Main de mage", "Lumière", "Bouclier", "Projectile magique", "Détection de la magie", "Sommeil", "Foulée brumeuse", "Rayon ardent", "Toile d'araignée", "Boule de feu", "Contresort"]).concat([{ n: "Identification", p: false }]), arms: [{ n: "Dague", b: "Dague" }], inv: [{ id: "o1", n: "Potion de guérison", q: 2, dg: "2d4+2", w: 0.2 }, { id: "o2", n: "Rations (1 jour)", q: 5, w: 1 }, { id: "o3", n: "Grimoire", q: 1, w: 1.5, tx: "Contient tous mes sorts." }], or: { pp: 0, po: 64, pe: 0, pa: 12, pc: 0 }, px: 6800, emp: { 1: 1, 2: 1 } });
  const th = creerPj({ nom: "Torvald", race: "Nain des collines", cl: "Clerc", sous: true, niv: 5, joueur: "Noé", base: tableau("Clerc"), aut: { ...zero(), sag: 2 }, comp: { "Médecine": 1, Religion: 1, Intuition: 1 }, arm: "Cotte de mailles", bcl: true, sorts: S(["Flamme sacrée", "Assistance", "Stabilisation", "Thaumaturgie", "Soins", "Mot de guérison", "Bénédiction", "Éclair traçant", "Arme spirituelle", "Aide", "Esprits gardiens", "Retour à la vie"]), arms: [{ n: "Marteau de guerre", b: "Marteau de guerre" }], inv: [{ id: "o1", n: "Trousse de soins", q: 1, w: 1.5 }, { id: "o2", n: "Eau bénite", q: 1, w: 0.5 }], px: 6800, conc: "Bénédiction" });
  const br = creerPj({ nom: "Brakka", race: "Demi-orque", cl: "Barbare", sous: true, niv: 5, joueur: "Sacha", base: tableau("Barbare"), aut: { ...zero(), for: 2 }, comp: { "Athlétisme": 1, Intimidation: 1, Survie: 1, Perception: 1 }, arm: "Défense sans armure (CON)", arms: [{ n: "Hache à deux mains", b: "Hache à deux mains" }, { n: "Javeline", b: "Javeline" }], inv: [{ id: "o1", n: "Potion de guérison", q: 1, dg: "2d4+2", w: 0.2 }], px: 6800, res: { rage: 1 } });
  degats(ly, 9); degats(br, 21);
  const c = (t, f) => Store.creer(t, { secret: "", pub: true, cree: Date.now(), ...f });
  c("quete", { titre: X("Retrouver les mineurs disparus", "Find the missing miners"), st: "En cours", txt: X("Six mineurs ne sont pas remontés. Le contremaître offre 200 po.", "Six miners never came back up. The foreman offers 200 gp."), secret: X("Deux d'entre eux travaillent pour les gobelins.", "Two of them work for the goblins.") });
  c("pnj", { titre: X("Hesta, contremaître", "Hesta, foreman"), st: "Amical", txt: X("Boite légèrement, parle fort, paie comptant.", "Slight limp, loud voice, pays cash."), secret: X("Doit de l'argent à la guilde des voleurs.", "Owes money to the thieves' guild.") });
  c("lieu", { titre: X("La mine aux échos", "The echoing mine"), st: "", pub: false, txt: X("Trois niveaux, un ours-hibou au fond.", "Three levels, an owlbear at the bottom."), secret: "" });
  ajouterMonstre(MONS["Hobgobelin"], 1); ajouterMonstre(MONS["Gobelin"], 3);
  const f = fight(); setFight({ l: [...f.l, ...[ly, th, br].map(i => ({ id: uid("c"), n: D(i).nom, k: "pj", pj: i, dx: calc(D(i)).m.dex }))] });
  for (const i of [ly, th, br]) M(i, { ini: de(20) + calc(D(i)).m.dex, iniC: fight().cid });
  Store.s.moi[Store.s.camp] = ly; Store.s.role = "mj"; publier(); ACT.debut(); Store.s.role = "joueur"; UI.tab = "fiche"; Synchro.maj(); rendre(); scrollTo(0, 0); dire("Table d'exemple prête. Change de rôle dans le menu.");
}

/* ---------- Démarrage ---------- */
$("#dlg").addEventListener("cancel", e => { if (e.target !== $("#dlg")) return; /* le sélecteur de fichiers émet aussi « cancel » */ e.preventDefault(); ACT.fermer(); });
$("#dlg").addEventListener("click", e => { if (e.target === $("#dlg")) { UI.pile = []; ACT.fermer(); } });
Synchro.sur = () => { if (champActif()) attente = true; else planifier(); };
function demarrer(etat) { if (etat && typeof etat === "object" && etat.UI) Object.assign(UI, etat.UI); Store.charger(); choisirLangue(Store.s.opt.lang || (/^fr/i.test(navigator.language || "fr") ? "fr" : "en"), false); if (!UI.tab && Store.s.role) UI.tab = TABS[Store.s.role]?.[0][0] || ""; rendre(); Synchro.demarrer(); }
{ const h = globalThis.claude?.hot; h?.snapshot?.(() => ({ UI: JSON.parse(JSON.stringify({ ...UI, sh: UI.sh?.[0] === "cadre" ? null : UI.sh })) })); if (h?.ready) h.ready(demarrer); else demarrer(h?.data); }
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol) && !WEBC() && !globalThis.JDR_CLAUDE && !globalThis.AndroidJDR && globalThis.top === globalThis) navigator.serviceWorker.register("sw.js").catch(() => {});
