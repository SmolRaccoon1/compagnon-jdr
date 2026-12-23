"use strict";
/* Photos : import, recadrage tactile, miniature JPEG légère (environ 40 Ko) rangée avec les fiches */
const TAILLE = 420, MAX_IMG = 90000;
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
function garderPhoto() {
  if (!CR) return; const c = document.createElement("canvas"); peindre(c, TAILLE); let q = .85, d = c.toDataURL("image/jpeg", q);
  while (d.length > MAX_IMG && q > .4) { q -= .12; d = c.toDataURL("image/jpeg", q); }
  poserImage(CR.own, { d, ...(CR.pub == null ? {} : { pub: CR.pub }) }); CR = null; UI.sh = null; UI.d = {}; const p = UI.pile.pop(); if (p && p[0][0] !== "photo") { UI.sh = p[0]; UI.d = p[1]; } rendre();
  Store.ecrire(); dire(Store.dispo ? "Image enregistrée." : "Mémoire de l'appareil pleine : l'image ne sera pas gardée après fermeture.");
}
function poserImage(own, f) { const id = "img-" + own; if (Store.s.docs[id]) { if (D(id)) M(id, f); else M(id, { del: false, ...f }); } else Store.creer("img", { pub: false, ...f }, id); }

Object.assign(SH, {
  photo(own, type) {
    const s = image(own), d = D("img-" + own), pj = type === "pj", nom = pj ? D(own)?.nom : D(own)?.titre || D(own)?.n || bestiaire().find(m => art(m).im === own)?.n;
    return [nom || "Image", `${s ? `<img src="${s}" alt="Image actuelle" style="width:100%;max-width:440px;display:block;margin:auto">` : `<p>Aucune photo pour l'instant : l'appli affiche un dessin.</p>`}<label class="fl" style="font-size:16px;color:inherit">${s ? "Remplacer par une autre image" : "Choisir une image (JPG, PNG, WebP)"}<input type="file" id="fimg" accept="image/*" data-own="${esc(own)}" data-ty="${esc(type)}"></label>${s && !pj ? `<label class="ck"><input type="checkbox" data-do="imgpub|${esc(own)}" ${d?.pub ? "checked" : ""}> Montrer cette image aux joueurs</label>` : ""}${s ? btn("Retirer l'image", "imgsup|" + own, "d") : ""}<p class="mu">Tu pourras recadrer avant d'enregistrer. ${pj ? "La photo est partagée avec la table." : "Elle reste chez toi tant que tu ne la montres pas."}</p>`];
  },
  cadre() {
    if (!CR) return ["", ""];
    return ["Recadrer", `<div class="cadre"><canvas id="cv" aria-label="Zone de recadrage"></canvas></div><p class="mu" style="text-align:center">Glisse pour déplacer, pince ou utilise la réglette pour zoomer.</p><input type="range" id="cz" min="1" max="6" step="0.01" value="${CR.z}" aria-label="Zoom"><div class="rg">${btn("Tourner", "tourner")}${btn("Enregistrer", "garderphoto", "p")}</div>`];
  }
});
