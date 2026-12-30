"use strict";
/* Plateau de combat : terrain dessiné au doigt, animé en petits pixels, pions, mesure et projection.
   Le terrain est un document partagé, rangé ligne par ligne (deux tuiles par case) : deux personnes peuvent dessiner en même temps.
   La place d'un héros est dans sa fiche, celle d'un ennemi dans le combat du MJ. */
const PX = 16, TX = 8, PMAX = [32, 24];
/* clé : nom, couleurs du sombre au clair, a animé, d bords droits */
const SOLS = {
  h: ["Herbe", ["#2f5a2c", "#3b6d33", "#477f3b", "#5d9a48"], "a"], t: ["Terre", ["#5b4029", "#6b4c31", "#79583a", "#8a6746"]], s: ["Sable", ["#b8935a", "#c7a268", "#d3b179", "#e0c28c"]], n: ["Neige", ["#b9cbd9", "#d3e0ea", "#e4edf4", "#f8fcff"], "a"],
  p: ["Dalles", ["#4a4c58", "#5d606d", "#6a6d7b", "#7b7e8c"], "", "d"], b: ["Plancher", ["#4f3019", "#6b4323", "#7a4e2a", "#8b5b33"], "", "d"], m: ["Mur", ["#1f1c26", "#38343f", "#4a4553", "#625c6d"], "", "d"],
  e: ["Eau", ["#164a7c", "#1f63a0", "#2f7fbf", "#8fd0f0"], "a"], g: ["Glace", ["#7fb4d4", "#9ccbe4", "#b7deef", "#e6f7ff"], "a"], o: ["Boue", ["#3a2a1c", "#48351f", "#574128", "#6a5236"]], c: ["Cailloux", ["#4c4a4d", "#69666a", "#858287", "#a29fa3"]],
  u: ["Trou", ["#050307", "#0c080f", "#150e18", "#2a1f2b"]], l: ["Lave", ["#6b1408", "#b8300a", "#ee6a12", "#ffd24a"], "a"], f: ["Feu", ["#2a1a14", "#c8330a", "#ff8a1c", "#ffe27a"], "a"], r: ["Ronces", ["#1f3a1c", "#2c4d22", "#5b3a2c", "#7a9a4a"]]
};
const OBJS = { A: "Arbre", P: "Sapin", B: "Buisson", R: "Rocher", C: "Caisse", T: "Table", D: "Porte", K: "Coffre", S: "Colonne", F: "Feu de camp" };
const DECORS = { foret: "Forêt", plaine: "Plaine", donjon: "Donjon", grotte: "Grotte", taverne: "Taverne", neige: "Neige", desert: "Désert", marais: "Marais", volcan: "Volcan" };
DEF.plan = { w: 20, h: 14, sol: "h", des: false, ...Object.fromEntries(Array.from({ length: PMAX[1] * 2 }, (_, i) => ["t" + i, ""])), ...Object.fromEntries(Array.from({ length: PMAX[1] }, (_, i) => ["o" + i, ""])) };
const PL = () => "plan-" + Store.s.camp;
/* Bruit simple et stable, pour des textures toujours pareilles */
const br_ = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const rgb = h => { const n = parseInt(h.slice(1), 16); return 255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16; };
const PAL = Object.fromEntries(Object.entries(SOLS).map(([k, v]) => [k, v[1].map(rgb)]));
const COD = Object.keys(SOLS), DROIT = COD.map(k => SOLS[k][3] === "d"), ANIM = COD.map(k => SOLS[k][2] === "a");

/* ---------- Pions : qui est sur le plateau, et ce que tout le monde peut en voir ---------- */
const tailleMo = m => { const t = String(m?.ty || "").trim().split(/\s+/)[0]; return /^Gig/.test(t) ? 4 : t === "TG" ? 3 : t === "G" ? 2 : 1; };
const SIGNES = [["À terre", "Falling"], ["Entravé", "Handcuffed"], ["Se tient prêt", "Hourglass"], ["Concentré", "ThirdEye"], ["Furtif", "Hidden"]];
function pionsPlan(public_) {
  const f = estMJ() && fight(), co = estMJ() ? (f.on ? f : null) : D(CO())?.on ? D(CO()) : null, l = co ? co.l : f ? f.l : [], cur = co?.cur || "", pj = groupe().filter(p => !co || l.some(x => x.pj === p.id)), o = [];
  const pl = D(PL()) || DEF.plan, au = (v, x, y) => Array.isArray(v) && isFinite(v[0]) && isFinite(v[1]) ? [cl01(v[0], 0, pl.w - 1), cl01(v[1], 0, pl.h - 1)] : [Math.min(x, pl.w - 1), Math.min(y, pl.h - 1)];
  pj.forEach((p, i) => { const k = calc(p), x = l.find(y => y.pj === p.id), a = !cache(p, "sac") && armePr(p), et = p.et; o.push({ id: p.id, pj: 1, cb: x?.id, n: p.nom || "?", im: image(p.id), pi: P_CL[p.cl] || "VisoredHelm", pos: au(p.pos, 1 + i % 2 * 2, 2 + (i >> 1) * 2), t: 1, e: santeDe(p.pv, k.pvm), cur: !!x && x.id === cur, arme: a ? artArme(a) : "", s: [et.includes("À terre"), et.includes("Entravé") || et.includes("Agrippé"), p.pret, !!p.conc, p.furt || et.includes("Invisible")], plus: et.filter(e => !["À terre", "Entravé", "Agrippé", "Inconscient", "Invisible"].includes(e)), ini: co ? (estMJ() ? iniDe(x, f) : x?.ini) : null }); });
  l.filter(x => !x.pj && !(public_ && x.h)).forEach((x, i) => { const m = estMJ() ? monstre(x.mo) : null, ar = m ? art(m) : { im: String(x.im || ""), pi: String(x.pi || "FangedSkull"), ty: String(x.ty || "s") }, st = Array.isArray(x.st) ? x.st : [], t = estMJ() ? tailleMo(m) : cl01(x.tc || 1, 1, 4); o.push({ id: "c:" + x.id, cb: x.id, n: nomCb(x), im: image(ar.im), pi: PICTOS[ar.pi] ? ar.pi : "FangedSkull", ty: ar.ty, pos: au(x.po, pl.w - 3 - (i % 2) * 2, 1 + (i >> 1) * 2), t, e: estMJ() ? santeDe(x.pv, x.max) : cl01(x.e, 0, 4), cur: x.id === cur, h: !!x.h, arme: "", s: [st.includes("À terre"), st.includes("Entravé") || st.includes("Agrippé"), st.includes("Se tient prêt"), st.includes("Concentré"), st.includes("Furtif") || st.includes("Invisible")], plus: st.filter(e => !["À terre", "Entravé", "Agrippé", "Se tient prêt", "Concentré", "Furtif", "Invisible"].includes(e)), ini: co ? (estMJ() ? iniDe(x, f) : x.ini) : null }); });
  return { l: o, on: !!co, rd: co?.rd || 0 };
}
const COUL = ["#7c7c86", "#e2402f", "#f08a24", "#d6c22e", "#3fbf6b"];
const TFOND = { b: "#5d5324", h: "#3d4a6b", m: "#46374f", d: "#a3261d", f: "#8a2c0c", e: "#0d6070", v: "#4a6a10", g: "#7a4a1c", a: "#5a2a7a", c: "#8a6a08", x: "#4a5760", s: "#7c2f45", y: "#8a2f72", p: "#2c6234" };

const Plan = {
  el: null, mode: "", ou: "e", ob: "", ta: 1, z: 40, ox: 0, oy: 0, t: 0, pile: [], doigts: new Map(), sale: new Set(), ims: {}, tr: {}, part: [], op: null,
  doc() { return D(PL()) || { ...DEF.plan }; },
  peutDes() { return estMJ() || this.doc().des; },
  assure() { if (!D(PL())) Store.creer("plan", { w: DEF.plan.w, h: DEF.plan.h, sol: "h", des: false }, PL()); },
  ouvrir(projo) {
    if (!this.el) {
      const e = this.el = document.createElement("div"); e.id = "plan"; e.innerHTML = `<canvas></canvas><div class="pl-g"></div><div class="pl-d"></div><header class="pl-h"></header><footer class="pl-b"></footer>`; document.body.append(e);
      this.cv = e.querySelector("canvas"); this.cx = this.cv.getContext("2d"); this.ba = document.createElement("canvas"); this.bx = this.ba.getContext("2d", { alpha: false });
      const c = this.cv; c.addEventListener("pointerdown", v => this.bas(v)); c.addEventListener("pointermove", v => this.bouge(v)); for (const n of ["pointerup", "pointercancel"]) c.addEventListener(n, v => this.haut(v, n)); c.addEventListener("wheel", v => { v.preventDefault(); this.zoom(v.deltaY < 0 ? 1.12 : 1 / 1.12, v.offsetX, v.offsetY); }, { passive: false }); c.addEventListener("contextmenu", v => v.preventDefault()); addEventListener("resize", () => this.ouvert && this.taille());
    }
    this.op = { pions: 1, bords: 1, tour: 0, grille: 1, z: 0, ...(Store.s.opt.projo || {}) }; this.ouvert = true; this.el.hidden = false; document.body.classList.add("plano"); this.mode = projo ? "projo" : "bouger"; this.pile = []; this.lire(true); this.taille(); this.cadrer(); this.ui(); cancelAnimationFrame(this.raf); this.der = 0; this.boucle(0); this.veille();
  },
  fermer() { this.vider(); this.ouvert = false; this.el.hidden = true; document.body.classList.remove("plano"); cancelAnimationFrame(this.raf); this.verr?.release?.(); this.verr = null; if (document.fullscreenElement) document.exitFullscreen?.(); rendre(); },
  async veille() { try { this.verr = await navigator.wakeLock?.request("screen"); } catch {} },
  taille() { const r = devicePixelRatio || 1, w = this.el.clientWidth, h = this.el.clientHeight; this.W = w; this.H = h; this.cv.width = Math.round(w * r); this.cv.height = Math.round(h * r); this.r = r; this.vite(); },
  /* Cadre tout le terrain dans la zone libre */
  marges() { if (this.mode === "projo") { const b = this.op.bords ? Math.min(210, Math.max(118, this.W * .15)) : 0; return [b, 0, b, 0]; } const l = this.W >= 900 && this.mode === "dessin"; return [4, 62, l ? 300 : 4, l ? 8 : this.mode === "dessin" ? Math.min(250, this.H * .42) : 74]; },
  ajuster() { const d = this.doc(), [g, h, r, b] = this.marges(); this.z = this.mode === "projo" && this.op.z ? this.op.z : Math.max(12, Math.min((this.W - g - r) / d.w, (this.H - h - b) / d.h)); this.ox = g + (this.W - g - r - d.w * this.z) / 2; this.oy = h + (this.H - h - b - d.h * this.z) / 2; this.vite(); },
  /* Petit écran : on s'approche de celui qui joue, sinon tout le terrain tient à l'écran */
  cadrer(tout) { this.ajuster(); if (tout || this.mode === "projo" || this.z >= 34) return; const l = pionsPlan().l, p = l.find(x => x.cur) || l.find(x => x.id === moiId()) || l[0], [g, h, r, b] = this.marges(); this.z = 46; const bo = (o, a, f, n) => n * this.z <= f ? a + (f - n * this.z) / 2 : Math.min(a, Math.max(a + f - n * this.z, o)); this.ox = bo(this.W / 2 - ((p?.pos[0] ?? this.w / 2) + .5) * this.z, g, this.W - g - r, this.w); this.oy = bo((this.H - b + h) / 2 - ((p?.pos[1] ?? this.h / 2) + .5) * this.z, h, this.H - h - b, this.h); this.vite(); },
  zoom(k, x, y) { const z = Math.max(10, Math.min(260, this.z * k)); k = z / this.z; this.ox = x - (x - this.ox) * k; this.oy = y - (y - this.oy) * k; this.z = z; this.vite(); },

  /* ---------- Terrain ---------- */
  lire(tout) {
    const d = this.doc(), ch = tout || !this.T || d.w !== this.w || d.h !== this.h || d.sol !== this.sol; let dif = ch; this.w = d.w = cl01(d.w, 6, PMAX[0]); this.h = d.h = cl01(d.h, 6, PMAX[1]); this.sol = SOLS[d.sol] ? d.sol : "h";
    if (ch) { this.T = []; this.O = []; }
    for (let y = 0; y < this.h * 2; y++) if (!this.sale.has("t" + y)) { const s = String(d["t" + y] || "").padEnd(this.w * 2, ".").slice(0, this.w * 2); if (this.T[y]?.join("") !== s) { this.T[y] = s.split("").map(c => SOLS[c] ? c : "."); dif = true; } }
    for (let y = 0; y < this.h; y++) if (!this.sale.has("o" + y)) { const s = String(d["o" + y] || "").padEnd(this.w, ".").slice(0, this.w); if (this.O[y]?.join("") !== s) this.O[y] = s.split("").map(c => OBJS[c] ? c : "."); }
    if (ch) { this.ba.width = this.w * PX; this.ba.height = this.h * PX; this.id = this.bx.createImageData(this.ba.width, this.ba.height); this.bu = new Uint32Array(this.id.data.buffer); this.te = new Uint8Array(this.bu.length); }
    if (dif) this.peindre(0, 0, this.w * PX, this.h * PX);
  },
  sur(tx, ty) { const l = this.T[Math.max(0, Math.min(this.h * 2 - 1, ty))], c = l[Math.max(0, Math.min(this.w * 2 - 1, tx))]; return c === "." ? this.sol : c; },
  /* Range le type de sol de chaque petit pixel, bords ondulés pour ce qui est naturel, puis la couleur fixe */
  peindre(x0, y0, x1, y1) {
    const W = this.w * PX, H = this.h * PX, te = this.te, bu = this.bu; x0 = Math.max(0, x0 - 6); y0 = Math.max(0, y0 - 6); x1 = Math.min(W, x1 + 6); y1 = Math.min(H, y1 + 6);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const a = COD.indexOf(this.sur(x / TX | 0, y / TX | 0)); let c = a;
      if (!DROIT[a]) { const u = x + Math.sin(y * .52 + x * .11) * 1.9 + Math.sin(y * .21 - x * .33) * 1.7, v = y + Math.sin(x * .47 - y * .13) * 1.9 + Math.sin(x * .19 + y * .29) * 1.7, b = COD.indexOf(this.sur(Math.floor(u / TX), Math.floor(v / TX))); if (!DROIT[b]) c = b; }
      te[y * W + x] = c;
    }
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) bu[y * W + x] = this.fixe(x, y, te[y * W + x], W, H);
    this.dyn = null;
  },
  fixe(x, y, c, W, H) {
    const k = COD[c], P = PAL[k], n = br_(x, y), te = this.te, ht = y ? te[(y - 1) * W + x] : c, ga = x ? te[y * W + x - 1] : c, ba = y < H - 1 ? te[(y + 1) * W + x] : c;
    if (k === "p") { const r = (y / 8 | 0) & 1, bx = (x + r * 8) % 16, by = y % 8; if (!bx || !by) return P[0]; return br_((x + r * 8) / 16 | 0, y / 8 | 0) > .5 ? (n > .93 ? P[3] : P[1]) : (n > .94 ? P[1] : P[2]); }
    if (k === "b") { const by = y % 5; if (!by || (x + (y / 5 | 0) * 11) % 32 === 0) return P[0]; return br_(y / 5 | 0, (x + (y / 5 | 0) * 11) / 32 | 0) > .5 ? (n > .9 ? P[1] : P[2]) : (n > .9 ? P[3] : P[1]); }
    if (k === "m") { if (ba !== c) return P[0]; const m2 = y < H - 4 && te[(y + 4) * W + x] !== c; if (m2) return (x + (y & 2 ? 4 : 0)) % 8 && y % 2 ? P[1] : P[0]; return ht !== c || ga !== c ? P[3] : (x % 8 && y % 6) ? (n > .9 ? P[3] : P[2]) : P[1]; }
    if (k === "u") { if (ht !== c) return P[3]; if (y > 2 && te[(y - 3) * W + x] !== c) return P[2]; return n > .8 ? P[1] : P[0]; }
    if (k === "c") { const g = br_(x / 3 | 0, y / 3 | 0); return x % 3 === 2 || y % 3 === 2 ? P[0] : g > .66 ? P[3] : g > .33 ? P[2] : P[1]; }
    if (k === "o") return n > .97 ? P[3] : Math.sin(x * .3 + Math.sin(y * .4) * 2) > .5 ? P[2] : n > .5 ? P[1] : P[0];
    if (k === "r") return n > .9 ? P[3] : Math.abs((x + y) % 7 - 3) < 1 || Math.abs((x - y + 700) % 9 - 4) < 1 ? P[2] : n > .5 ? P[1] : P[0];
    if (k === "s") return Math.sin(y * .7 + Math.sin(x * .12) * 3) > .8 ? P[3] : n > .7 ? P[2] : n > .1 ? P[1] : P[0];
    if (k === "t") return n > .94 ? P[3] : n > .6 ? P[2] : n > .15 ? P[1] : P[0];
    return P[1];
  },
  /* Une image de l'animation : herbe au vent, eau, lave, feu, neige qui brille */
  animer() {
    const W = this.w * PX, te = this.te, bu = this.bu, t = this.t; if (!this.dyn) { const l = []; for (let i = 0; i < te.length; i++) if (ANIM[te[i]]) l.push(i); this.dyn = Int32Array.from(l); if (!this.gr) { this.gr = new Uint8Array(4096); for (let i = 0; i < 4096; i++) { const x = i & 63, y = i >> 6, n = br_(x + 900, y); this.gr[i] = n > .93 ? 3 : n > .62 ? 2 : n > .16 ? 1 : 0; } for (let j = 0; j < 90; j++) { const x = br_(j, 5) * 64 | 0, y = br_(j, 9) * 61 | 0; for (let q = 0; q < 3; q++) this.gr[(y + q) * 64 + x] = q ? 0 : 3; } } }
    const H = PAL.h, E = PAL.e, L = PAL.l, F = PAL.f, N = PAL.n, G = PAL.g, h = COD.indexOf("h"), e = COD.indexOf("e"), l = COD.indexOf("l"), f = COD.indexOf("f"), n = COD.indexOf("n"), d = this.dyn, vent = t * 1.5;
    for (let j = 0; j < d.length; j++) {
      const i = d[j], x = i % W, y = i / W | 0, c = te[i];
      if (c === h) { const s = Math.sin(x * .055 + y * .035 - vent) > .45 ? 1 : 0; bu[i] = H[this.gr[(y & 63) << 6 | (x + s & 63)]]; }
      else if (c === e) { const bord = i >= W && te[i - W] !== e, v = Math.sin(x * .24 + t * 1.3 + Math.sin(y * .31 + t * .7) * 1.6) + Math.sin(y * .42 - t * .9 + x * .07); bu[i] = bord ? E[0] : v > 1.72 ? E[3] : v > .5 ? E[2] : v > -1 ? E[1] : E[0]; }
      else if (c === l) { const v = Math.sin(x * .19 + t * .5 + Math.sin(y * .23 - t * .35) * 2) + Math.sin(y * .27 + t * .4 + Math.sin(x * .13) * 2); bu[i] = i >= W && te[i - W] !== l ? L[0] : v > 1.25 ? L[3] : v > .2 ? L[2] : v > -1.1 ? L[1] : L[0]; }
      else if (c === f) { const v = br_(x >> 1, (y + t * 14 | 0) >> 1) * .7 + Math.sin(x * .8 + t * 5 + y * .3) * .22 + Math.sin(y * .5 + t * 7) * .2 + .12; bu[i] = v > .82 ? F[3] : v > .5 ? F[2] : v > .22 ? F[1] : F[0]; }
      else { const q = c === n ? N : G, b = br_(x, y), s = b > .985 && Math.sin(t * 2 + b * 4000) > .6; bu[i] = s ? 0xffffffff : c === n ? (b > .75 ? q[2] : b > .12 ? q[1] : q[0]) : Math.abs((x * 2 + y + (y >> 3) * 5) % 23 - 11) < 1 ? q[3] : b > .5 ? q[2] : q[1]; }
    }
    this.bx.putImageData(this.id, 0, 0); this.bulles(d); this.decorer();
  },
  /* Bulles de lave, braises : quelques petits points qui vivent leur vie */
  bulles(d) {
    const W = this.w * PX, P = this.part, b = this.bx; for (let q = 0; q < 6 && P.length < 60 && d.length; q++) { const i = d[Math.random() * d.length | 0], k = COD[this.te[i]]; if (k === "l" || k === "f" || (k === "e" && Math.random() < .12)) P.push({ x: i % W, y: i / W | 0, k, a: 0, m: k === "f" ? 9 : 12 + Math.random() * 8 }); }
    for (const p of P) { p.a++; if (p.k === "l") { const r = p.a < p.m - 3 ? 1 + p.a / p.m * 2.6 : 0; if (r) { b.fillStyle = "#b8300a"; b.beginPath(); b.arc(p.x, p.y, r + 1, 0, 7); b.fill(); b.fillStyle = "#ffd24a"; b.beginPath(); b.arc(p.x, p.y, r, 0, 7); b.fill(); b.fillStyle = "#fff3b0"; b.fillRect(p.x - r / 2 | 0, p.y - r / 2 | 0, 1, 1); } else { b.fillStyle = "#ffd24a"; const e = p.a - p.m + 6; for (const [u, v] of [[-1, -1], [1, -1], [0, -1.4]]) b.fillRect(p.x + u * e | 0, p.y + v * e | 0, 1, 1); } } else if (p.k === "f") { b.fillStyle = p.a < 4 ? "#ffe27a" : p.a < 7 ? "#ff8a1c" : "#6b5a55"; b.fillRect(p.x + Math.sin(p.a + p.x) * 1.5 | 0, p.y - p.a * 2, 1, 1); } else { b.strokeStyle = "#8fd0f066"; b.beginPath(); b.arc(p.x, p.y, p.a / 3, 0, 7); b.stroke(); } }
    this.part = P.filter(p => p.a < p.m);
  },
  decorer() {
    const b = this.bx, t = this.t, c = (x, y, r, k) => { b.fillStyle = k; b.beginPath(); b.arc(x, y, r, 0, 7); b.fill(); }, q = (x, y, w, h, k) => { b.fillStyle = k; b.fillRect(x, y, w, h); };
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const o = this.O[y][x]; if (o === ".") continue; const X = x * PX + 8, Y = y * PX + 8, s = Math.round(Math.sin(t * 1.4 + x * .8 + y * .5)), v = br_(x, y);
      if (o === "A") { c(X + 2, Y + 4, 11, "#0005"); q(X - 2, Y, 4, 8, "#5a3a20"); const g = v > .5 ? ["#1f4a22", "#2d6530", "#418240", "#62a653"] : ["#27481c", "#3b6427", "#548238", "#7ba54d"]; c(X + s, Y - 3, 11, g[0]); c(X - 3 + s, Y - 5, 8, g[1]); c(X + 4 + s, Y - 4, 7, g[1]); c(X - 2 + s, Y - 7, 6, g[2]); c(X - 4 + s, Y - 9, 2.5, g[3]); c(X + 3 + s, Y - 8, 2, g[3]); }
      else if (o === "P") { c(X + 2, Y + 5, 8, "#0005"); q(X - 1, Y + 3, 3, 5, "#4a2f1a"); for (const [h, w, k] of [[5, 9, "#173a2a"], [0, 7, "#1f4d36"], [-5, 5, "#2a6245"]]) { b.fillStyle = k; b.beginPath(); b.moveTo(X + s * (h < 0 ? 1 : 0), Y + h - 9); b.lineTo(X + w, Y + h); b.lineTo(X - w, Y + h); b.fill(); } q(X - 1 + s, Y - 13, 2, 2, "#e9f4f8"); }
      else if (o === "B") { c(X + 1, Y + 3, 7, "#0005"); c(X - 3, Y + 1, 5, "#2d5a28"); c(X + 3, Y + 1, 5, "#2d5a28"); c(X + (s > 0 ? 1 : 0), Y - 2, 5, "#437a35"); c(X - 2, Y - 3, 2, "#6aa04a"); if (v > .5) { q(X + 3, Y, 1, 1, "#e0405a"); q(X - 4, Y + 2, 1, 1, "#e0405a"); } }
      else if (o === "R") { c(X + 2, Y + 3, 8, "#0005"); c(X, Y, 7, "#4c4a52"); c(X - 1, Y - 1, 6, "#6b6872"); c(X - 2, Y - 3, 3.5, "#8d8a94"); q(X + 1, Y + 1, 3, 1, "#3a3840"); }
      else if (o === "C" || o === "K") { q(X - 6, Y - 4, 14, 12, "#0005"); q(X - 7, Y - 6, 13, 12, "#3f2714"); q(X - 6, Y - 5, 11, 10, o === "K" ? "#8a4f1c" : "#8b5f33"); if (o === "K") { q(X - 6, Y - 1, 11, 1, "#3f2714"); q(X - 2, Y - 2, 3, 4, "#ffc845"); } else { q(X - 6, Y - 1, 11, 1, "#5a3a1c"); q(X - 1, Y - 5, 1, 10, "#5a3a1c"); } }
      else if (o === "T") { c(X + 1, Y + 2, 8, "#0005"); c(X, Y, 7.5, "#3f2714"); c(X, Y, 6.5, "#94632f"); c(X - 1, Y - 1, 4, "#a87439"); c(X + 2, Y - 2, 1.5, "#e8d9b0"); }
      else if (o === "D") { q(X - 8, Y - 3, 16, 6, "#2a1810"); q(X - 7, Y - 2, 14, 4, "#9a6230"); q(X - 7, Y, 14, 1, "#6b4020"); q(X + 4, Y - 1, 2, 2, "#ffc845"); }
      else if (o === "S") { c(X + 2, Y + 3, 8, "#0006"); c(X, Y, 7.5, "#4b4854"); c(X, Y, 6, "#8f8b99"); c(X - 1, Y - 1, 4, "#b3afbd"); }
      else if (o === "F") { const g = 13 + Math.sin(t * 6 + x) * 2; const r = b.createRadialGradient(X, Y, 2, X, Y, g * 1.6); r.addColorStop(0, "#ffb34a88"); r.addColorStop(1, "#ffb34a00"); b.fillStyle = r; b.fillRect(X - 26, Y - 26, 52, 52); for (let a = 0; a < 6; a++) c(X + Math.cos(a) * 6, Y + Math.sin(a) * 5 + 2, 1.8, "#6b6872"); q(X - 4, Y + 1, 8, 2, "#4a2f1a"); const f = Math.sin(t * 9 + x) * 1.2; c(X, Y - 1, 4, "#d8430d"); c(X + f * .5, Y - 3, 3, "#ff8a1c"); c(X + f, Y - 5, 2, "#ffe27a"); }
    }
  },

  /* ---------- Dessin de l'écran ---------- */
  vite() { this.neuf = true; },
  boucle(n) {
    this.raf = requestAnimationFrame(x => this.boucle(x)); if (!this.ouvert || document.hidden || document.querySelector("dialog[open]") && n - this.der < 300) return; const calme = matchMedia("(prefers-reduced-motion:reduce)").matches;
    if (n - this.der >= (calme ? 900 : 110)) { this.der = n; if (!calme || !this.t) this.t += .11; this.animer(); this.neuf = true; } if (this.neuf) { this.neuf = false; this.trace(); }
  },
  trait(n) { return this.tr[n] ||= new Path2D(PICTOS[n] || PICTOS.FangedSkull); },
  photo(s) { let i = this.ims[s]; if (!i) { i = this.ims[s] = new Image(); i.onload = () => this.vite(); i.src = s; } return i.complete && i.naturalWidth ? i : null; },
  picto(n, x, y, t, c) { const g = this.cx; g.save(); g.translate(x - t / 2, y - t / 2); g.scale(t / 512, t / 512); g.fillStyle = c; g.fill(this.trait(n)); g.restore(); },
  trace() {
    const g = this.cx, z = this.z, pr = this.mode === "projo", d = this; g.setTransform(this.r, 0, 0, this.r, 0, 0); g.fillStyle = pr ? "#000" : "#120a10"; g.fillRect(0, 0, this.W, this.H); g.imageSmoothingEnabled = false; g.drawImage(this.ba, this.ox, this.oy, this.w * z, this.h * z);
    if (this.op.grille) { g.strokeStyle = pr ? "#ffffff70" : "#0000005c"; g.lineWidth = pr ? 1.5 : 1; g.beginPath(); for (let x = 0; x <= this.w; x++) { g.moveTo(this.ox + x * z, this.oy); g.lineTo(this.ox + x * z, this.oy + this.h * z); } for (let y = 0; y <= this.h; y++) { g.moveTo(this.ox, this.oy + y * z); g.lineTo(this.ox + this.w * z, this.oy + y * z); } g.stroke(); }
    this.P = pionsPlan(pr); if (!pr || this.op.pions) for (const p of [...this.P.l].sort((a, b) => a.cur - b.cur || (a.id === this.pris?.id) - (b.id === this.pris?.id))) this.pion(p);
    const m = this.mes; if (m) { const [a, b] = m, X = v => this.ox + (v + .5) * z, Y = v => this.oy + (v + .5) * z, n = Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])); g.strokeStyle = "#ffc845"; g.lineWidth = 4; g.setLineDash([9, 6]); g.beginPath(); g.moveTo(X(a[0]), Y(a[1])); g.lineTo(X(b[0]), Y(b[1])); g.stroke(); g.setLineDash([]); if (n) this.texte(`${m_(n * 1.5)} · ${n} ${X_(n)}`, X(b[0]), Y(b[1]) - z * .5 - 22, 19, "#33200a", "#ffc845"); }
  },
  texte(t, x, y, s, c, f) { const g = this.cx; g.font = `${s}px Jersey,sans-serif`; const w = g.measureText(t).width + 12; x = Math.max(w / 2 + 2, Math.min(this.W - w / 2 - 2, x)); y = Math.max(s, y); g.fillStyle = f; g.beginPath(); g.roundRect ? g.roundRect(x - w / 2, y - s * .72, w, s * 1.3, 6) : g.rect(x - w / 2, y - s * .72, w, s * 1.3); g.fill(); g.fillStyle = c; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, x, y); },
  pion(p) {
    const g = this.cx, z = this.z * p.t, pr = this.pris?.id === p.id && this.pris.v, x = (pr ? pr[0] : this.ox + p.pos[0] * this.z + z / 2), y = (pr ? pr[1] : this.oy + p.pos[1] * this.z + z / 2), r = z * .39, ko = p.e === 0; if (x < -z || y < -z || x > this.W + z || y > this.H + z) return; g.save(); if (p.h) g.globalAlpha = .5;
    if (p.cur) { const k = 1 + Math.sin(this.t * 5) * .06; g.fillStyle = "#ffc84566"; g.beginPath(); g.arc(x, y, r * 1.42 * k, 0, 7); g.fill(); g.strokeStyle = "#ffc845"; g.lineWidth = Math.max(2, z * .05); g.beginPath(); g.arc(x, y, r * 1.3 * k, 0, 7); g.stroke(); }
    g.fillStyle = "#0007"; g.beginPath(); g.ellipse(x + z * .04, y + z * .08, r * 1.1, r * 1.05, 0, 0, 7); g.fill();
    g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.fillStyle = p.pj ? "#a3283f" : TFOND[p.ty] || "#7c2f45"; g.fillRect(x - r, y - r, r * 2, r * 2); if (p.s[0]) { g.translate(x, y); g.rotate(1.4); g.translate(-x, -y); }
    const im = p.im && this.photo(p.im); if (im) { g.imageSmoothingEnabled = true; const s = Math.max(r * 2 / im.naturalWidth, r * 2 / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s; g.drawImage(im, x - w / 2, y - r - (h - r * 2) * .2, w, h); } else this.picto(p.pi, x, y, r * 1.5, "#fff"); g.restore();
    if (ko || (this.P.on && !p.cur)) { g.fillStyle = ko ? "#000a" : "#0000006e"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    /* santé : quatre crans */
    const e = Math.max(3, z * .085); for (let i = 0; i < 4; i++) { g.strokeStyle = "#0b0507"; g.lineWidth = e + 3; g.beginPath(); g.arc(x, y, r + e / 2, -Math.PI / 2 + i * Math.PI / 2, -Math.PI / 2 + (i + 1) * Math.PI / 2); g.stroke(); } for (let i = 0; i < 4; i++) { g.strokeStyle = i < p.e ? COUL[p.e] : "#4a4048"; g.lineWidth = e; g.beginPath(); g.arc(x, y, r + e / 2, -Math.PI / 2 + i * Math.PI / 2 + .09, -Math.PI / 2 + (i + 1) * Math.PI / 2 - .09); g.stroke(); }
    if (ko) this.picto("SkullCrossedBones", x, y, r * 1.2, "#fff");
    const q = Math.max(13, Math.min(34, z * .3)), pos = [[-.86, -.72], [0, -1.12], [.86, -.72], [-1.06, .12], [1.06, .12]], s = SIGNES.map((v, i) => p.s[i] ? v[1] : "").filter(Boolean); s.slice(0, 5).forEach((n, i) => { const u = x + pos[i][0] * r, v = y + pos[i][1] * r; g.fillStyle = "#12080c"; g.beginPath(); g.arc(u, v, q / 2 + 1.5, 0, 7); g.fill(); g.fillStyle = "#93c5ff"; g.beginPath(); g.arc(u, v, q / 2, 0, 7); g.fill(); this.picto(n, u, v, q * .78, "#0b1530"); });
    if (p.arme && z > 26) { const u = x + r * .8, v = y + r * .8; g.fillStyle = "#c08a45"; g.beginPath(); g.arc(u, v, q / 2 + 1.5, 0, 7); g.fill(); g.fillStyle = "#2c1a12"; g.beginPath(); g.arc(u, v, q / 2, 0, 7); g.fill(); this.picto(p.arme, u, v, q * .8, "#ffe0a0"); }
    if (z > 34 && x > 0 && x < this.W) this.texte(p.n.length > 13 ? p.n.slice(0, 12) + "…" : p.n, x, y + r + e + Math.max(8, z * .13), Math.max(12, Math.min(20, z * .22)), "#fff2dc", "#12080cd0"); g.restore();
  },

  /* ---------- Doigts et souris ---------- */
  caseDe(x, y) { return [Math.floor((x - this.ox) / this.z), Math.floor((y - this.oy) / this.z)]; },
  touche(x, y) { return [...(this.P?.l || [])].reverse().sort((a, b) => a.t - b.t).find(p => { const c = this.ox + (p.pos[0] + p.t / 2) * this.z, d = this.oy + (p.pos[1] + p.t / 2) * this.z; return Math.hypot(x - c, y - d) < Math.max(20, p.t * this.z * .52); }); },
  bas(v) {
    this.cv.setPointerCapture?.(v.pointerId); const x = v.offsetX, y = v.offsetY; this.doigts.set(v.pointerId, [x, y]); if (this.mode === "projo") this.montrerBarre();
    if (this.doigts.size === 2) { if (this.trait_) this.annuler(1); this.trait_ = null; this.pris = null; this.mes = null; const [a, b] = [...this.doigts.values()]; this.pin = [Math.hypot(a[0] - b[0], a[1] - b[1]), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; return; } if (this.doigts.size > 2) return; this.dep = [x, y]; this.gl = 0;
    if (this.mode === "dessin" && this.peutDes()) { this.memo(); this.trait_ = [x, y]; this.poser(x, y); return; }
    if (this.mode === "mesure") { const c = this.caseDe(x, y); this.mes = [c, c]; return this.vite(); }
    const p = this.mode === "projo" ? (this.op.pions ? this.touche(x, y) : null) : this.touche(x, y); if (p) this.pris = { id: p.id, p, v: null };
  },
  bouge(v) {
    if (!this.doigts.has(v.pointerId)) return; const x = v.offsetX, y = v.offsetY, av = this.doigts.get(v.pointerId); this.doigts.set(v.pointerId, [x, y]);
    if (this.pin && this.doigts.size >= 2) { const [a, b] = [...this.doigts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; this.ox += mx - this.pin[1]; this.oy += my - this.pin[2]; this.zoom(d / (this.pin[0] || 1), mx, my); this.pin = [d, mx, my]; return; }
    if (this.dep && Math.hypot(x - this.dep[0], y - this.dep[1]) > 7) this.gl = 1;
    if (this.trait_) { const [a, b] = this.trait_, n = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / (this.z / 3))); for (let i = 1; i <= n; i++) this.poser(a + (x - a) * i / n, b + (y - b) * i / n); this.trait_ = [x, y]; return; }
    if (this.mode === "mesure" && this.mes) { this.mes = [this.mes[0], this.caseDe(x, y)]; return this.vite(); }
    if (this.pris) { if (this.gl && this.droit(this.pris.p)) { this.pris.v = [x, y]; const c = this.cible(this.pris.p, x, y); this.mes = [this.pris.p.pos, c]; this.vite(); } return; }
    if (this.gl) { this.ox += x - av[0]; this.oy += y - av[1]; this.vite(); }
  },
  cible(p, x, y) { const c = this.caseDe(x - (p.t - 1) * this.z / 2, y - (p.t - 1) * this.z / 2); return [cl01(c[0], 0, this.w - p.t), cl01(c[1], 0, this.h - p.t)]; },
  droit(p) { return p.pj || estMJ(); },
  haut(v, n) {
    this.doigts.delete(v.pointerId); if (this.doigts.size < 2) this.pin = null; if (this.doigts.size) return; if (this.trait_) { this.trait_ = null; this.vider(); this.barre(); }
    const p = this.pris; this.pris = null; if (this.mode !== "mesure") this.mes = null; this.vite(); if (!p || n === "pointercancel") return;
    if (!this.gl) { if (this.mode !== "projo") ACT.ouvrir("pion", p.id); return; } if (!p.v) return dire("Seul le MJ déplace les ennemis."); this.deplacer(p.p, this.cible(p.p, ...p.v));
  },
  deplacer(p, c) {
    const n = Math.max(Math.abs(c[0] - p.pos[0]), Math.abs(c[1] - p.pos[1])); if (!n) return;
    if (p.pj) { const q = D(p.id), f = { pos: c }; if (p.cur) f.tr = { ...q.tr, m: Math.min(99, q.tr.m + n * 1.5) }; M(p.id, f); if (p.cur) filPj(p.id, "mvt", { v: f.tr.m }); } else setCb(p.cb, { po: c }); this.vite();
  },

  /* ---------- Pinceau ---------- */
  memo() { this.pile.push([this.T.map(l => l.join("")), this.O.map(l => l.join("")), this.sol]); if (this.pile.length > 25) this.pile.shift(); },
  annuler(muet) { const m = this.pile.pop(); if (!m) return; m[0].forEach((l, y) => { if (this.T[y] && this.T[y].join("") !== l) { this.T[y] = l.split(""); this.sale.add("t" + y); } }); m[1].forEach((l, y) => { if (this.O[y] && this.O[y].join("") !== l) { this.O[y] = l.split(""); this.sale.add("o" + y); } }); if (m[2] !== this.sol) { this.sol = m[2]; this.sale.add("sol"); } this.peindre(0, 0, this.w * PX, this.h * PX); this.vider(); if (!muet) this.barre(); this.vite(); },
  poser(x, y) {
    if (this.ob) { const [a, b] = this.caseDe(x, y); if (a < 0 || b < 0 || a >= this.w || b >= this.h || this.O[b][a] === this.ob) return; const gros = this.ob === "A" || this.ob === "P"; if (gros && this.gl && [[-1, 0], [1, 0], [0, -1], [0, 1]].some(([u, v]) => this.O[b + v]?.[a + u] === this.ob)) return; this.O[b][a] = this.ob; this.sale.add("o" + b); this.plus(); return this.vite(); }
    const c = (x - this.ox) / this.z * 2, d = (y - this.oy) / this.z * 2, r = [.5, 1, 2, 3][this.ta], k = this.ou; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (let v = Math.floor(d - r); v <= d + r; v++) for (let u = Math.floor(c - r); u <= c + r; u++) { if (u < 0 || v < 0 || u >= this.w * 2 || v >= this.h * 2 || (r > .5 ? Math.hypot(u + .5 - c, v + .5 - d) > r + .15 : u !== Math.floor(c) || v !== Math.floor(d))) continue; if (k === ".") { const o = this.O[v >> 1]; if (o[u >> 1] !== ".") { o[u >> 1] = "."; this.sale.add("o" + (v >> 1)); } } if (this.T[v][u] === k) continue; this.T[v][u] = k; this.sale.add("t" + v); x0 = Math.min(x0, u); y0 = Math.min(y0, v); x1 = Math.max(x1, u); y1 = Math.max(y1, v); }
    if (x1 >= 0) this.peindre(x0 * TX, y0 * TX, (x1 + 1) * TX, (y1 + 1) * TX); this.plus(); this.vite();
  },
  plus() { if (!this.tm) this.tm = setTimeout(() => this.vider(), 400); },
  vider() { clearTimeout(this.tm); this.tm = 0; if (!this.sale.size) return; this.assure(); const f = {}; for (const k of this.sale) f[k] = k === "sol" ? this.sol : (k[0] === "t" ? this.T : this.O)[+k.slice(1)]?.join("").replace(/\.+$/, "") ?? ""; this.sale.clear(); M(PL(), f); },
  remplir(s, tout) { this.memo(); this.sol = s; this.sale.add("sol"); if (tout) { this.T.forEach((l, y) => { l.fill("."); this.sale.add("t" + y); }); this.O.forEach((l, y) => { l.fill("."); this.sale.add("o" + y); }); } this.peindre(0, 0, this.w * PX, this.h * PX); this.vider(); this.vite(); },
  /* Décors tirés au hasard, à retoucher ensuite */
  decor(k) {
    const S = { foret: "h", plaine: "h", donjon: "p", grotte: "t", taverne: "b", neige: "n", desert: "s", marais: "h", volcan: "t" }[k]; this.remplir(S, 1); const w = this.w, h = this.h, R = n => Math.random() * n, T = this.T, O = this.O;
    const tache = (x, y, r, c) => { for (let v = Math.floor(y - r); v <= y + r; v++) for (let u = Math.floor(x - r); u <= x + r; u++) if (T[v]?.[u] && Math.hypot(u - x, v - y) < r * (.8 + br_(u, v) * .3)) T[v][u] = c; }, riv = (c, r) => { let y = h * (.5 + R(1)), a = R(6); for (let x = -1; x < w * 2 + 1; x += .5) { y += Math.sin(x * .16 + a) * .32; tache(x, y, r, c); } }, sem = (o, n, sauf = "eluf") => { for (let i = 0; i < n; i++) { const x = R(w) | 0, y = R(h) | 0; if (O[y][x] === "." && !sauf.includes(T[y * 2][x * 2]) && x > 2 && x < w - 3) O[y][x] = o; } }, mur = (x, y, l, H) => { for (let v = y * 2; v < (y + H) * 2; v++) for (let u = x * 2; u < (x + l) * 2; u++) if (T[v]?.[u]) T[v][u] = "m"; }, cadre = () => { mur(0, 0, w, 1); mur(0, h - 1, w, 1); mur(0, 0, 1, h); mur(w - 1, 0, 1, h); };
    if (k === "foret") { riv("t", 2); if (R(1) > .3) riv("e", 2.2); sem("A", w * h / 13); sem("B", 9); sem("R", 4); } if (k === "plaine") { riv("t", 1.6); tache(R(w * 2), R(h * 2), 4, "e"); sem("B", 7); sem("R", 5); sem("A", 4); }
    if (k === "neige") { tache(w, h, 5, "g"); sem("P", w * h / 16, "g"); sem("R", 5, "g"); tache(R(w * 2), R(h * 2), 3, "g"); } if (k === "desert") { tache(R(w * 2), R(h * 2), 3.5, "c"); tache(R(w * 2), R(h * 2), 3, "e"); sem("R", 9); }
    if (k === "marais") { for (let i = 0; i < 5; i++) tache(R(w * 2), R(h * 2), 3 + R(3), i % 2 ? "o" : "e"); tache(R(w * 2), R(h * 2), 3, "r"); sem("B", 8); sem("A", 6); } if (k === "volcan") { riv("l", 2.4); tache(R(w * 2), R(h * 2), 3, "l"); for (let i = 0; i < 4; i++) tache(R(w * 2), R(h * 2), 2.5, "c"); sem("R", 8); tache(R(w * 2), R(h * 2), 1.6, "f"); }
    if (k === "grotte") { for (let x = 0; x < w * 2; x += 2) { tache(x, 0, 2 + R(2.6), "m"); tache(x, h * 2, 2 + R(2.6), "m"); } for (let y = 0; y < h * 2; y += 2) { tache(0, y, 2 + R(2), "m"); tache(w * 2, y, 2 + R(2), "m"); } for (let i = 0; i < 3; i++) tache(6 + R(w * 2 - 12), 6 + R(h * 2 - 12), 2.4, i ? "c" : "e"); tache(8 + R(w * 2 - 16), 8 + R(h * 2 - 16), 2.2, "u"); sem("R", 6, "elufm"); }
    if (k === "donjon") { cadre(); const x = Math.round(w * (.35 + R(.3))), y = Math.round(h * (.35 + R(.3))); mur(x, 1, 1, h - 2); mur(x + 1, y, w - x - 2, 1); const pa = (a, b) => { for (const v of [0, 1]) for (const u of [0, 1]) T[b * 2 + v][a * 2 + u] = "."; O[b][a] = "D"; }; pa(x, 2 + R(h - 5) | 0); pa(x + 2 + R(w - x - 4) | 0, y); sem("S", 4, "mu"); sem("K", 1, "mu"); sem("C", 3, "mu"); O.forEach((l, b) => l.forEach((o, a) => { if ("SKC".includes(o) && T[b * 2][a * 2] === "m") l[a] = "."; })); }
    if (k === "taverne") { cadre(); for (let y = 3; y < h - 2; y += 3) for (let x = 3; x < w - 5; x += 4) O[y][x] = "T"; O[1][w >> 1] = "F"; for (let y = 2; y < 6; y++) O[y][w - 3] = "C"; for (const v of [0, 1]) for (const u of [0, 1]) T[(h - 1) * 2 + v][(w >> 1) * 2 + u] = "."; O[h - 1][w >> 1] = "D"; }
    T.forEach((_, y) => this.sale.add("t" + y)); O.forEach((_, y) => this.sale.add("o" + y)); this.peindre(0, 0, w * PX, h * PX); this.vider(); this.vite();
  },

  /* ---------- Boutons ---------- */
  maj() { if (!this.ouvert) return; this.lire(); this.P = pionsPlan(this.mode === "projo"); this.ui(); this.vite(); },
  ui() {
    const e = this.el, P = this.P = pionsPlan(this.mode === "projo"), pr = this.mode === "projo", cur = P.l.find(x => x.cur), me = !estMJ() && moi(), ma = cur && me && cur.id === me.id; e.className = (pr ? "projo" + (this.op.tour ? " tourne" : "") : this.mode) + (pr && e.classList.contains("voir") ? " voir" : ""); const h = pr ? "" : `<button class="bt s" data-do="planf">${ic("x")}<span>Fermer</span></button><b class="pl-t">${P.on ? (ma ? "À toi de jouer !" : cur ? X("Tour de ", "Turn: ") + esc(cur.n) : "Round " + P.rd) : "Plateau"}</b>${P.on && estMJ() ? btn("Tour suivant", "suiv", "s pl") : ma ? btn("Fin de mon tour", "fin|" + me.id, "s pl") : ""}`; const H = e.querySelector(".pl-h"); if (H.dataset.h !== h) { H.dataset.h = h; H.innerHTML = h; traduire(H); }
    const g = l => l.length ? l.map(p => `<div class="fic ${p.cur ? "cur" : ""} ${p.e ? "" : "ko"}"><span class="vg t-${p.pj ? "pj" : p.ty || "s"}">${p.im ? `<img src="${p.im}" alt="">` : pic(p.pi)}</span><div><b data-nt="1">${esc(p.n)}</b><span class="crs" style="--k:${COUL[p.e]}">${[0, 1, 2, 3].map(i => `<i class="${i < p.e ? "o" : ""}"></i>`).join("")}</span>${sante(p.e)}<span class="sgn">${SIGNES.map(([n, i], j) => p.s[j] ? `<i title="${n}">${pic(i)}</i>` : "").join("")}${p.plus.map(x => `<small>${esc(x)}</small>`).join("")}</span></div></div>`).join("") : ""; const pan = pr && this.op.bords; for (const [s, v] of [[".pl-g", 1], [".pl-d", 0]]) { const x = e.querySelector(s); x.hidden = !pan; if (pan) { const t = g(P.l.filter(p => !!p.pj === !!v)); if (x.dataset.h !== t) { x.dataset.h = t; x.innerHTML = t; traduire(x); } x.style.width = this.marges()[0] + "px"; } }
    this.barre();
  },
  barre() {
    const f = this.el.querySelector(".pl-b"), m = this.mode, d = this.peutDes(), o = this.op; let h;
    if (m === "projo") h = `<div class="pl-o">${btn("Quitter", "planm|bouger", "s p")}${btn(document.fullscreenElement ? "Réduire" : "Plein écran", "planpe", "s")}<button class="tg" aria-pressed="${!!o.pions}" data-do="plano|pions">Pions</button><button class="tg" aria-pressed="${!!o.bords}" data-do="plano|bords">Résumé des persos</button><button class="tg" aria-pressed="${!!o.tour}" data-do="plano|tour">Tourner vers les côtés</button><button class="tg" aria-pressed="${!!o.grille}" data-do="plano|grille">Quadrillage</button><span class="pl-c"><span>Taille d'une case</span>${btn("\u2212", "planc|-1", "s", 'aria-label="Cases plus petites"')}<b data-nt="1">${Math.round(this.z)}</b>${btn("+", "planc|1", "s", 'aria-label="Cases plus grandes"')}${btn("Ajuster", "planc|0", "s gh")}</span><small>Pose une figurine et règle la taille jusqu'à ce que son socle remplisse une case.</small></div>`;
    else {
      const on = `<div class="pl-m">${[["bouger", "Bouger", "Wingfoot"], ...(d ? [["dessin", "Dessiner", "Quill"]] : []), ["mesure", "Mesurer", "Compass"]].map(([k, n, i]) => `<button aria-pressed="${m === k}" data-do="planm|${k}">${pic(i)}<span>${n}</span></button>`).join("")}<button data-do="plancad">${pic("Resize")}<span>${this.z < 34 ? "Approcher" : "Voir tout"}</span></button><button data-do="planm|projo">${pic("LightProjector")}<span>Projeter</span></button><button data-do="ouvrir|des">${ic("de")}<span>Dés</span></button></div>`;
      h = m === "dessin" ? `<div class="pl-p"><div class="pl-r">${btn("Décors", "ouvrir|decors", "s v")}${btn("Défaire", "plana", "s", this.pile.length ? "" : "disabled")}<button class="tg" aria-pressed="${this.ou === "." && !this.ob}" data-do="plans|.">Gomme</button><span class="sg">${["½", "1", "2", "3"].map((t, i) => `<button aria-pressed="${this.ta === i}" data-do="plant|${i}" aria-label="Pinceau de ${t} case">${t}</button>`).join("")}</span></div><div class="sw">${Object.entries(SOLS).map(([k, v]) => `<button aria-pressed="${this.ou === k && !this.ob}" data-do="plans|${k}"><i style="background:linear-gradient(135deg,${v[1][3]},${v[1][2]} 35%,${v[1][1]} 70%,${v[1][0]})"></i><span>${v[0]}</span></button>`).join("")}</div><div class="sw">${Object.entries(OBJS).map(([k, n]) => `<button aria-pressed="${this.ob === k}" data-do="planb|${k}"><i class="ob">${pic({ A: "OakLeaf", P: "PineTree", B: "BerriesBowl", R: "StonePile", C: "LockedChest", T: "Meal", D: "Doorway", K: "OpenTreasureChest", S: "StoneTower", F: "Campfire" }[k])}</i><span>${n}</span></button>`).join("")}</div></div>${on}` : on;
    }
    if (f.dataset.h !== h) { const y = [...f.querySelectorAll(".sw")].map(x => x.scrollLeft); f.dataset.h = h; f.innerHTML = h; traduire(f); f.querySelectorAll(".sw").forEach((x, i) => x.scrollLeft = y[i] || 0); }
  },
  montrerBarre() { this.el.classList.add("voir"); clearTimeout(this.tb); this.tb = setTimeout(() => this.el.classList.remove("voir"), 6000); }
};
const X_ = n => X(n > 1 ? "cases" : "case", n > 1 ? "squares" : "square");

SH.pion = id => {
  const p = pionsPlan().l.find(x => x.id === id); if (!p) return ["", ""]; const q = p.pj && D(id), moiMj = estMJ() || (q && id === moiId()), tg = (n, on, d) => `<button class="tg" aria-pressed="${!!on}" data-do="${d}">${pic(SIGNES.find(x => x[0] === n)[1])}<span>${n}</span></button>`;
  return [p.n, `<div class="et">${sante(p.e)}${p.arme ? `<span class="tg">${pic(p.arme)}<span>${esc(armePr(q).n)}</span></span>` : ""}${p.plus.map(x => `<span class="tg r">${esc(x)}</span>`).join("")}</div>
  ${moiMj ? `<div><h3>États visibles sur le plateau</h3><div class="et" style="margin-top:8px">${q ? tg("À terre", p.s[0], `etat|${id}|À terre`) + tg("Entravé", p.s[1], `etat|${id}|Entravé`) + tg("Se tient prêt", p.s[2], `pflag|${id}|pret`) + tg("Furtif", p.s[4], `pflag|${id}|furt`) : SIGNES.map(([n], j) => tg(n, p.s[j], `cbtetat|${p.cb}|${n}`)).join("")}</div>${q?.conc ? `<p class="mu" style="margin-top:8px">Concentré : ${esc(q.conc)}</p>` : ""}</div>` : p.s.some(Boolean) ? `<div class="et">${SIGNES.map(([n, i], j) => p.s[j] ? `<span class="tg c">${pic(i)}<span>${n}</span></span>` : "").join("")}</div>` : ""}
  <div class="rg">${q ? btn("Dégâts, soins", "ouvrir|pv|" + id, "p") + btn("Voir la fiche", `ouvrir|${estMJ() && p.cb ? "cbt|" + p.cb : "autre|" + id}`) : estMJ() ? btn("Points de vie", "ouvrir|pvcbt|" + p.cb, "p") + btn("Voir la fiche", "ouvrir|cbt|" + p.cb) : ""}</div>`];
};
SH.decors = () => { const d = Plan.doc(); return ["Décors et réglages", `<div><h3>Décor tout fait</h3><p class="mu">Tiré au hasard, à retoucher ensuite. Il remplace le terrain actuel, « Défaire » le fait revenir.</p><div class="tuis pt2" style="margin-top:8px">${Object.entries(DECORS).map(([k, n]) => `<button class="tui" data-do="pland|${k}">${pic({ foret: "OakLeaf", plaine: "SunCloud", donjon: "Castle", grotte: "StonePile", taverne: "BeerStein", neige: "Snowman", desert: "Desert", marais: "Frog", volcan: "BurningMeteor" }[k])}<b>${n}</b></button>`).join("")}</div></div>
  <div><h3>Sol de base</h3><div class="et" style="margin-top:8px">${Object.entries(SOLS).map(([k, v]) => `<button class="tg" aria-pressed="${Plan.sol === k}" data-do="planfond|${k}">${v[0]}</button>`).join("")}</div></div>
  <div><h3>Taille du terrain</h3><div class="g2" style="margin-top:8px">${[["w", "Largeur", PMAX[0]], ["h", "Hauteur", PMAX[1]]].map(([k, n, m]) => `<div><p class="mu">${n}</p><div class="qte" style="grid-template-columns:48px 1fr 48px">${btn("\u2212", `plantl|${k}|-2`, "s")}<b class="an" style="font-size:30px">${d[k]}</b>${btn("+", `plantl|${k}|2`, "s")}</div></div>`).join("")}</div><p class="mu" style="margin-top:6px">En cases de 1,5 m.</p></div>
  <label class="ck"><input type="checkbox" data-do="plano|grille" ${Plan.op.grille ? "checked" : ""}> Quadrillage</label>${estMJ() ? `<label class="ck"><input type="checkbox" data-do="plandes" ${d.des ? "checked" : ""}> Les joueurs peuvent dessiner</label>` : ""}${btn("Tout effacer", "planvide", "d")}`]; };
const garderOp = () => { Store.s.opt.projo = Plan.op; Store.sauver(); };
const ACT_PLAN = {
  plan(m) { UI.sh = null; UI.pile = []; rendre(); Plan.ouvrir(m === "projo"); if (m === "projo") Plan.montrerBarre(); }, planf() { Plan.fermer(); },
  planm(m) { const p = Plan.mode === "projo" || m === "projo"; Plan.vider(); Plan.mode = m; Plan.mes = null; if (m === "projo") Plan.montrerBarre(); else if (document.fullscreenElement) document.exitFullscreen?.(); if (p) Plan.cadrer(); Plan.ui(); Plan.vite(); },
  plans(k) { Plan.ou = k; Plan.ob = ""; Plan.barre(); }, planb(k) { Plan.ob = k; Plan.barre(); }, plant(i) { Plan.ta = +i; Plan.barre(); }, plana() { Plan.annuler(); },
  pland(k) { Plan.assure(); Plan.decor(k); ACT.fermer(); Plan.ui(); }, planfond(k) { Plan.assure(); Plan.remplir(k); rendre(); }, planvide() { Plan.assure(); Plan.remplir(Plan.sol, 1); ACT.fermer(); Plan.ui(); },
  plantl(k, n) { Plan.assure(); Plan.vider(); const d = Plan.doc(), v = cl01(d[k] + +n, 8, k === "w" ? PMAX[0] : PMAX[1]); M(PL(), { [k]: v }); Plan.pile = []; Plan.lire(true); Plan.ajuster(); rendre(); },
  plandes() { Plan.assure(); M(PL(), { des: !Plan.doc().des }); },
  plano(k) { Plan.op[k] = Plan.op[k] ? 0 : 1; garderOp(); if (k === "bords") Plan.ajuster(); Plan.ui(); if (Plan.mode === "projo") Plan.montrerBarre(); Plan.vite(); },
  plancad() { Plan.cadrer(Plan.z >= 34); Plan.barre(); },
  planc(n) { const c = [Plan.W / 2, Plan.H / 2]; if (n === "0") { Plan.op.z = 0; Plan.ajuster(); } else { Plan.zoom((Plan.z + +n) / Plan.z, ...c); Plan.op.z = Plan.z; } garderOp(); Plan.barre(); Plan.montrerBarre(); },
  planpe() { const f = document.fullscreenElement; Promise.resolve(f ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()).catch(() => dire("Le plein écran est bloqué ici.")).then(() => setTimeout(() => { Plan.taille(); Plan.ajuster(); Plan.barre(); }, 250)); Plan.montrerBarre(); },
  pflag(i, k) { M(i, { [k]: !D(i)[k] }); }
};
