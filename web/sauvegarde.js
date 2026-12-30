"use strict";
/* Mettre les données à l'abri : grande mémoire de l'appareil, copies datées, petits fichiers, dépôt GitHub privé, dossier Téléchargements sur Android. */

/* ---------- Coffre : la grande mémoire du navigateur (IndexedDB) ----------
   Les photos y sont rangées, avec une seconde copie des fiches et des copies datées pour revenir en arrière. */
const Coffre = {
  db: null, tm: 0,
  ouvrir() {
    return new Promise(r => {
      let fini = false; const fin = v => { if (fini) { v?.close?.(); return; } fini = true; this.db = v; if (v) v.onversionchange = () => { v.close(); this.db = null; }; r(v); };
      try { const q = indexedDB.open("jdr", 1); q.onupgradeneeded = () => { q.result.createObjectStore("img"); q.result.createObjectStore("copies"); }; q.onsuccess = () => fin(q.result); q.onerror = q.onblocked = () => fin(null); } catch { fin(null); } setTimeout(() => fin(null), 3000);
    });
  },
  faire(st, mode, f) { return new Promise(r => { try { const t = this.db.transaction(st, mode), q = f(t.objectStore(st)); if (mode === "readonly") { q.onsuccess = () => r(q.result); q.onerror = () => r(undefined); } else { t.oncomplete = () => r(true); t.onerror = t.onabort = () => r(false); } } catch { r(mode === "readonly" ? undefined : false); } }); },
  poser(id, d) { return d && this.faire("img", "readwrite", s => s.put(d, id)); },
  oter(id) { if (this.db) this.faire("img", "readwrite", s => s.delete(id)); },
  etat(txt, maj) { return this.faire("copies", "readwrite", s => s.put({ t: maj, txt }, "etat")); },
  lire(k) { return this.db ? this.faire("copies", "readonly", s => s.get(k)) : Promise.resolve(); },
  async copie(lib, cle) {
    if (!this.db || !Object.values(Store.s.docs).some(d => !Store.s.tables[d.c]?.demo)) return; const docs = {}; for (const k in Store.s.docs) { const d = Store.s.docs[k]; if (d.t !== "img" && d.t !== "jets" && !Store.s.tables[d.c]?.demo) docs[k] = d; }
    const txt = JSON.stringify({ tables: Store.s.tables, moi: Store.s.moi, docs }), n = Object.values(docs).filter(d => d.t === "pj" && !d.f.del?.[0]).length; await this.faire("copies", "readwrite", s => s.put({ t: Date.now(), lib, n, txt }, cle || "a-" + Date.now()));
    const l = await this.liste(), vieux = [...l.filter(x => x.k.startsWith("j-")).slice(10), ...l.filter(x => x.k.startsWith("a-")).slice(6)]; for (const x of vieux) await this.faire("copies", "readwrite", s => s.delete(x.k));
  },
  async liste() {
    if (!this.db) return []; const ks = (await this.faire("copies", "readonly", s => s.getAllKeys())) || [], vs = (await this.faire("copies", "readonly", s => s.getAll())) || [];
    return ks.map((k, i) => ({ k, t: vs[i]?.t || 0, lib: vs[i]?.lib || "", n: vs[i]?.n || 0 })).filter(x => x.k !== "etat").sort((a, b) => b.t - a.t);
  },
  async charger() {
    if (!await this.ouvrir()) return; const S = Store.s, e = await this.lire("etat");
    /* La petite mémoire a été vidée ou n'a pas pu tout écrire : on repart de la seconde copie */
    if (e?.txt && e.t > (S.maj || 0)) try { const o = JSON.parse(e.txt), im = Object.fromEntries(Object.entries(S.docs).filter(([, d]) => d.t === "img")); Object.assign(S, o, { docs: { ...o.docs, ...im } }); Store.cache = {}; Store.vierge = false; for (const d of Object.values(S.docs)) for (const k in d.f) Store.last = Math.max(Store.last, d.f[k][1]); } catch {}
    for (const d of (await this.faire("img", "readonly", s => s.getAll())) || []) {
      if (!Store.valide(d)) continue; if (!S.tables[d.c]) { this.oter(d.id); continue; }
      const a = S.docs[d.id]; if (!a || (d.f.d?.[1] || 0) > (a.f.d?.[1] || 0)) { S.docs[d.id] = d; delete Store.cache[d.id]; }
    }
    /* Photos rangées par les anciennes versions dans la petite mémoire */
    try { const l = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(CLE_IMG)) l.push(k); } for (const k of l) { const d = S.docs[k.slice(CLE_IMG.length)]; if (!d || await this.poser(d.id, d)) localStorage.removeItem(k); } } catch {}
    const j = new Date(), jk = `j-${j.getFullYear()}-${String(j.getMonth() + 1).padStart(2, "0")}-${String(j.getDate()).padStart(2, "0")}`; if (!await this.lire(jk)) await this.copie("", jk);
  }
};

/* Remet les fiches comme dans une copie. Ce qui a été créé depuis reste. */
function revenir(o) {
  const S = Store.s; let n = 0; if (!o || typeof o.docs !== "object") return 0;
  for (const c in o.tables || {}) if (normCode(c) === c && !o.tables[c].demo && !S.tables[c]) { S.tables[c] = { ...o.tables[c] }; if (o.moi?.[c]) S.moi[c] = o.moi[c]; }
  for (const d of Object.values(o.docs)) {
    const t = S.tables[d.c]; if (!t || t.demo || !Store.valide(d) || d.t === "combat" || !(t.role === "mj" || d.m)) continue;
    const a = S.docs[d.id]; if (!a) { S.docs[d.id] = structuredClone(d); Store.apres(d.id); n++; continue; }
    const f = {}; for (const k in d.f) if (!["sync", "mj", "mjk", "vr", "ve"].includes(k) && JSON.stringify(a.f[k]?.[0]) !== JSON.stringify(d.f[k][0])) f[k] = structuredClone(d.f[k][0]); if (a.f.del?.[0] && !d.f.del?.[0]) f.del = false;
    if (Object.keys(f).length) { M(d.id, f); n++; }
  }
  for (const c in o.moi || {}) if (S.tables[c] && !D(S.moi[c]) && S.docs[o.moi[c]]) S.moi[c] = o.moi[c];
  if (!S.camp) S.camp = Object.keys(S.tables)[0] || ""; Store.ecrire(); return n;
}

/* ---------- Nuage : copie automatique dans un dépôt GitHub privé ----------
   La clé reste dans une case à part de cet appareil : elle n'entre ni dans les sauvegardes, ni dans la synchro. */
const b64 = t => { const o = te.encode(t); let s = ""; for (let i = 0; i < o.length; i += 32768) s += String.fromCharCode(...o.subarray(i, i + 32768)); return btoa(s); };
const court = t => { let a = 5381, b = 52711; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = (a * 33 ^ c) >>> 0; b = (b * 31 + c) >>> 0; } return a.toString(36) + b.toString(36) + t.length; };
const Nuage = {
  c: null, err: "", cours: false, encore: false, tm: 0, dep: 0, muet: false,
  possible: () => !WEBC(),
  charger() { try { this.c = JSON.parse(localStorage.getItem("jdr.gh")); } catch {} if (!this.c?.r || !this.c?.k) this.c = null; },
  garder() { try { this.c ? localStorage.setItem("jdr.gh", JSON.stringify(this.c)) : localStorage.removeItem("jdr.gh"); } catch {} },
  async api(ch, o = {}) {
    const r = await fetch("https://api.github.com/repos/" + this.c.r + ch, { method: o.method || "GET", body: o.body, cache: "no-store", headers: { Authorization: "Bearer " + this.c.k, Accept: "application/vnd.github" + (o.brut ? ".raw" : "") + "+json", "X-GitHub-Api-Version": "2022-11-28", ...(o.body ? { "Content-Type": "application/json" } : {}) } });
    if (!r.ok) throw Object.assign(new Error("github"), { st: r.status }); return o.brut ? r.text() : r.json();
  },
  raison(e) { return { 401: "Clé refusée ou expirée : crées-en une nouvelle.", 403: "Cette clé n'a pas le droit d'écrire dans ce dépôt.", 404: "Dépôt introuvable avec cette clé.", public: "Ce dépôt est public : tout le monde lirait tes fiches. Rends-le privé.", forme: "Écris le dépôt sous la forme compte/depot." }[e.st] || (e.st ? "GitHub a répondu par une erreur (" + e.st + ")." : "Pas de connexion : la copie partira plus tard."); },
  async brancher(r, k) {
    const av = this.c; r = String(r || "").trim().replace(/^(https?:\/\/)?(www\.)?github\.com\//i, "").replace(/(\.git)?\/*$/, "");
    try {
      if (!/^[\w.-]+\/[\w.-]+$/.test(r)) throw { st: "forme" }; if (!String(k || "").trim()) throw { st: 401 };
      this.c = { r, k: String(k).trim() }; const i = await this.api(""); if (!i.private) throw { st: "public" }; this.c.b = i.default_branch || "main"; this.err = ""; await this.passer(true); if (this.err) throw { dit: this.err }; this.garder(); return "";
    } catch (e) { this.c = av; this.err = ""; return e.dit || this.raison(e); }
  },
  debrancher() { this.c = null; this.err = ""; clearTimeout(this.tm); this.garder(); },
  /* Une fiche a changé : copie une minute après le dernier changement, cinq minutes au plus */
  noter(d) { if (this.muet || !d || Store.s.tables[d.c]?.demo || d.t === "jets" || d.t === "combat") return; Dossier.noter(); if (!this.c) return; const t = Date.now(); this.dep ||= t; clearTimeout(this.tm); this.tm = setTimeout(() => this.passer(), Math.max(1000, Math.min(60000, this.dep + 300000 - t))); },
  async arbre() { try { const t = await this.api("/git/trees/" + encodeURIComponent(this.c.b) + "?recursive=1"); return Object.fromEntries(t.tree.filter(x => x.type === "blob").map(x => [x.path, x.sha])); } catch (e) { if (e.st === 409 || e.st === 404) return {}; throw e; } },
  async poser(ch, txt, a, msg) { const r = await this.api("/contents/" + ch, { method: "PUT", body: JSON.stringify({ message: msg, content: b64(txt), ...(a[ch] ? { sha: a[ch] } : {}), ...(this.c.essai ? { branch: this.c.b } : {}) }) }); return a[ch] = r.content.sha; },
  async passer(tout) {
    if (!this.c) return; if (this.cours) { this.encore = true; return; } this.cours = true; this.err = ""; clearTimeout(this.tm); this.dep = 0; Synchro.sur(); const c = this.c;
    try {
      for (let essai = 0; ; essai++) try { await this.tour(c, tout); break; } catch (e) { if (essai || (e.st !== 409 && e.st !== 422)) throw e; }
      c.der = Date.now(); if (this.c === c) this.garder(); Store.s.opt.sauv = c.der; Store.sauver();
    } catch (e) { this.err = this.raison(e); }
    this.cours = false; Synchro.sur(); if (this.encore) { this.encore = false; this.noter({}); }
  },
  async tour(c, tout) {
    const S = Store.s, a = await this.arbre(), vu = c.vu ||= {}, h = c.h ||= {}; let neuf = 0;
    /* D'abord reprendre ce qu'un autre de mes appareils a écrit */
    for (const [p, sha] of Object.entries(a).sort(([x], [y]) => x < y ? 1 : -1)) {
      const m = p.match(/^(tables|photos)\/([A-Z0-9]{4}-[A-Z0-9]{4})(?:\/(img-[\w-]{1,56}))?\.json$/); if (!m || vu[p] === sha || !(tout || S.tables[m[2]]) || (m[1] === "photos" && !S.tables[m[2]])) continue;
      const txt = await this.api("/git/blobs/" + sha, { brut: 1 }); this.muet = true; try { Store.importer(txt); neuf++; } catch {} finally { this.muet = false; } vu[p] = sha;
    }
    if (neuf) { rolesAnciens(); Synchro.maj(); }
    /* Puis envoyer ce qui a changé ici */
    for (const t of Object.keys(S.tables)) {
      if (S.tables[t].demo || normCode(t) !== t) continue; const p = `tables/${t}.json`, txt = Store.exporter({ tables: [t], sans: ["img", "jets", "combat"] }), k = court(txt);
      if (h[p] !== k || !a[p]) { vu[p] = await this.poser(p, txt, a, S.tables[t].nom || "Table"); h[p] = k; }
    }
    for (const d of Object.values(S.docs)) if (d.t === "img" && S.tables[d.c] && !S.tables[d.c].demo) {
      const p = `photos/${d.c}/${d.id}.json`, k = court(JSON.stringify(d.f)); if (h[p] === k && a[p]) continue; if (!a[p] && !d.f.d?.[0]) continue;
      vu[p] = await this.poser(p, JSON.stringify({ app: "compagnon-jdr", v: 1, tables: { [d.c]: S.tables[d.c] }, docs: [d] }), a, "Photo"); h[p] = k;
    }
  }
};
addEventListener("online", () => Nuage.c && Nuage.passer());
document.addEventListener("visibilitychange", () => { if (document.hidden && Nuage.c && Nuage.dep) Nuage.passer(); });

/* ---------- Dossier : l'APK range une copie par jour de semaine dans Téléchargements ---------- */
const Dossier = {
  tm: 0, ok: null, possible: () => !!globalThis.AndroidJDR?.copieAuto,
  noter() { if (this.possible() && !this.tm) this.tm = setTimeout(() => this.passer(), 120000); },
  passer() { clearTimeout(this.tm); this.tm = 0; if (!this.possible() || !Store.s || !Object.values(Store.s.tables).some(t => !t.demo)) return; try { this.ok = !!globalThis.AndroidJDR.copieAuto(`compagnon-jdr-auto-${new Date().getDay() || 7}.json`, Store.exporter(true)); } catch { this.ok = false; } if (this.ok) { Store.s.opt.sauv = Date.now(); Store.sauver(); } }
};
document.addEventListener("visibilitychange", () => { if (document.hidden && Dossier.tm) Dossier.passer(); });

/* ---------- Petits fichiers ---------- */
/* Un personnage seul : ses champs utiles, sans horodatage ni valeurs par défaut */
function petitPj(i, photo) {
  const f = {}, d = Store.s.docs[i]; for (const k in DEF.pj) { if (["dev", "cs", "ini", "iniC", "fin", "tr", "mort", "joueur"].includes(k)) continue; const v = d.f[k]?.[0]; if (v !== undefined && JSON.stringify(v) !== JSON.stringify(DEF.pj[k])) f[k] = v; }
  const im = photo && brute(i); return JSON.stringify({ app: "compagnon-jdr", v: 1, perso: f, ...(im ? { photo: im } : {}) });
}
const flux = async (o, s) => new Uint8Array(await new Response(new Blob([o]).stream().pipeThrough(s)).arrayBuffer());
/* Texte compact à coller dans une messagerie : JDR1: suivi du fichier compressé */
async function enTexte(txt) { try { const o = await flux(te.encode(txt), new CompressionStream("gzip")); let s = ""; for (let i = 0; i < o.length; i += 32768) s += String.fromCharCode(...o.subarray(i, i + 32768)); return "JDR1:" + btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); } catch { return txt; } }
async function deTexte(t) { t = String(t).trim(); const m = t.replace(/\s+/g, "").match(/JDR1:([\w-]+)/); if (!m) return t; const s = atob(m[1].replace(/-/g, "+").replace(/_/g, "/")); return td.decode(await flux(Uint8Array.from(s, c => c.charCodeAt(0)), new DecompressionStream("gzip"))); }
const jourF = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
/* Ce que l'écran Sauvegardes prépare : { nom, txt } */
function aExporter() {
  const d = UI.d, q = d.xq || (UI.d.xp || moi() || (estMJ() && groupe().length) ? "pj" : "table"), i = d.xp || moiId() || groupe()[0]?.id, ph = !!d.xf, sans = ph ? [] : ["img"];
  if (q === "pj") return D(i) ? { q, i, nom: `${slug(D(i).nom || "personnage")}-niv${D(i).niv}.json`, txt: petitPj(i, ph) } : { q, nom: "", txt: "" };
  if (q === "table") return { q, nom: `table-${slug(Store.s.tables[Store.s.camp]?.nom || "jdr")}-${jourF()}.json`, txt: demoOn() ? "" : Store.exporter({ tables: [Store.s.camp], sans }) };
  return { q, nom: `jdr-sauvegarde-${jourF()}.json`, txt: Store.exporter({ tables: Object.keys(Store.s.tables), sans }) };
}
const poids = n => LANG === "en" ? n < 1024 ? n + " B" : n < 1048576 ? Math.round(n / 102.4) / 10 + " KB" : Math.round(n / 104857.6) / 10 + " MB" : n < 1024 ? n + " o" : n < 1048576 ? String(Math.round(n / 102.4) / 10).replace(".", ",") + " Ko" : String(Math.round(n / 104857.6) / 10).replace(".", ",") + " Mo";
const quand = t => { const m = Math.floor((Date.now() - t) / 60000); return !t ? "Jamais" : m < 2 ? "À l'instant" : m < 60 ? `Il y a ${m} min` : m < 1440 ? `Il y a ${Math.floor(m / 60)} h` : `Il y a ${Math.floor(m / 1440)} j`; };
/* Lit n'importe quel fichier de l'appli, ou un personnage AideDD */
async function recevoir(brut) {
  let t; try { t = await deTexte(brut); } catch { return dire("Ce texte est incomplet : copie-le en entier."); }
  if (/<character[\s>]/.test(t)) { if (UI.sh?.[0] !== "aidedd") ACT.ouvrir("aidedd"); return analyserAidedd(t); }
  try {
    const o = JSON.parse(t); if (o.app !== "compagnon-jdr") throw 0;
    if (o.perso && typeof o.perso === "object") { if (!Store.s.camp || !Store.s.role) { nouvelleTable(T("Ma table"), "", false, "joueur"); } const f = {}; for (const k in DEF.pj) if (k in o.perso && typeof o.perso[k] === typeof DEF.pj[k] && Array.isArray(o.perso[k]) === Array.isArray(DEF.pj[k])) f[k] = o.perso[k]; if (UI.sh) UI.pile.push([UI.sh, UI.d]); UI.sh = ["imperso"]; UI.d = { f, im: IMG_OK.test(o.photo || "") && o.photo.length < 200000 ? o.photo : "" }; haut = true; return rendre(); }
    await Coffre.copie("Avant une restauration"); const n = Store.importer(t); UI.sh = null; UI.pile = []; rolesAnciens(); UI.tab = Store.s.role ? "tour" : ""; Synchro.maj(); rendre(); dire(n + " fiches restaurées.");
  } catch { dire("Ce fichier ou ce texte n'est pas reconnu."); }
}

/* Rappel discret quand rien n'est à l'abri depuis une semaine */
function rappel() {
  const o = Store.s.opt, t = Date.now(); if (demoOn() || (!estMJ() && Store.s.tables[Store.s.camp]?.sync) || Nuage.c || Store.miroir || !Store.s.camp) return ""; if (!o.deb) { o.deb = t; Store.sauver(); return ""; }
  const v = Math.max(o.sauv || 0, o.deb), J = 864e5; if (t - v < (o.sauv ? 7 : 2) * J || t - (o.rap || 0) < 3 * J) return "";
  return `<div class="bul"><p>${o.sauv ? "Ta dernière sauvegarde date de plus d'une semaine." : "Tes fiches ne sont que sur cet appareil."}</p>${btn("Sauvegarder", "ouvrir|sauve", "s pl")}${btn(ic("x"), "rapplus", "s", 'aria-label="Plus tard"')}</div>`;
}

/* ---------- Panneaux ---------- */
Object.assign(SH, {
  sauve() {
    const x = aExporter(), der = Math.max(Store.s.opt.sauv || 0, Nuage.c?.der || 0), vert = Store.miroir || (der && Date.now() - der < 7 * 864e5), g = estMJ() ? groupe() : [moi()].filter(Boolean), partage = !!(globalThis.AndroidJDR?.partager || navigator.share);
    const seg = (l, cur, k) => `<div class="sg">${l.map(([v, t]) => `<button aria-pressed="${cur === v}" data-do="brou|${k}|${v}">${t}</button>`).join("")}</div>`;
    const suivi = !estMJ() && !WEBC() && Store.s.tables[Store.s.camp]?.sync && !demoOn(); if (suivi && !UI.d.tt) return ["Sauvegardes", `<div class="etq ok"><b>Ta fiche est gardée par la table</b><span>${esc(T(Synchro.etat()[1]))}</span></div><p>L'appareil du MJ garde la sauvegarde commune. Sur un nouvel appareil, entre le code de la table et choisis ton personnage.</p>${x.txt ? btn("Exporter mon personnage", "xfic", "a") : ""}${btn("Autres options", "brou|tt|1", "s gh")}`];
    return ["Sauvegardes", `<div class="etq ${vert ? "ok" : "ko"}"><b>${Store.miroir ? "À l'abri dans ton compte Claude" : "Dernière copie hors de cet appareil"}</b>${Store.miroir ? "" : `<span>${quand(der)}</span>`}</div>
    <div class="gp"><h3>Exporter un petit fichier</h3>${seg([["pj", "Personnage"], ["table", "Cette table"], ["tout", "Tout"]], x.q, "xq")}${x.q === "pj" && g.length > 1 ? `<div class="et">${g.map(p => `<button class="tg" aria-pressed="${x.i === p.id}" data-do="brou|xp|${p.id}">${esc(p.nom || T("Sans nom"))}</button>`).join("")}</div>` : ""}
    ${x.txt ? `<label class="ck"><input type="checkbox" data-uc="xf" data-r2="1" ${UI.d.xf ? "checked" : ""}><span>Avec les photos</span></label>${btn(`<span>Enregistrer le fichier</span> <span data-nt="1">(${poids(te.encode(x.txt).length)})</span>`, "xfic", "pl")}<div class="rg">${partage ? btn("Partager", "xpart", "a") : ""}${btn("Copier en texte", "xtxt", "a")}</div><p class="mu">Le texte se colle dans un message ou une note. L'autre personne l'ouvre avec « Récupérer ».</p>` : `<p class="mu">${demoOn() ? "La démo ne se sauvegarde pas." : "Aucun personnage à exporter."}</p>`}</div>
    ${aAlleger().length ? btn(`<span>Alléger les photos</span> <span data-nt="1">(${poids(aAlleger().reduce((a, d) => a + d.f.d[0].length, 0))})</span>`, "alleger") : ""}<div class="gp"><h3>Récupérer</h3>${btn("Ouvrir un fichier ou un texte", "ouvrir|import")}${Coffre.db ? btn("Revenir en arrière", "ouvrir|copies") : ""}</div>
    ${Nuage.possible() ? `<div class="gp"><h3>Copie automatique</h3>${Nuage.c ? `<p><span class="pt ${Nuage.err ? "err" : Nuage.cours ? "att" : "ok"}" style="display:inline-block"></span> <b data-nt="1">${esc(Nuage.c.r)}</b></p><p class="mu">${Nuage.err ? esc(Nuage.err) : Nuage.cours ? "Copie en cours…" : quand(Nuage.c.der)}</p>` : `<p class="mu">Range tes tables dans un dépôt GitHub privé, toutes les quelques minutes. Tu les retrouves sur n'importe quel appareil.</p>`}${btn(Nuage.c ? "Réglages GitHub" : "Brancher GitHub", "ouvrir|nuage", Nuage.c ? "" : "v")}${Dossier.possible() ? `<p class="mu">Sur Android, une copie va aussi dans Téléchargements, dossier Compagnon JDR.</p>` : ""}</div>` : ""}`];
  },
  import() { return ["Récupérer", `<p>Ouvre un personnage, une table, une sauvegarde complète ou un fichier XML d'AideDD.</p><label class="fl">Fichier<input type="file" id="fic" accept=".json,.txt,.xml,application/json,text/plain,text/xml"></label>${brou("Ou colle le texte", "imp", { zone: 1, ph: "JDR1:…" })}${btn("Lire le texte collé", "importer", "p")}${Nuage.possible() && !Nuage.c ? btn("Reprendre ma copie GitHub", "ouvrir|nuage") : ""}<p class="mu">Rien n'est écrasé : pour une même fiche, la version la plus récente l'emporte.</p>`]; },
  imperso() {
    const f = UI.d.f; if (!f) return ["", ""]; const p = { ...structuredClone(DEF.pj), ...structuredClone(f) }, k = calc(p), g = groupe().filter(x => estMJ() || x.m || x.id === moiId());
    return [p.nom || "Personnage", `<div class="tgp">${UI.d.im ? `<span class="vg gm"><img src="${UI.d.im}" alt=""></span>` : vign("", P_CL[p.cl] || "VisoredHelm", "pj", { c: "gm" })}<div><h3>${esc(nomRace(p))}, ${esc(p.cl.toLowerCase())} ${k.niv}</h3><p>${k.pvm} PV, CA ${k.ca}. ${p.sorts.length} sorts, ${p.arms.length} armes, ${p.inv.length} objets.</p></div></div>${btn("Créer ce personnage", "impcreer", "p")}${g.length ? `<div><p class="mu" style="margin-bottom:6px">Ou remplacer un personnage de cette table</p><div class="et">${g.map(x => `<button class="tg" data-do="impmaj|${x.id}">${esc(x.nom || T("Sans nom"))}</button>`).join("")}</div></div>` : ""}`];
  },
  copies() {
    const l = UI.d.l; if (!l) { Coffre.liste().then(x => { UI.d.l = x; if (UI.sh?.[0] === "copies") rendre(); }); return ["Revenir en arrière", `<p class="mu">Lecture…</p>`]; }
    const loc = LANG === "en" ? "en-GB" : "fr-FR", dt = t => new Date(t).toLocaleString(loc, { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
    return ["Revenir en arrière", `<p>Une copie est gardée chaque jour d'utilisation, dix au maximum. Une autre est faite avant chaque suppression.</p>${l.length ? `<ul class="li">${l.map(x => `<li><button class="ligne" data-do="ouvrir|copieok|${x.k}"><span class="x"><b data-nt="1">${esc(maj1(dt(x.t)))}</b><br><small>${x.lib ? `<span>${esc(x.lib)}</span>. ` : ""}<span>${x.n} personnages</span></small></span></button></li>`).join("")}</ul>` : `<p class="mu">Aucune copie pour l'instant.</p>`}`];
  },
  copieok(k) { return ["Remettre cette copie ?", `<p>Tes fiches reviennent comme à ce moment-là, y compris celles que tu as supprimées. Ce qui a été créé depuis reste. Les photos supprimées ne reviennent pas.</p>${Store.s.tables[Store.s.camp]?.sync ? `<p class="mu">La table est partagée : les autres verront ce retour en arrière.</p>` : ""}<div class="rg">${btn("Garder l'état actuel", "fermer")}${btn("Remettre", "copiego|" + k, "p")}</div>`]; },
  nuage() {
    const c = Nuage.c; if (c) return ["Copie GitHub", `<p><b data-nt="1" style="font-size:20px">${esc(c.r)}</b></p><div class="etq ${Nuage.err ? "ko" : "ok"}"><b>${Nuage.err ? esc(Nuage.err) : Nuage.cours ? "Copie en cours…" : "Branché"}</b><span>${quand(c.der)}</span></div><p class="mu">La copie part une minute après un changement, cinq minutes au plus pendant une partie. GitHub garde chaque version.</p>${btn("Copier maintenant", "ghgo", "p", Nuage.cours ? "disabled" : "")}<p>${btn("Débrancher", "ghstop", "d s")}</p><p class="mu">Débrancher retire la clé de cet appareil. Le dépôt ne change pas.</p>`];
    return ["Brancher GitHub", `<ol class="lst"><li>Crée un dépôt <b>privé</b>.<br>${lien("https://github.com/new?name=jdr-sauvegardes&visibility=private&description=Sauvegardes+Compagnon+JDR", "Créer le dépôt")}</li><li>Crée une clé. Dans « Repository access », choisis <b>Only select repositories</b> et ce dépôt seul. Le droit « Contents : Read and write » est déjà rempli.<br>${lien("https://github.com/settings/personal-access-tokens/new?name=Compagnon+JDR&description=Sauvegardes+Compagnon+JDR&contents=write&expires_in=365", "Créer la clé")}</li><li>Colle les deux ici.</li></ol>${brou("Dépôt", "ghr", { ph: "compte/jdr-sauvegardes" })}<label class="fl">Clé<input class="ch" id="u_ghk" data-u="ghk" type="password" value="${esc(UI.d.ghk || "")}" placeholder="github_pat_…" autocomplete="off" autocapitalize="off" spellcheck="false"></label>${UI.d.ghe ? `<p class="al"><b>${esc(UI.d.ghe)}</b></p>` : ""}${btn(UI.d.gha ? "Vérification…" : "Brancher", "ghok", "p", UI.d.gha ? "disabled" : "")}<p class="mu">La clé reste sur cet appareil. Elle n'est ni dans les sauvegardes, ni envoyée à la table. Ne la donne à personne. Elle dure un an, ensuite il faut en refaire une.</p>`];
  }
});
const lien = (u, t) => `<a class="bt s a" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${t}</a>`;

const ACT_SAUVE = {
  style(k = "") { if (!D(TB())) Store.creer("table", { nom: Store.s.tables[Store.s.camp].nom, jour: 1, h: 8, sync: false }, TB()); M(TB(), { sty: k }); },
  async alleger() { dire("Un instant…"); const g = await allegerPhotos(); rendre(); dire(g ? X(poids(Math.round(g * .75)) + " gagnés.", poids(Math.round(g * .75)) + " saved.") : "Déjà au plus léger."); },
  async xfic() { const x = aExporter(); if (!x.txt) return; await enregistrer(x.nom, x.txt); if (x.q !== "pj" || Object.values(Store.s.docs).filter(d => d.t === "pj" && !Store.s.tables[d.c]?.demo).length < 2) { Store.s.opt.sauv = Date.now(); Store.sauver(); } rendre(); },
  async xtxt() { copier(await enTexte(aExporter().txt)); },
  async xpart() {
    const x = aExporter(); if (globalThis.AndroidJDR?.partager) { const t = await enTexte(x.txt); return t.length > 90000 ? dire("Trop long à partager : enregistre le fichier.") : globalThis.AndroidJDR.partager(t); }
    const f = [new File([x.txt], x.nom, { type: "application/json" }), new File([x.txt], x.nom.replace(/json$/, "txt"), { type: "text/plain" })].find(f => navigator.canShare?.({ files: [f] }));
    try { await navigator.share(f ? { files: [f] } : { text: await enTexte(x.txt) }); } catch (e) { if (e?.name !== "AbortError") dire("Partage impossible ici : enregistre le fichier."); }
  },
  importer(t) { recevoir(typeof t === "string" && t ? t : UI.d.imp || ""); },
  impcreer() { const { f, im } = UI.d, mj = estMJ(), pv = f.pv; UI.sh = null; UI.pile = []; const i = creerPj(f); if (typeof pv === "number") M(i, { pv: cl01(pv, 0, calc(D(i)).pvm) }); if (im) poserImage(i, { d: im, pub: true }); if (!mj) { Store.s.moi[Store.s.camp] = i; UI.tab = "fiche"; } rendre(); scrollTo(0, 0); dire((f.nom || T("Personnage")) + " importé."); },
  async impmaj(i) { const { f, im } = UI.d; await Coffre.copie("Avant une restauration"); const v = {}; for (const k in DEF.pj) if (!["dev", "cs", "ini", "iniC", "fin", "tr", "mort", "joueur"].includes(k)) v[k] = k in f ? f[k] : structuredClone(DEF.pj[k]); M(i, v); if (im) poserImage(i, { d: im, pub: true }); UI.sh = null; UI.pile = []; rendre(); dire(D(i).nom + " remplacé."); },
  async copiego(k) { const c = await Coffre.lire(k); if (!c) return dire("Copie introuvable."); await Coffre.copie("Avant un retour en arrière"); let n = 0; try { n = revenir(JSON.parse(c.txt)); } catch {} UI.sh = null; UI.pile = []; rolesAnciens(); Synchro.maj(); rendre(); dire(n ? n + " fiches remises." : "Rien à changer."); },
  rapplus() { Store.s.opt.rap = Date.now(); Store.sauver(); rendre(); },
  async ghok() { const d = UI.d; d.gha = 1; d.ghe = ""; rendre(); const e = await Nuage.brancher(d.ghr, d.ghk); d.gha = 0; if (e) { d.ghe = e; return rendre(); } delete d.ghk; rolesAnciens(); if (!UI.tab && Store.s.role) UI.tab = "tour"; rendre(); dire("GitHub est branché."); },
  ghgo() { Nuage.passer(); rendre(); }, ghstop() { Nuage.debrancher(); ACT.fermer(); dire("Débranché."); }
};
