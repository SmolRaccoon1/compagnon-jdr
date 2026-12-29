"use strict";
/* Photos : import, recadrage tactile, miniature la plus légère possible sans perte visible, styles communs à la table */
const TAILLE = 420, MAX_IMG = 90000, NETTETE = .965;
const WEBP = (() => { let r; return () => r ??= document.createElement("canvas").toDataURL("image/webp").startsWith("data:image/webp"); })();
const chargerIm = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });
const toile = (n, im) => { const c = document.createElement("canvas"); c.width = c.height = n; const g = c.getContext("2d", { willReadFrequently: true }); if (im) { g.imageSmoothingQuality = "high"; g.drawImage(im, 0, 0, n, n); } return [c, g]; };
const lumi = d => { const l = new Float32Array(d.length / 4); for (let i = 0, j = 0; j < l.length; i += 4) l[j++] = d[i] * .299 + d[i + 1] * .587 + d[i + 2] * .114; return l; };
/* Ressemblance structurelle (SSIM) entre deux images, par blocs de 7 : 1 = identiques */
function ssim(a, b, n) {
  let t = 0, q = 0; for (let y = 0; y + 7 <= n; y += 5) for (let x = 0; x + 7 <= n; x += 5) { let sa = 0, sb = 0, aa = 0, bb = 0, ab = 0; for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) { const k = (y + j) * n + x + i, u = a[k], v = b[k]; sa += u; sb += v; aa += u * u; bb += v * v; ab += u * v; } const ma = sa / 49, mb = sb / 49, va = aa / 49 - ma * ma, vb = bb / 49 - mb * mb, co = ab / 49 - ma * mb; t += ((2 * ma * mb + 6.5) * (2 * co + 58.5)) / ((ma * ma + mb * mb + 6.5) * (va + vb + 58.5)); q++; }
  return t / q;
}
/* Cherche la plus petite taille qui garde la même netteté à l'œil */
async function comprimerPhoto(c) {
  const n = c.width, ty = WEBP() ? "image/webp" : "image/jpeg", ref = lumi(c.getContext("2d").getImageData(0, 0, n, n).data); let a = .3, b = .92, bon = "";
  for (let k = 0; k < 6; k++) { const q = (a + b) / 2, d = c.toDataURL(ty, q); let s = 1; try { const [, g] = toile(n, await chargerIm(d)); s = ssim(ref, lumi(g.getImageData(0, 0, n, n).data), n); } catch {} if (s >= NETTETE || (d.length > MAX_IMG)) { if (s >= NETTETE || !bon) bon = d; b = q; } else a = q; }
  bon ||= c.toDataURL(ty, .92); for (let q = .8; bon.length > MAX_IMG && q > .3; q -= .1) bon = c.toDataURL(ty, q); return bon;
}
/* Photos des anciennes versions, encore en JPEG lourd */
const aAlleger = () => WEBP() ? Object.values(Store.s.docs).filter(d => d.t === "img" && !d.f.del?.[0] && /^data:image\/(jpeg|png)/.test(d.f.d?.[0] || "") && d.f.d[0].length > 26000 && (d.m || Store.s.tables[d.c]?.role === "mj")) : [];
async function allegerPhotos() {
  let g = 0; for (const d of aAlleger()) try { const v = d.f.d[0], [c] = toile(TAILLE, await chargerIm(v)), x = await comprimerPhoto(c); if (x.length < v.length * .85) { M(d.id, { d: x }); g += v.length - x.length; } } catch {}
  return g;
}

/* ---------- Style des portraits : le même traitement pour tous, choisi par le MJ ---------- */
const STYLES = [["", "Photo", "Sans retouche"], ["peinture", "Peinture", "Touches de pinceau, tons chauds"], ["pixel", "Pixel", "Grands pixels, palette commune"], ["encre", "Encre", "Quatre tons, contours noirs"], ["gravure", "Gravure", "Traits fins sur parchemin"]];
const styleTable = () => { const s = D(TB())?.sty; return s && STYLES.some(x => x[0] === s) ? s : ""; };
const PALETTE = ["12080c", "2a141b", "4a1d2c", "7a2338", "b0344c", "e0605f", "f4a07a", "3a2618", "5f3a22", "8a5a35", "b98452", "dcae7c", "f1d3a6", "fff0d2", "22303a", "3b5563", "64879a", "a3c3cc", "123a40", "1b6a6a", "45a08c", "2b3a1c", "5a7030", "9aa84c", "f0c04a", "b9791c", "2a2f5c", "4a5fa8", "86a3e0", "5b3a72", "9a6bb4", "8a8088", "c9bfbd"].map(h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)));
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const borne = v => v < 0 ? 0 : v > 255 ? 255 : v;
/* Même exposition et même vivacité pour toutes les photos, avant le style */
function egaliser(d, vif = 1.08) {
  const l = lumi(d), h = new Uint32Array(256); let sat = 0; for (let i = 0, j = 0; i < d.length; i += 4) { h[l[j++] | 0]++; sat += Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]); }
  const n = l.length; let a = 0, b = 255, s = 0; for (let v = 0; v < 256; v++) { s += h[v]; if (s > n * .015) { a = v; break; } } s = 0; for (let v = 255; v >= 0; v--) { s += h[v]; if (s > n * .015) { b = v; break; } }
  const k = Math.min(2.2, 235 / Math.max(40, b - a)); let m = 0; for (const v of l) m += borne((v - a) * k + 10); m /= n; const ga = Math.min(1.35, Math.max(.75, Math.log(112 / 255) / Math.log(Math.max(20, Math.min(235, m)) / 255))), lut = new Float32Array(256); for (let v = 0; v < 256; v++) lut[v] = 255 * Math.pow(borne((v - a) * k + 10) / 255, ga);
  const t = Math.min(1.7, Math.max(.6, 52 * vif / Math.max(8, sat / n * k))); for (let i = 0; i < d.length; i += 4) { const r = lut[d[i]], g = lut[d[i + 1]], u = lut[d[i + 2]], y = r * .299 + g * .587 + u * .114; d[i] = borne(y + (r - y) * t); d[i + 1] = borne(y + (g - y) * t); d[i + 2] = borne(y + (u - y) * t); }
}
/* Filtre de Kuwahara : chaque point prend la moyenne du quart de voisinage le plus uni, comme une touche de pinceau */
function pinceau(d, n, r) {
  const w = n + 1, S = [0, 1, 2, 3, 4].map(() => new Float64Array(w * w)), l = lumi(d);
  for (let y = 0; y < n; y++) { const t = [0, 0, 0, 0, 0]; for (let x = 0; x < n; x++) { const k = y * n + x, i = k * 4, v = l[k], o = (y + 1) * w + x + 1; t[0] += d[i]; t[1] += d[i + 1]; t[2] += d[i + 2]; t[3] += v; t[4] += v * v; for (let c = 0; c < 5; c++) S[c][o] = S[c][o - w] + t[c]; } }
  const o = new Uint8ClampedArray(d.length), bo = (s, x0, y0, x1, y1) => s[y1 * w + x1] - s[y0 * w + x1] - s[y1 * w + x0] + s[y0 * w + x0];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let mv = 1e9, X0 = 0, Y0 = 0, X1 = 0, Y1 = 0, N = 1; for (let q = 0; q < 4; q++) { const x0 = Math.max(0, q & 1 ? x : x - r), y0 = Math.max(0, q & 2 ? y : y - r), x1 = Math.min(n, (q & 1 ? x + r : x) + 1), y1 = Math.min(n, (q & 2 ? y + r : y) + 1), c = (x1 - x0) * (y1 - y0), m = bo(S[3], x0, y0, x1, y1) / c, v = bo(S[4], x0, y0, x1, y1) / c - m * m; if (v < mv) { mv = v; X0 = x0; Y0 = y0; X1 = x1; Y1 = y1; N = c; } }
    const i = (y * n + x) * 4; for (let c = 0; c < 3; c++) o[i + c] = bo(S[c], X0, Y0, X1, Y1) / N; o[i + 3] = 255;
  } d.set(o);
}
const contours = (l, n) => { const e = new Float32Array(n * n); for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) { const k = y * n + x, a = l[k - n - 1], b = l[k - n], c = l[k - n + 1], f = l[k - 1], g = l[k + 1], h = l[k + n - 1], i = l[k + n], j = l[k + n + 1]; e[k] = Math.hypot(c + 2 * g + j - a - 2 * f - h, h + 2 * i + j - a - 2 * b - c); } return e; };
function styliser(im, s) {
  const n = s === "pixel" ? 84 : TAILLE, [c, g] = toile(n, im), I = g.getImageData(0, 0, n, n), d = I.data; egaliser(d, s === "pixel" ? 1.25 : 1.08);
  if (s === "peinture") {
    pinceau(d, n, 5); pinceau(d, n, 3); const l = lumi(d), e = contours(l, n);
    for (let y = 0, k = 0; y < n; y++) for (let x = 0; x < n; x++, k++) { const i = k * 4, v = l[k] / 255, o = Math.min(.3, e[k] / 1500), q = 1 - .5 * Math.max(0, Math.hypot(x / n - .5, y / n - .46) - .32) - o; d[i] = borne((d[i] * .9 + (46 + 209 * v) * .1 + 5) * q); d[i + 1] = borne((d[i + 1] * .9 + (22 + 214 * v) * .1) * q); d[i + 2] = borne((d[i + 2] * .88 + (34 + 160 * v) * .12) * q); }
  } else if (s === "pixel") {
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, t = (BAYER[(y & 3) * 4 + (x & 3)] / 16 - .47) * 20, r = d[i] + t, v = d[i + 1] + t, u = d[i + 2] + t; let m = 1e9, p; for (const q of PALETTE) { const a = r - q[0], b = v - q[1], f = u - q[2], z = a * a * .9 + b * b * 1.7 + f * f * .8; if (z < m) { m = z; p = q; } } d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; }
    g.putImageData(I, 0, 0); const [C, G] = toile(TAILLE); G.imageSmoothingEnabled = false; G.drawImage(c, 0, 0, TAILLE, TAILLE); return C.toDataURL("image/png");
  } else {
    pinceau(d, n, s === "encre" ? 4 : 2); const l = lumi(d), e = contours(l, n), T4 = [[24, 12, 18], [112, 32, 52], [214, 146, 92], [246, 232, 204]];
    for (let y = 0, k = 0; y < n; y++) for (let x = 0; x < n; x++, k++) {
      const i = k * 4, v = l[k]; let p;
      if (s === "encre") p = e[k] > 190 ? T4[0] : T4[v < 58 ? 0 : v < 112 ? 1 : v < 172 ? 2 : 3];
      else { const o = Math.sin((y + Math.sin(x * .021 + v * .012) * 9) * 1.26) * 62, z = v < 92 ? Math.sin((x + y) * .9) * 40 : 0, q = Math.min(1, Math.max(0, (v + o + z - 96) / 44 + .5)) * (e[k] > 230 ? .25 : 1); p = [40 + 204 * q, 24 + 204 * q, 18 + 170 * q]; }
      d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2];
    }
  }
  g.putImageData(I, 0, 0); return c.toDataURL(WEBP() ? "image/webp" : "image/jpeg", .86);
}
/* Rendus gardés en mémoire vive, calculés un par un sans bloquer l'écran */
const Style = {
  m: new Map(), file: new Map(), en: false,
  cle: (id, d, s) => s + id + d.length + d.slice(-32),
  de(id, d, s) { const k = this.cle(id, d, s), r = this.m.get(k); if (r) return r; if (!this.file.has(k)) this.file.set(k, [d, s]); this.go(); return d; },
  async go() { if (this.en) return; this.en = true; let n = 0; while (this.file.size) { const [k, [d, s]] = this.file.entries().next().value; await new Promise(r => setTimeout(r, 4)); try { this.m.set(k, styliser(await chargerIm(d), s)); } catch { this.m.set(k, d); } this.file.delete(k); if (this.m.size > 300) this.m.delete(this.m.keys().next().value); if (++n % 6 === 0) Synchro.sur(); } this.en = false; Synchro.sur(); }
};
const peutStyle = () => estMJ() || !D(TB())?.mj;
let CR = null; // recadrage en cours : { im, w, h, z, x, y, own, pub }
async function chargerPhoto(f, own, pub) {
  if (!f) return;
  const u = URL.createObjectURL(f), im = new Image();
  try {
    await new Promise((ok, ko) => { im.onload = ok; im.onerror = ko; im.src = u; });
    if (!im.naturalWidth) throw 0;
    const r = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(im.naturalWidth * r)); c.height = Math.max(1, Math.round(im.naturalHeight * r)); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    CR = { im: c, w: c.width, h: c.height, z: 1, x: c.width / 2, y: Math.min(c.height / 2, c.height * .42), own, pub }; borner();
    UI.sh = ["cadre"]; UI.d = {}; haut = true; rendre();
  } catch { dire("Image illisible. Essaie un fichier JPG, PNG ou WebP."); } finally { URL.revokeObjectURL(u); }
}
/* Côté du carré visible, en pixels de l'image */
const vueCR = () => Math.min(CR.w, CR.h) / CR.z;
function borner() { CR.z = Math.min(6, Math.max(1, CR.z)); const v = vueCR() / 2; CR.x = Math.min(CR.w - v, Math.max(v, CR.x)); CR.y = Math.min(CR.h - v, Math.max(v, CR.y)); }
function peindre(c, n) { const v = vueCR(), g = c.getContext("2d"); c.width = c.height = n; g.fillStyle = "#e9e1e4"; g.fillRect(0, 0, n, n); g.imageSmoothingQuality = "high"; g.drawImage(CR.im, CR.x - v / 2, CR.y - v / 2, v, v, 0, 0, n, n); }
function monterCadre() {
  const c = $("#cv"), z = $("#cz"); if (!c || !CR) return; const n = Math.round(Math.min(880, c.clientWidth * Math.min(2, devicePixelRatio || 1)) || 440), b = c.parentElement, pts = new Map();
  let att = 0; const dessine = () => { borner(); z.value = CR.z; if (!att) att = requestAnimationFrame(() => { att = 0; if (CR) peindre(c, n); }); };
  const ech = () => vueCR() / (b.clientWidth || 1), ecart = () => { const [p, q] = [...pts.values()]; return Math.hypot(p.x - q.x, p.y - q.y) || 1; };
  b.onpointerdown = e => { b.setPointerCapture?.(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); e.preventDefault(); };
  b.onpointermove = e => {
    const p = pts.get(e.pointerId); if (!p) return; const av = pts.size === 2 ? ecart() : 0, k = ech() / pts.size;
    CR.x -= (e.clientX - p.x) * k; CR.y -= (e.clientY - p.y) * k; p.x = e.clientX; p.y = e.clientY; if (av) CR.z *= ecart() / av; dessine();
  };
  b.onpointerup = b.onpointercancel = e => pts.delete(e.pointerId);
  b.onwheel = e => { e.preventDefault(); CR.z *= e.deltaY < 0 ? 1.1 : 1 / 1.1; dessine(); };
  z.oninput = () => { CR.z = +z.value; dessine(); }; dessine();
}
function tournerCR() {
  const c = document.createElement("canvas"), g = c.getContext("2d"); c.width = CR.h; c.height = CR.w; g.translate(CR.h, 0); g.rotate(Math.PI / 2); g.drawImage(CR.im, 0, 0);
  const x = CR.h - CR.y, y = CR.x; Object.assign(CR, { im: c, w: c.width, h: c.height, x, y }); monterCadre();
}
async function garderPhoto() {
  if (!CR) return; const c = document.createElement("canvas"); peindre(c, TAILLE); const { own, pub } = CR; CR = null; const d = await comprimerPhoto(c);
  poserImage(own, { d, ...(pub == null ? {} : { pub }) }); UI.sh = null; UI.d = {}; const p = UI.pile.pop(); if (p && p[0][0] !== "photo") { UI.sh = p[0]; UI.d = p[1]; } rendre();
  Store.ecrire(); dire(Store.dispo ? X("Image enregistrée : ", "Image saved: ") + poids(Math.round(d.length * .75)) + "." : "Mémoire de l'appareil pleine : l'image ne sera pas gardée après fermeture.");
}
function poserImage(own, f) { const id = "img-" + own; if (Store.s.docs[id]) { if (D(id)) M(id, f); else M(id, { del: false, ...f }); } else Store.creer("img", { pub: false, ...f }, id); }

Object.assign(SH, {
  photo(own, type) {
    const s = image(own), d = D("img-" + own), st = STYLES.find(x => x[0] === styleTable()), pj = type === "pj", nom = pj ? D(own)?.nom : D(own)?.titre || D(own)?.n || bestiaire().find(m => art(m).im === own)?.n;
    return [nom || "Image", `${s ? `<img src="${s}" alt="Image actuelle" style="width:100%;max-width:440px;display:block;margin:auto">` : `<p>Aucune photo pour l'instant : l'appli affiche un dessin.</p>`}<label class="fl" style="font-size:16px;color:inherit">${s ? "Remplacer par une autre image" : "Choisir une image (JPG, PNG, WebP)"}<input type="file" id="fimg" accept="image/*" data-own="${esc(own)}" data-ty="${esc(type)}"></label>${s && !pj ? `<label class="ck"><input type="checkbox" data-do="imgpub|${esc(own)}" ${d?.pub ? "checked" : ""}> Montrer cette image aux joueurs</label>` : ""}${s && peutStyle() ? btn(`<span>Style des portraits :</span> <span>${st[1]}</span>`, "ouvrir|styles|" + own, "a") : ""}${s ? btn("Retirer l'image", "imgsup|" + own, "d") : ""}<p class="mu">Tu pourras recadrer avant d'enregistrer. ${pj ? "La photo est partagée avec la table." : "Elle reste chez toi tant que tu ne la montres pas."}</p>`];
  },
  styles(own) {
    const src = (own && brute(own)) || groupe().map(p => brute(p.id)).find(Boolean) || Object.values(Store.s.docs).filter(d => d.c === Store.s.camp && d.t === "img" && !d.f.del?.[0]).map(d => brute(d.id.slice(4))).find(Boolean) || ""; if (!src) return ["Style des portraits", `<p>Ajoute d'abord une photo à un personnage : tu verras chaque style dessus.</p>${btn("Terminé", "fermer", "p")}`];
    const cur = styleTable(); return ["Style des portraits", `<p>Un seul style pour tous les héros, PNJ et créatures. Tes photos d'origine ne changent pas : tu peux revenir en arrière.</p><div class="sty">${STYLES.map(([k, n, s]) => `<button aria-pressed="${cur === k}" data-do="style|${k}"><img src="${k ? Style.de("essai", src, k) : src}" alt=""><b>${n}</b><small>${s}</small></button>`).join("")}</div><p class="mu">${Store.s.tables[Store.s.camp]?.sync ? "Toute la table verra ce style." : "Le style s'applique à cette table."}</p>${btn("Terminé", "fermer", "p")}`];
  },
  cadre() {
    if (!CR) return ["", ""];
    return ["Recadrer", `<div class="cadre"><canvas id="cv" aria-label="Zone de recadrage"></canvas></div><p class="mu" style="text-align:center">Glisse pour déplacer, pince ou utilise la réglette pour zoomer.</p><input type="range" id="cz" min="1" max="6" step="0.01" value="${CR.z}" aria-label="Zoom"><div class="rg">${btn("Tourner", "tourner")}${btn("Enregistrer", "garderphoto", "p")}</div>`];
  }
});
