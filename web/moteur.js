"use strict";
/* Calculs de règles, dés et actions. Les écrans sont dans ecrans.js. */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const sg = n => (n >= 0 ? "+" : "\u2212") + Math.abs(n);
const mod = s => Math.floor((s - 10) / 2);
const cl01 = (n, a, b) => Math.min(b, Math.max(a, Math.round(+n || 0)));
const slug = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const plat = s => slug(String(s)).replace(/-/g, " ");
const m_ = n => LANG === "en" ? pied(n) + " ft" : String(n).replace(".", ",") + " m";

const SORTS = {}, SORTS_L = SORTS_TXT.trim().split("\n").map(l => {
  const [n, niv, ec, cl, t, po, co, du, mk, us, jet, dg, up, tx] = l.split("|");
  return SORTS[n] = { n, niv: +niv, ec, cl, t, po, co, du, us, jet, dg, up, tx, c: mk.includes("c"), r: mk.includes("r"), m: mk.includes("m") };
}).sort((a, b) => a.niv - b.niv || a.n.localeCompare(b.n, "fr"));
const FPN = f => f === "1/8" ? .125 : f === "1/4" ? .25 : f === "1/2" ? .5 : +f;
const MONS = {}, MONS_L = MONSTRES_TXT.split("\n").map(l => {
  const [n, fp, ca, pv, ty, vi, st, tr, at] = l.split("|");
  return MONS[n] = { n, fp, ca: +ca, pv: +pv, ty, vi, st: st && st.split(",").map(Number), tr, at: lireAttaques(at) };
});
function lireAttaques(s) { return (s || "").split(";").filter(Boolean).map(a => { const [n, b, d, x] = a.split("~"); return { n: (n || "").trim(), b: (b || "").trim(), d: (d || "").trim(), x: (x || "").trim() }; }); }
const ECOLES = { abj: "Abjuration", div: "Divination", enc: "Enchantement", "évo": "Évocation", ill: "Illusion", inv: "Invocation", "néc": "Nécromancie", tra: "Transmutation" };
const TEMPS = { A: "1 action", B: "Action bonus", R: "Réaction" };
const USAGES = [["d", "Frapper"], ["s", "Soigner"], ["p", "Protéger"], ["c", "Contrôler"], ["m", "Bouger"], ["u", "Explorer"]];
const ACT_US = { "Attaquer": "d", "Se désengager": "mp", "Esquiver": "p", "Aider": "uc", "Foncer": "m", "Se cacher": "pu", "Se tenir prêt": "dc", "Chercher": "u", "Utiliser un objet": "su", "Agripper": "c", "Bousculer": "c", "Stabiliser": "s", "Improviser": "uc", "Attaque à deux armes": "d", "Attaque d'opportunité": "d", "Interagir avec un objet": "u", "Parler": "u" };
const LETTRE = Object.fromEntries(Object.entries(CLASSES).filter(([, c]) => c.l).map(([n, c]) => [c.l, n]));

const zero = () => ({ for: 0, dex: 0, con: 0, int: 0, sag: 0, cha: 0 });
const DEF = {
  pj: { nom: "", joueur: "", race: "Humain", raceP: "", rx: null, cl: "Guerrier", sous: false, sc: null, niv: 1, hist: "", align: "", px: 0, base: { for: 10, dex: 10, con: 10, int: 10, sag: 10, cha: 10 }, aut: zero(), sv: {}, comp: {}, arm: "Aucune", bcl: false, cab: 0, vit: 0, pva: true, pvm: 10, pv: 10, pvt: 0, dvu: 0, mort: { s: 0, e: 0 }, et: [], ep: 0, conc: "", cdd: 0, insp: false, emp: {}, empx: {}, res: {}, caps: [], sorts: [], psorts: [], inv: [], arms: [], or: { pp: 0, po: 0, pe: 0, pa: 0, pc: 0 }, notes: "", langues: "", tr: { a: 0, b: 0, r: 0, m: 0 }, ini: 0, iniC: "", fin: "", dev: "", vis: {}, main: "", pret: false, furt: false, pos: [], cs: { c: "", d: 0, s: 0, k: 0 } },
  fight: { on: false, prep: false, cid: "", rd: 1, cur: "", l: [], log: [] }, combat: { on: false, cid: "", rd: 1, cur: "", l: [] },
  jets: { l: [], f: [] }, table: { nom: "", jour: 1, h: 8, met: "", sync: false, mj: "", mjk: "", sty: "", vr: 0, ve: "" },
  ech: { de: "", a: "", txt: "", don: [], dor: {}, dem: [], dmo: {}, st: "att", cree: 0 },
  bilan: { cree: 0, jour: 1, rd: 1, iss: 0, dif: 1, mvp: "", note: "", px: 0, pj: [], mo: [], fil: [] },
  objet: { o: {}, cree: 0 },
  gens: { nom: "", typ: "citoyen", lieu: 0, race: "Humain", sx: 0, age: 1, ans: 30, tmp: [], met: 0, app: [], man: 0, stock: [], prix: 1, bourse: 0, note: "", pub: false, sv: false, cree: 0, secret: {}, fic: {} },
  quete: { titre: "", txt: "", secret: "", pub: false, st: "En cours", cree: 0 }, pnj: { titre: "", txt: "", secret: "", pub: false, st: "Neutre", cree: 0 },
  lieu: { titre: "", txt: "", secret: "", pub: false, st: "", cree: 0 }, note: { titre: "", txt: "", secret: "", pub: false, st: "", cree: 0 },
  img: { d: "", pub: false },
  monstre: { ic: "", n: "", fp: "1", ca: 12, pv: 20, ty: "", vi: "9 m", tr: "", at: "" }
};
/* Lecture d'un document avec valeurs par défaut et types vérifiés (les données reçues ne sont pas fiables) */
/* Anciens noms de sorts (fiches V1, fichiers AideDD) → nom libre : « X de Untel », « Untel's X » */
const nomLibre = n => {
  const q = plat(n), l = [...MODIF].filter(x => SORTS[x]), m = q.match(/^\w+ s (.+)$/);
  if (m) return l.find(x => { const e = plat(EN[x] || ""); return e === m[1] || e.endsWith(" " + m[1]) || m[1].endsWith(" " + e); });
  return l.find(x => q.startsWith(plat(x) + " d")) || (/^main d[eu]? \w+$/.test(q) && q !== "main du mage" ? "Main arcanique" : /^epee de \w+$/.test(q) ? "Épée arcanique" : /^aura magique d/.test(q) ? "Aura magique de l'arcaniste" : undefined);
};
function D(id) {
  const d = Store.s.docs[id]; if (!d || d.f.del?.[0]) return null; if (Store.cache[id]) return Store.cache[id];
  const o = { id, t: d.t, m: !!d.m }, df = DEF[d.t];
  for (const k in df) {
    const w = df[k]; let v = d.f[k]?.[0];
    if (v == null || typeof v !== typeof w || Array.isArray(v) !== Array.isArray(w) || (typeof v === "number" && !isFinite(v))) v = structuredClone(w);
    else if (Array.isArray(w)) v = v.filter(x => x != null); else if (typeof w === "object") v = { ...w, ...v };
    o[k] = v;
  }
  if (d.t === "pj") { for (const k of ["caps", "sorts", "psorts", "inv", "arms"]) o[k] = o[k].filter(x => typeof x === "object" && typeof x.n === "string");
    /* hi : première façon de cacher un objet ou un sort, reprise ici en liste vide */
    for (const k of ["inv", "sorts"]) if (o[k].some(x => "hi" in x)) o[k] = o[k].map(({ hi, ...x }) => hi && !Array.isArray(x.vu) ? { ...x, vu: [] } : x); o.et = o.et.filter(x => typeof x === "string");
    const libre = n => SORTS[n] || o.psorts.some(x => x.n === n) ? n : nomLibre(n) || n; o.sorts = o.sorts.map(x => { const n = libre(x.n); return n === x.n ? x : { ...x, n }; }); if (o.conc) o.conc = libre(o.conc);
    if (!RACES[o.race]) { const r = AD_RACE[plat(o.race)]; if (!r) o.raceP = o.race; o.race = r || "Autre"; } }
  if (d.t === "ech") for (const k of ["don", "dem"]) o[k] = o[k].filter(x => typeof x === "object" && typeof x.n === "string");
  if (d.t === "bilan") for (const k of ["pj", "mo"]) o[k] = o[k].filter(x => typeof x === "object" && typeof x.n === "string");
  if (d.t === "gens") o.stock = o.stock.filter(x => typeof x === "object" && typeof x.n === "string");
  if (d.t === "fight" || d.t === "combat") o.l = o.l.filter(x => typeof x === "object" && typeof x.id === "string");
  return Store.cache[id] = o;
}
const M = (id, f) => Store.mettre(id, f);
const tous = t => Store.de(t).map(d => D(d.id)).filter(Boolean);
const groupe = () => tous("pj").sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
const estMJ = () => Store.s.role === "mj";
const moiId = () => Store.s.moi[Store.s.camp] || "";
/* Rubrique cachée à celui qui regarde ? Le MJ et le propriétaire voient tout */
const cache = (p, k) => !estMJ() && p.id !== moiId() && ((Array.isArray(p.vis[k]) ? !p.vis[k].includes(moiId()) : !!p.vis[k]) || (k === "pv" && !!D(CO())?.on && D(CO()).l.some(x => x.pj === p.id)));
/* Objet ou sort montré à celui qui regarde ? vu absent : à tous ; liste : seulement à ces personnages */
const voitObj = (p, x) => estMJ() || p.id === moiId() || !Array.isArray(x.vu) || x.vu.includes(moiId());
const moi = () => D(Store.s.moi[Store.s.camp]);
const TB = () => "table-" + Store.s.camp;

/* Effets des objets portés : { ca, sv, att, deg, dd, vit, pvm, ini, "car:for", "fix:for", "comp:Discrétion" } */
const actif = x => !!x.ac && +x.q > 0 && (!x.al || !!x.li);
function effets(p) {
  const e = {}; for (const x of [...p.inv.filter(actif), ...p.arms]) if (Array.isArray(x.ef)) for (const f of x.ef) { const k = String(f?.k || ""), v = Math.max(-30, Math.min(k === "pvm" ? 200 : 30, +f?.v || 0)); if (!k || k === "txt") continue; e[k] = k.startsWith("fix:") ? Math.max(e[k] || 0, v) : (e[k] || 0) + v; }
  return e;
}
/* Attaques : armes de la fiche, puis armes sur mesure équipées */
const armePr = p => { const l = armes(p); return l.find(a => a.n === p.main) || l[0]; };
const armes = p => [...p.arms, ...p.inv.filter(x => x.am && typeof x.am === "object" && actif(x)).map(x => ({ ...x.am, n: x.n, b: "", inv: String(x.id) }))];
/* Race ajoutée depuis un lien : bonus, vitesse et traits rangés dans la fiche */
const raceDe = p => { const x = p.race === "Autre" && p.rx; if (!x || typeof x !== "object") return RACES[p.race] || RACES.Autre; return { b: Object.fromEntries(CARS.map(([c]) => [c, Math.max(-5, Math.min(5, +x.b?.[c] || 0))])), v: cl01(x.v || 9, 0, 60), t: (Array.isArray(x.t) ? x.t : []).map(String) }; };
/* Sous-classe ajoutée par lien ou à la main ; sous = vrai pour celle du SRD, déjà dans l'appli */
const scDe = p => !p.sous && p.sc && typeof p.sc === "object" && p.sc.cl === p.cl && !p.sc.off ? p.sc : null;
const nomSous = p => p.sous ? CLASSES[p.cl]?.sous || "" : String(scDe(p)?.n || "");
const nivSous = c => ["Clerc", "Ensorceleur", "Occultiste"].includes(c) ? 1 : ["Druide", "Magicien"].includes(c) ? 2 : 3;
const classeDe = p => { const c = CLASSES[p.cl] || CLASSES.Guerrier; return scDe(p)?.mg && !c.type ? { ...c, type: "tiers", inc: "int" } : c; };
function calc(p) {
  const cl = classeDe(p), ra = raceDe(p), niv = cl01(p.niv, 1, 20), pb = 2 + Math.floor((niv - 1) / 4), car = {}, m = {}, ef = effets(p);
  for (const [k] of CARS) { car[k] = cl01((+p.base[k] || 0) + (ra.b[k] || 0) + (+p.aut[k] || 0) + (ef["car:" + k] || 0), 1, 30); if (ef["fix:" + k] > car[k]) car[k] = Math.min(30, ef["fix:" + k]); m[k] = mod(car[k]); }
  const aura = p.cl === "Paladin" && niv >= 6 ? Math.max(1, m.cha) : 0;
  const mait = k => cl.sv.includes(k) || !!p.sv[k] || (p.cl === "Moine" && niv >= 14), sv = {};
  for (const [k] of CARS) sv[k] = m[k] + (mait(k) ? pb : 0) + aura + (ef.sv || 0);
  const tat = p.cl === "Barde" && niv >= 2 ? Math.floor(pb / 2) : 0;
  const comp = n => { const c = COMPS.find(x => x[0] === n), r = +p.comp[n] || 0; return m[c[1]] + (r ? pb * Math.min(2, r) : tat) + (ef["comp:" + n] || 0); };
  const a = ARMURES[p.arm] || ARMURES.Aucune;
  const ca = a[0] + (a[1] ? Math.min(m.dex, a[1]) : 0) /* armure lourde : ni bonus ni malus de DEX */ + (a[3] ? m[a[3]] : 0) + (p.bcl ? 2 : 0) + (+p.cab || 0) + (ef.ca || 0);
  const nu = a[0] === 10 && !p.bcl;
  let vit = +p.vit || (ra.v + (p.cl === "Barbare" && niv >= 5 && !(a[1] === 0) ? 3 : 0) + (p.cl === "Moine" && nu && niv >= 2 ? [3, 4.5, 6, 7.5, 9][Math.floor((niv - 2) / 4)] : 0));
  vit = Math.max(0, vit + (ef.vit || 0)); if (p.ep >= 2) vit /= 2;
  if (p.ep >= 5 || p.et.some(e => ["Agrippé", "Entravé", "Étourdi", "Paralysé", "Pétrifié", "Inconscient"].includes(e))) vit = 0;
  const inc = cl.inc, dd = inc ? 8 + pb + m[inc] + (ef.dd || 0) : 0, att = inc ? pb + m[inc] + (ef.dd || 0) : 0;
  const dv = cl.dv, base = dv + m.con + (niv - 1) * Math.max(1, dv / 2 + 1 + m.con) + (ra.pvn ? niv : 0) + (p.cl === "Ensorceleur" && p.sous ? niv : 0);
  const pvm = Math.max(1, (p.pva ? base : +p.pvm || 1) + (ef.pvm || 0)), pvx = p.ep >= 4 ? Math.floor(pvm / 2) : pvm;
  const res = [...cl.ress.map(([k, n, r, f]) => ({ k, n, r: typeof r === "function" ? r(niv) : r, max: f(niv, m) })), ...(ra.c || []).filter(c => c[3]).map(c => ({ k: c[3], n: c[1], r: c[5], max: c[4] })), ...p.caps.filter(c => +c.max > 0).map(c => ({ k: String(c.id), n: c.n, r: c.r === "c" ? "c" : "l", max: +c.max }))].filter(r => r.max > 0);
  return { ef, ini: m.dex + (ef.ini || 0), cl, ra, niv, pb, car, m, sv, mait, comp, ca, vit, inc, dd, att, dv, pvm: pvx, res, pp: 10 + comp("Perception"), disc: !!a[2], crit: p.sous && cl.crit ? cl.crit(niv) : 20, natt: cl.att ? cl.att(niv) : 1, prep: cl.prep ? Math.max(1, cl.prep(niv, m)) : cl.l && CONNUS[cl.l] ? CONNUS[cl.l][niv - 1] : 0, min: cl.min ? cl.min(niv) : 0 };
}
function emplacements(p, k = calc(p)) {
  const o = [], c = k.cl; let t = [];
  if (c.type === "plein") t = EMPL[k.niv]; else if (c.type === "demi" && k.niv >= 2) t = EMPL[Math.ceil(k.niv / 2)]; else if (c.type === "tiers" && k.niv >= 3) t = EMPL[Math.ceil(k.niv / 3)];
  for (let i = 1; i <= 9; i++) { const max = (t[i - 1] || 0) + cl01(p.empx[i], 0, 9); if (max) o.push({ k: String(i), niv: i, max, pris: cl01(p.emp[i], 0, max) }); }
  if (c.type === "pacte") { const [n, v] = PACTE[k.niv]; o.push({ k: "p", niv: v, max: n, pris: cl01(p.emp.p, 0, n), pacte: 1 }); }
  return o;
}
function capacites(p, k = calc(p)) {
  const o = [];
  for (const l of k.cl.cap.split("\n")) { const [n, t, nom, tx, res] = l.trim().split("|"); if (+n > k.niv) continue; const s = t.startsWith("S-"); if (s && !p.sous) continue; o.push({ t: s ? t.slice(2) : t, n: nom, tx, res, s }); }
  for (const c of [].concat(scDe(p)?.cap || [])) if (c && typeof c === "object" && cl01(c.niv, 1, 20) <= k.niv) o.push({ t: "ABRGP".includes(c.t || "P") ? c.t || "P" : "P", n: String(c.n || ""), tx: String(c.tx || ""), sc: 1 });
  for (const c of k.ra.c || []) o.push({ t: c[0], n: c[1], tx: c[2], res: c[3] });
  for (const c of p.caps) o.push({ t: c.t || "P", n: c.n, tx: c.tx || "", res: +c.max > 0 ? String(c.id) : "", id: c.id });
  return o;
}
const SORT = (p, n) => SORTS[n] || p.psorts.filter(s => s.n === n).map(horsSrd).map(s => ({ n: s.n, niv: cl01(s.niv, 0, 9), ec: ECOLES[s.ec] ? s.ec : "", src: lienAide(s.src), cl: "", t: s.tps || "A", po: s.po || "", co: String(s.co || "").replace(/[^VSM]/g, ""), du: s.du || "", us: s.us || "u", jet: s.jet || "", dg: s.dg || "", up: s.up || "", tx: s.ad ? "Résumé à ajouter : ouvre la carte et colle son lien AideDD." : s.tx || "", c: !!s.c, r: !!s.r, m: !!s.m, perso: 1, ad: s.ad, hs: s.hs }))[0];
const utilisable = (p, k, e) => { const s = SORT(p, e.n); return s && (s.niv === 0 || !k.cl.prep || e.p); };
function sortDes(s, niv, p, k) {
  if (!s.dg) return ""; let b = s.dg.replace(/\bM\b/, k.inc ? k.m[k.inc] : 0).replace("+-", "-");
  if (s.niv === 0 && s.n !== "Décharge occulte") { const t = k.niv >= 17 ? 4 : k.niv >= 11 ? 3 : k.niv >= 5 ? 2 : 1; b = b.replace(/(\d+)d/g, (_, n) => n * t + "d"); }
  if (s.up && niv > s.niv) {
    const [d, div] = s.up.split("/"), n = Math.floor((niv - s.niv) / (+div || 1)), x = d.match(/^(\d+)(?:d(\d+)(?:\+(\d+))?)?$/);
    if (n && x) {
      let fait = false;
      b = b.replace(/(\d+)d(\d+)(?:\+(\d+))?/, (tout, q, f, c) => {
        if (x[2] && x[2] !== f) return tout; fait = true;
        const nb = +q + (x[2] ? x[1] * n : 0), fixe = (+c || 0) + (x[2] ? (x[3] || 0) * n : x[1] * n); return nb + "d" + f + (fixe ? "+" + fixe : "");
      });
      if (!fait) b += " + " + x[1] * n + (x[2] ? "d" + x[2] + (x[3] ? "+" + x[3] * n : "") : "");
    }
  }
  if (s.us === "s" && s.niv && p.cl === "Clerc" && p.sous) b += " + " + (2 + niv);
  return b;
}
function armeCalc(p, k, a) {
  const b = ARMES.find(x => x.n === a.b) || { d: a.d || "1d4", t: a.ty || "", p: a.p || "" }, pr = b.p || "";
  const st = CARS.some(c => c[0] === a.st) ? a.st : /distance/.test(pr) ? "dex" : /finesse/.test(pr) || (p.cl === "Moine" && !/lourde|deux mains/.test(pr)) ? (k.m.dex > k.m.for ? "dex" : "for") : "for";
  const mg = +a.m || 0, md = k.m[st] + mg + (+a.bd || 0) + (k.ef.deg || 0); let d = b.d;
  if (p.cl === "Moine" && b.n === "Mains nues") d = "1d" + [4, 6, 8, 10][k.niv >= 17 ? 3 : k.niv >= 11 ? 2 : k.niv >= 5 ? 1 : 0];
  return { n: a.n, pr, st, b: k.m[st] + (a.np ? 0 : k.pb) + mg + (+a.bt || 0) + (k.ef.att || 0), d: d + (md ? (md > 0 ? "+" : "-") + Math.abs(md) : "") + (b.t ? " " + b.t : "") + (a.dx ? " + " + a.dx : "") };
}

/* ---------- Images ---------- */
const IMG_OK = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
/* Photo telle qu'enregistrée, puis photo dans le style de la table (calculé à l'affichage, l'original reste intact) */
const brute = id => { const d = D("img-" + id); return d && IMG_OK.test(d.d) ? d.d : ""; };
const image = id => { const d = brute(id), s = d && styleTable(); return s && !["quete", "lieu", "note"].includes(Store.s.docs[id]?.t) ? Style.de(id, d, s) : d; };
/* Picto et image d'une créature : { ty: famille, pi: picto, im: identifiant d'image } */
const art = m => { const s = m.pi ? "h" + m.pi : P_MO[m.n] || P_MO[m.ic] || "sFangedSkull"; return { ty: s[0], pi: s.slice(1), im: m.id || "m-" + slug(m.n || "x"), fo: fondDragon(P_MO[m.n] ? m.n : m.ic || "") }; };
const DRAGONS = { blanc: "#56788e", bleu: "#1f4fa0", airain: "#8f6a2a", argent: "#5f6b75", or: "#94700f", bronze: "#7a5a24", cuivre: "#9a4f24", noir: "#2b2631", rouge: "#a3261d", vert: "#2b6a36" };
const fondDragon = n => { if (!n.startsWith("Dragon")) return ""; const p = plat(n).split(" "); return Object.keys(DRAGONS).find(c => p.includes(c)) || ""; };
const nomRace = p => p.race === "Autre" && p.raceP ? p.raceP : p.race;

/* ---------- Dés ---------- */
const de = f => { const m = Math.floor(4294967296 / f) * f, a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= m); return a[0] % f + 1; };
function lancerDes(f, crit) {
  let t = 0; const det = []; const s = String(f).replace(/\u2212/g, "-");
  for (const x of s.matchAll(/([+-]?)\s*(\d+)(?:d(\d+))?/gi)) {
    const g = x[1] === "-" ? -1 : 1, n = +x[2];
    if (x[3]) { const N = Math.min(200, n * (crit ? 2 : 1)), fa = Math.min(1000, +x[3]); if (!fa) continue; const r = Array.from({ length: N }, () => de(fa)), q = r.reduce((a, b) => a + b, 0); t += g * q; det.push((g < 0 ? "\u2212" : "") + N + "d" + fa + " (" + (r.length > 12 ? q : r.join(", ")) + ")"); }
    else { t += g * n; det.push((g < 0 ? "\u2212 " : "") + n); }
  }
  return { t: Math.max(0, t), det: det.join(" + ").replace(/\+ \u2212/g, "\u2212") };
}
const JD = () => "jets-" + Store.s.dev + "-" + Store.s.camp;
function noter(r) {
  filJet(r);
  const e = { w: r.qui || (estMJ() ? "MJ" : moi()?.nom || "Joueur"), l: r.l, t: r.t, d: r.d || "", ts: Date.now(), k: r.k || "" };
  if (estMJ() && Store.s.opt.cache !== false) { UI.hist = [e, ...UI.hist].slice(0, 20); return; }
  const j = D(JD()); if (j) M(JD(), { l: [e, ...j.l].slice(0, 15) }); else Store.creer("jets", { l: [e], f: [] }, JD());
}
/* Nom du dernier jet de dégâts ou de soins qui correspond au nombre appliqué */
const derJet = n => { const j = journal().find(x => (x.k === "deg" || x.k === "soin") && Date.now() - x.ts < 180000 && (+x.t === +n || Math.floor(+x.t / 2) === +n)); return j ? j.l + (j.w && j.w !== "MJ" ? ", " + j.w : "") : ""; };
const journal = () => [...UI.hist, ...tous("jets").flatMap(j => j.l)].filter(x => x && typeof x === "object").sort((a, b) => (+b.ts || 0) - (+a.ts || 0)).slice(0, 25);
/* d20 : av 1 avantage, -1 désavantage */
function d20(l, bonus, o = {}) {
  let av = Math.sign((UI.av || 0) + (o.auto || 0)); UI.av = 0;
  const a = de(20), b = de(20); let n = av > 0 ? Math.max(a, b) : av < 0 ? Math.min(a, b) : a;
  let ex = 0, exd = ""; if (o.plus) { const r = lancerDes(o.plus); ex = r.t; exd = " + " + r.det; }
  const t = n + bonus + ex, crit = n >= (o.crit || 20), rate = n === 1;
  const r = { l, t, n, k: o.att ? (crit ? "crit" : rate ? "rate" : "") : n === 20 ? "crit" : n === 1 ? "rate" : "", d: (av ? "d20 (" + a + ", " + b + ") " + (av > 0 ? "avantage" : "désavantage") : "d20 (" + n + ")") + " " + sg(bonus) + exd + (o.att && crit ? " · critique" : rate && o.att ? " · raté" : ""), qui: o.qui };
  if (o.dd != null) { r.reussi = t >= o.dd; r.d += r.reussi ? " · réussi contre DD " + o.dd : " · raté contre DD " + o.dd; }
  noter(r); montrer(r, o.bs ? o.bs(r) : []); return r;
}
function jetDes(l, f, crit, o = {}) { const r = lancerDes(f, crit), x = { l, t: r.t, d: r.det, k: o.soin ? "soin" : "deg", qui: o.qui }; noter(x); montrer(x, o.bs ? o.bs(x) : []); return x; }
const autoAv = (p, k) => { let a = 0, d = 0; for (const e of p.et) { if (["À terre", "Aveuglé", "Effrayé", "Empoisonné", "Entravé"].includes(e)) d = 1; if (e === "Invisible") a = 1; } if (p.ep >= 3) d = 1; return a - d; };

/* ---------- PV ---------- */
/* Compteurs du combat en cours, pour le bilan : dégâts subis, soins reçus, chutes à 0 PV */
const cidCb = () => { const f = estMJ() ? fight() : D(CO()); return f?.on ? f.cid : ""; };
const compter = (p, k, n) => { const c = cidCb(); if (!c) return {}; const b = p.cs.c === c ? p.cs : { c, d: 0, s: 0, k: 0 }; return { cs: { ...b, [k]: (+b[k] || 0) + n } }; };
/* Cinq états de santé, du plus grave au meilleur */
const SANTE = [["À terre", "Down"], ["Blessé", "Wounded"], ["Affaibli", "Weakened"], ["Correct", "Fair"], ["Pleine santé", "Full health"]];
const santeDe = (pv, mx) => pv <= 0 ? 0 : pv >= mx ? 4 : pv <= mx * .25 ? 1 : pv <= mx * .5 ? 2 : 3;
const sante = n => { n = cl01(n, 0, 4); return `<span class="sn h${n}" data-nt="1"><i></i>${SANTE[n][LANG === "en" ? 1 : 0]}</span>`; };
function degats(id, n) {
  const p = D(id); if (!p) return; n = cl01(n, 0, 9999); if (!n) return; const k = calc(p), f = {}; const abs = Math.min(+p.pvt || 0, n); let r = n - abs;
  if (abs) f.pvt = p.pvt - abs;
  if (p.pv <= 0 && r) { f.mort = { s: 0, e: cl01(p.mort.e + 1, 0, 3) }; }
  else if (r) {
    f.pv = Math.max(0, p.pv - r);
    if (!f.pv) { f.mort = { s: 0, e: r - p.pv >= k.pvm ? 3 : 0 }; f.conc = ""; f.cdd = 0; f.et = [...new Set([...p.et, "Inconscient", "À terre"])]; if (f.mort.e === 3) dire("Dégâts massifs : mort instantanée."); }
  }
  if (p.conc && f.conc === undefined) f.cdd = Math.max(10, Math.floor(n / 2), p.cdd);
  Object.assign(f, compter(p, "d", n)); if (f.pv === 0 && p.pv > 0 && f.cs) f.cs.k++;
  M(id, f); filPj(id, "pv", { v: -n, e: santeDe(f.pv ?? p.pv, k.pvm), s: UI.src2 || "" }); UI.src2 = ""; if (f.pv === 0 && p.pv > 0) filPj(id, "ko");
}
function soigner(id, n) {
  const p = D(id); if (!p) return; n = cl01(n, 0, 9999); if (!n) return; const k = calc(p), f = { pv: Math.min(k.pvm, Math.max(0, p.pv) + n) };
  if (p.pv <= 0) { f.mort = { s: 0, e: 0 }; f.et = p.et.filter(e => e !== "Inconscient"); }
  const g = f.pv - Math.max(0, p.pv); if (g > 0) Object.assign(f, compter(p, "s", g)); M(id, f); if (g > 0) filPj(id, "pv", { v: g, e: santeDe(f.pv, k.pvm), s: UI.src2 || "" }); UI.src2 = "";
}
function jetMort(id) {
  const p = D(id), r = d20("Jet contre la mort", 0, { dd: 10, qui: p.nom }), m = { ...p.mort };
  if (r.n === 20) { M(id, { pv: 1, mort: { s: 0, e: 0 }, et: p.et.filter(e => e !== "Inconscient") }); return dire("20 naturel : " + p.nom + " revient à 1 PV !"); }
  if (r.t >= 10) m.s = Math.min(3, m.s + 1); else m.e = Math.min(3, m.e + (r.n === 1 ? 2 : 1));
  M(id, { mort: m }); if (m.s === 3) dire(p.nom + " est stable."); if (m.e === 3) dire(p.nom + " est mort.");
}
function utiliser(id, t) { const p = D(id), c = { A: "a", B: "b", R: "r" }[t]; if (c && !p.tr[c]) M(id, { tr: { ...p.tr, [c]: 1 } }); }
function depenser(id, res) { const p = D(id), k = calc(p), r = k.res.find(x => x.k === res); if (!r) return true; const u = +p.res[res] || 0; if (u >= r.max) { dire("Plus d'utilisation de " + r.n + "."); return false; } M(id, { res: { ...p.res, [res]: u + 1 } }); return true; }

/* ---------- Combat (côté MJ) ---------- */
const FI = () => "fight-" + Store.s.camp, CO = () => "combat-" + Store.s.camp;
const fight = () => D(FI()) || DEF.fight;
const iniDe = (x, f) => { if (x.pj) { const p = D(x.pj); if (p && p.iniC === f.cid && f.cid) return p.ini; } return typeof x.ini === "number" ? x.ini : null; };
const tri = f => [...f.l].sort((a, b) => { const i = iniDe(a, f), j = iniDe(b, f); return (j ?? -99) - (i ?? -99) || (b.dx || 0) - (a.dx || 0) || a.n.localeCompare(b.n, "fr"); });
function setFight(f) { if (D(FI())) M(FI(), f); else Store.creer("fight", { ...structuredClone(DEF.fight), ...f }, FI()); publier(); }
const setCb = (id, g) => setFight({ l: fight().l.map(x => x.id === id ? { ...x, ...g } : x) });
function publier() {
  if (!estMJ()) return; const f = fight();
  const o = { on: f.on, cid: f.cid, rd: f.rd, cur: f.l.find(x => x.id === f.cur)?.h ? "" : f.cur, l: f.on ? tri(f).filter(x => !x.h).map(x => ({ id: x.id, n: x.n, k: x.k, pj: x.pj || "", ini: iniDe(x, f), e: x.pj ? -1 : santeDe(x.pv, x.max), tu: x.tu || "", st: x.pj ? [] : x.st || [], ...(x.pj ? {} : { ...(x.po ? { po: x.po } : {}), tc: tailleMo(monstre(x.mo)) }), ...(x.pj ? {} : art(monstre(x.mo) || { n: x.mo || "" })) })) : [] };
  const a = D(CO()); if (!a) { if (f.on) Store.creer("combat", o, CO()); return; }
  const g = {}; for (const k in o) if (JSON.stringify(a[k]) !== JSON.stringify(o[k])) g[k] = o[k]; if (Object.keys(g).length) M(CO(), g);
}
/* Au premier round, tant que des joueurs lancent encore l'initiative, le premier de la liste reste à jour */
function attendreIni() { const f = fight(); if (!f.on || !f.prep) return; const l = tri(f), manque = f.l.some(x => iniDe(x, f) == null); if (l[0] && (l[0].id !== f.cur || !manque)) setFight({ cur: l[0].id, prep: manque }); }
function suivant(sens = 1) {
  const f = fight(), l = tri(f).filter(x => x.pj || x.pv > 0 || x.id === f.cur); if (!l.length) return; let i = l.findIndex(x => x.id === f.cur) + sens, rd = f.rd;
  if (i >= l.length) { i = 0; rd++; } if (i < 0) { i = l.length - 1; rd = Math.max(1, rd - 1); } setFight({ cur: l[i].id, rd, prep: false }); if (sens > 0) filCb(l[i], "tour");
}
function ajouterMonstre(m, n) {
  const f = fight(), dx = m.st ? mod(m.st[1]) : 0, ini = de(20) + dx, l = [...f.l];
  const dej = l.filter(x => x.mo === m.n).length;
  for (let i = 0; i < n; i++) l.push({ id: uid("c"), n: m.n + (n + dej > 1 ? " " + (dej + i + 1) : ""), k: "m", mo: m.n, ini, dx, pv: m.pv, max: m.pv, ca: m.ca, st: [] });
  setFight({ l, ...(f.cid ? {} : { cid: uid("c") }) });
}
const bestiaire = () => [...tous("monstre").map(x => ({ n: x.n || "Sans nom", fp: PX_FP[x.fp] != null ? x.fp : "0", ca: x.ca, pv: x.pv, ty: x.ty, vi: x.vi, tr: x.tr, at: lireAttaques(x.at.replace(/\n/g, ";")), id: x.id, ic: x.ic })), ...tous("gens").filter(x => x.sv).map(gensMonstre), ...MONS_L];
const monstre = n => bestiaire().find(m => m.n === n) || tous("gens").filter(x => x.nom === n).map(gensMonstre)[0];
function difficulte() {
  const g = groupe(), l = Object.entries(UI.renc).map(([n, q]) => [monstre(n), q]).filter(x => x[0]), nb = l.reduce((a, x) => a + x[1], 0), px = l.reduce((a, x) => a + (PX_FP[x[0].fp] || 0) * x[1], 0);
  const x = Math.min(3, 1 + .25 * Math.max(0, nb - 1)); /* le nombre pèse : +0,25 par ennemi en plus, 3 au maximum */
  const s = [0, 0, 0, 0]; for (const p of g) SEUILS(cl01(p.niv, 1, 20)).forEach((v, j) => s[j] += v);
  const aj = Math.round(px * x), nv = !g.length ? "Ajoute des personnages pour évaluer" : aj >= s[3] ? "Mortelle" : aj >= s[2] ? "Difficile" : aj >= s[1] ? "Moyenne" : aj >= s[0] ? "Facile" : "Négligeable";
  return { nb, px, aj, nv, s, g: g.length, x };
}

/* ---------- Conseils de tour ---------- */
function conseils(p, k) {
  const o = [], e = emplacements(p, k), li = p.sorts.filter(x => utilisable(p, k, x)).map(x => SORT(p, x.n)), peut = s => s.niv === 0 || e.some(x => x.niv >= s.niv && x.pris < x.max);
  const bloque = p.et.find(x => ["Étourdi", "Paralysé", "Inconscient", "Incapable d'agir", "Pétrifié"].includes(x));
  if (bloque) return [{ t: bloque + " : tu ne peux ni agir ni réagir ce tour." }];
  const pot = p.inv.find(i => i.dg && +i.q > 0), soin = li.find(s => s.us === "s" && peut(s) && /soins/.test(s.dg));
  const ko = groupe().find(x => x.id !== p.id && x.pv <= 0 && x.mort.e < 3 && x.mort.s < 3);
  if (ko) o.push(soin ? { t: ko.nom + " est à 0 PV. " + soin.n + " peut le relever.", b: ["Voir le sort", "sort|" + p.id + "|" + soin.n] } : { t: ko.nom + " est à 0 PV : potion, trousse de soins, ou Médecine DD 10 pour stabiliser." });
  if (p.pv <= k.pvm * .3) o.push(pot && !p.tr.a ? { t: "Il te reste " + p.pv + " PV. Bois une potion, esquive ou désengage-toi.", b: [pot.n, "boire|" + p.id + "|" + pot.id] } : { t: "Il te reste " + p.pv + " PV : pense à Esquiver ou Se désengager." });
  if (p.conc) o.push({ t: "Tu te concentres sur " + p.conc + ". Un autre sort à concentration y mettrait fin." });
  if (p.cl === "Barbare" && !p.tr.b && (+p.res.rage || 0) < (k.res.find(r => r.k === "rage")?.max || 0)) o.push({ t: "Entre en rage avec ton action bonus avant de frapper." });
  if (p.cl === "Roublard") o.push({ t: "Attaque sournoise : +" + Math.ceil(k.niv / 2) + "d6 une fois ce tour, avec l'avantage ou un allié au contact de la cible.", b: ["Lancer " + Math.ceil(k.niv / 2) + "d6", "des|Attaque sournoise|" + Math.ceil(k.niv / 2) + "d6"] });
  if (k.natt > 1) o.push({ t: "L'action Attaquer te donne " + k.natt + " attaques." });
  if (e.length && e.every(x => x.pris >= x.max)) o.push({ t: "Plus d'emplacements : tes sorts mineurs restent illimités." });
  const bs = li.find(s => s.t === "B" && peut(s) && s.niv > 0); if (bs && !p.tr.b && o.length < 3) o.push({ t: "Action bonus libre : " + bs.n + ". Ton action ne pourra alors lancer qu'un sort mineur.", b: ["Voir", "sort|" + p.id + "|" + bs.n] });
  return o.slice(0, 3);
}
