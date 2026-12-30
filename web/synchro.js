if (!globalThis.structuredClone) globalThis.structuredClone = x => x === undefined ? x : JSON.parse(JSON.stringify(x));
/* Stockage local + synchro.
   Un document = { id, c: code de table, t: type, f: { champ: [valeur, horodatage] } }.
   La fusion se fait champ par champ, la valeur la plus récente gagne : le MJ peut changer les PV
   pendant que le joueur coche un emplacement de sort sans rien écraser. */
const CLE = "jdr.v1", CLE_IMG = "jdr.i.";
const TYPES = ["pj","quete","pnj","lieu","note","combat","jets","table","fight","monstre","img","ech","bilan","gens","objet","plan"];
const PARTAGES = { pj:1, combat:1, jets:1, table:1, ech:1, bilan:1, plan:1 };              // toujours partagés
const AVEC_PUB = { quete:1, pnj:1, lieu:1, note:1, img:1, gens:1 };               // partagés si « visible par les joueurs »
const PRIVES = { secret:1, sync:1, mjk:1, fic:1 };                                       // champs jamais envoyés à la table

/* Rubriques qu'un joueur peut cacher aux autres, et champs concernés */
const CACHES = { pv: ["pv", "pvm", "pvt"], sac: ["inv", "or", "arm"], sorts: ["sorts", "psorts", "emp"], car: ["base", "aut", "comp", "sv"], notes: ["notes", "langues", "hist"] };

const uid = (p="") => p + [...crypto.getRandomValues(new Uint8Array(8))].map(x=>(x%36).toString(36)).join("");
const ALPHA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const nouveauCode = () => { const r=[...crypto.getRandomValues(new Uint8Array(8))].map(x=>ALPHA[x%ALPHA.length]).join(""); return r.slice(0,4)+"-"+r.slice(4); };
const normCode = s => { const r=String(s||"").toUpperCase().replace(/[^A-Z0-9]/g,""); return r.length===8 ? r.slice(0,4)+"-"+r.slice(4) : ""; };

const Store = {
  s: null, dispo: true, vierge: false, cb: () => {}, last: 0, cache: {}, pousse: new Set(), imgs: new Set(),
  charger() {
    let o = null;
    try { o = JSON.parse(localStorage.getItem(CLE)); } catch { this.dispo = false; }
    this.vierge = !o;
    this.s = Object.assign({ dev: uid("d"), role: "", camp: "", tables: {}, moi: {}, docs: {}, opt: {} }, o || {});
    /* Les images sont rangées à part : un clic sur les PV ne réécrit pas les photos */
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(CLE_IMG)) { const d = JSON.parse(localStorage.getItem(k)); if (this.valide(d)) this.s.docs[d.id] = d; } } } catch {}
    for (const d of Object.values(this.s.docs)) for (const k in d.f) this.last = Math.max(this.last, d.f[k][1]);
    try { navigator.storage?.persist?.(); } catch {}
  },
  ecrire() {
    clearTimeout(this.tm); this.tm = 0; const docs = {}; for (const k in this.s.docs) if (this.s.docs[k].t !== "img") docs[k] = this.s.docs[k];
    this.s.maj = Date.now(); const txt = JSON.stringify({ ...this.s, docs }); let ok = true;
    /* Le texte d'abord, dans la petite mémoire immédiate ; les photos et une seconde copie vont dans la grande (Coffre) */
    try { localStorage.setItem(CLE, txt); } catch { ok = false; }
    if (Coffre.db) { Coffre.etat(txt, this.s.maj); for (const id of [...this.imgs]) { Coffre.poser(id, this.s.docs[id]); this.imgs.delete(id); } ok = true; }
    else try { for (const id of [...this.imgs]) { localStorage.setItem(CLE_IMG + id, JSON.stringify(this.s.docs[id])); this.imgs.delete(id); } } catch { ok = false; }
    this.dispo = ok;
  },
  /* Efface une photo des deux mémoires */
  oterImg(id) { try { localStorage.removeItem(CLE_IMG + id); } catch {} Coffre.oter(id); },
  sauver() { if (!this.tm) this.tm = setTimeout(() => this.ecrire(), 150); },
  /* Heure de la table : décalage avec l'appareil du MJ, pour qu'une horloge mal réglée ne gagne pas toujours */
  dec: 0,
  temps() { return this.last = Math.max(Date.now() + this.dec, this.last + 1); },
  creer(t, f, id) {
    id = id || uid(t[0]); const ts = this.temps(), d = { id, c: this.s.camp, t, m: 1, f: {} };
    for (const k in f) d.f[k] = [f[k], ts];
    this.s.docs[id] = d; if (t === "img") this.imgs.add(id); delete this.cache[id]; this.apres(id); return id;
  },
  mettre(id, f) {
    const d = this.s.docs[id]; if (!d) return; const ts = this.temps();
    for (const k in f) d.f[k] = [f[k], ts];
    if (d.t === "img") this.imgs.add(id);
    delete this.cache[id]; this.apres(id);
  },
  apres(id) { this.sauver(); for (const t of this.pousse) t.envoyer(id); Nuage.noter(this.s.docs[id]); this.cb(id, false); },
  /* Suppression réelle si personne d'autre n'a la fiche, sinon fiche vidée et marquée supprimée */
  oublier(id) {
    const d = this.s.docs[id]; if (!d) return;
    if (!this.miroir && !Nuage.c && !d.sh && !(this.s.tables[d.c]?.sync && this.partageable(d))) { delete this.s.docs[id]; delete this.cache[id]; this.oterImg(id); this.sauver(); return; }
    const f = { del: true }; for (const k in d.f) if (!["del", "pub", "cree"].includes(k)) { const v = d.f[k][0]; f[k] = Array.isArray(v) ? [] : typeof v === "string" ? "" : typeof v === "object" ? {} : v; } this.mettre(id, f);
  },
  viderTable(c) { for (const [k, d] of Object.entries(this.s.docs)) if (d.c === c) { delete this.s.docs[k]; delete this.cache[k]; if (d.t === "img") this.oterImg(k); } delete this.s.moi[c]; delete this.s.tables[c]; this.ecrire(); },
  partageable(d) { return !!(d && (PARTAGES[d.t] || (AVEC_PUB[d.t] && (d.f.pub?.[0] || d.sh)))); },
  /* Version envoyée à la table : sans secrets, et vidée si la fiche est redevenue privée */
  publique(d) {
    const f = {}, cache = AVEC_PUB[d.t] && !d.f.pub?.[0];
    for (const k in d.f) if (!PRIVES[k] && (!cache || k === "pub" || k === "del")) f[k] = d.f[k];
    return { id: d.id, c: d.c, t: d.t, f };
  },
  valide(r) {
    return r && typeof r === "object" && /^[\w-]{2,60}$/.test(r.id) && TYPES.includes(r.t) && r.f && typeof r.f === "object" && !Array.isArray(r.f) && !(r.t === "img" && String(r.f.d?.[0] || "").length > 200000);
  },
  /* Retourne true si la version locale contient des champs plus récents que la version reçue */
  fusionner(r, prive) {
    if (!this.valide(r)) return false;
    if (!prive && !PARTAGES[r.t] && !AVEC_PUB[r.t]) return false;
    let d = this.s.docs[r.id], change = false, devant = false;
    if (!d) { d = this.s.docs[r.id] = { id: r.id, c: r.c, t: r.t, f: {} }; change = true; }
    if (d.t !== r.t || d.c !== r.c) return false;
    if (prive && r.m) d.m = 1;
    if (prive && r.sh) d.sh = 1;
    for (const k of Object.keys(r.f)) {
      if (!/^\w{1,20}$/.test(k) || k === "__proto__" || (PRIVES[k] && !prive)) continue;
      const v = r.f[k]; if (!Array.isArray(v) || typeof v[1] !== "number") continue;
      const a = d.f[k];
      if (!a || v[1] > a[1]) { d.f[k] = [v[0], v[1]]; change = true; this.last = Math.max(this.last, v[1]); }
      else if (v[1] < a[1]) devant = true;
    }
    const p = prive ? d : this.publique(d);
    for (const k in p.f) if (!r.f[k]) devant = true;
    if (AVEC_PUB[d.t] && !d.m && d.f.pub && !d.f.pub[0]) d.f = { pub: d.f.pub, ...(d.f.del ? { del: d.f.del } : {}) };
    if (prive && d.t === "table" && normCode(d.c) === d.c && !this.s.tables[d.c]) this.s.tables[d.c] = { nom: String(d.f.nom?.[0] || "Table"), sync: !!d.f.sync?.[0], role: d.f.mjk?.[0] ? "mj" : "" };
    if (prive && !this.s.camp && this.s.tables[d.c]) { this.s.camp = d.c; this.s.role = this.s.tables[d.c].role || ""; }
    if (change) { Nuage.noter(d); if (d.t === "img") this.imgs.add(r.id); delete this.cache[r.id]; this.sauver(); this.cb(r.id, true); if (!prive) this.miroir?.envoyer(r.id); else for (const t of this.pousse) if (t !== this.miroir) t.envoyer(r.id); }
    return devant;
  },
  de(t) { const c = this.s.camp; return Object.values(this.s.docs).filter(d => d.t === t && d.c === c && !d.f.del?.[0]); },
  /* o : true (tout) ou { tables: [codes], sans: [types], compact } */
  exporter(o) {
    if (o === true) o = {}; const l = o?.tables || (o ? Object.keys(this.s.tables) : [this.s.camp]), codes = new Set(l.filter(c => this.s.tables[c] && !this.s.tables[c].demo)), sans = o?.sans || [];
    /* Un joueur n'exporte pas ce que les autres ont choisi de cacher */
    const montrer = d => { if (d.t !== "pj" || d.m || this.s.tables[d.c]?.role === "mj") return d; const v = d.f.vis?.[0] || {}, f = { ...d.f }, qui = this.s.moi[d.c]; for (const k in CACHES) if (Array.isArray(v[k]) ? !v[k].includes(qui) : v[k]) for (const x of CACHES[k]) delete f[x]; for (const k of ["inv", "sorts"]) if (Array.isArray(f[k]?.[0])) f[k] = [f[k][0].filter(x => Array.isArray(x?.vu) ? x.vu.includes(qui) : !x?.hi), f[k][1]]; return { ...d, f }; };
    const docs = Object.values(this.s.docs).filter(d => codes.has(d.c) && !sans.includes(d.t)).map(montrer).sort((a, b) => a.id < b.id ? -1 : 1).map(d => ({ ...d, f: Object.fromEntries(Object.keys(d.f).sort().map(k => [k, d.f[k]])) }));
    const tables = Object.fromEntries([...codes].sort().map(c => { const { mdp, ...t } = this.s.tables[c]; return [c, t]; })), moi = Object.fromEntries([...codes].sort().filter(c => this.s.moi[c]).map(c => [c, this.s.moi[c]]));
    return JSON.stringify({ app: "compagnon-jdr", v: 1, tables, moi, docs });
  },
  importer(txt) {
    const o = JSON.parse(txt);
    if (o.app !== "compagnon-jdr" || !Array.isArray(o.docs)) throw new Error("format");
    let n = 0;
    for (const c in o.tables || {}) if (normCode(c) === c) this.s.tables[c] = this.s.tables[c] || { nom: String(o.tables[c]?.nom || "Table"), sync: false, ...(o.tables[c]?.role === "joueur" ? { role: "joueur" } : {}) };
    for (const d of o.docs) if (this.valide(d) && this.s.tables[d.c]) { this.fusionner(d, true); if (d.m) this.s.docs[d.id].m = 1; n++; }
    for (const c in o.moi || {}) if (this.s.tables[c] && !this.s.moi[c] && this.s.docs[o.moi[c]]?.t === "pj") this.s.moi[c] = o.moi[c];
    if (!this.s.camp) this.s.camp = Object.keys(this.s.tables)[0] || "";
    this.ecrire(); return n;
  }
};
addEventListener("pagehide", () => Store.s && Store.ecrire());
document.addEventListener("visibilitychange", () => document.hidden && Store.s && Store.ecrire());

/* ---------- Transport 1 : salon chiffré par code, via des relais MQTT publics et gratuits ----------
   Les messages sont chiffrés (AES-GCM) avec une clé tirée du code de table : le relais ne voit que du bruit. */
const RELAIS = ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt"];
const te = new TextEncoder(), td = new TextDecoder();
const hex = b => [...b].map(x => x.toString(16).padStart(2, "0")).join("");
const mstr = s => { const b = te.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
function paquet(entete, corps) {
  const l = []; let n = corps.length;
  do { let x = n % 128; n = n >> 7; if (n) x |= 128; l.push(x); } while (n);
  const o = new Uint8Array(1 + l.length + corps.length); o[0] = entete; o.set(l, 1); o.set(corps, 1 + l.length); return o;
}
class LienMqtt {
  constructor(url, sujet, recu, etat) { Object.assign(this, { url, sujet, recu, etat, essai: 0, ok: false, stop: false }); this.ouvrir(); }
  ouvrir() {
    if (this.stop) return; clearTimeout(this.rt);
    let ws; try { ws = new WebSocket(this.url, "mqtt"); } catch { return this.retenter(); }
    this.ws = ws; ws.binaryType = "arraybuffer"; this.buf = new Uint8Array(0);
    const garde = setTimeout(() => ws.close(), 12000);
    ws.onopen = () => ws.send(paquet(0x10, [...mstr("MQTT"), 4, 2, 0, 50, ...mstr("jdr" + uid())]));
    ws.onmessage = e => { this.vu = Date.now(); const a = new Uint8Array(e.data), b = new Uint8Array(this.buf.length + a.length); b.set(this.buf); b.set(a, this.buf.length); this.buf = b; this.lire(garde); };
    ws.onclose = () => { clearTimeout(garde); clearInterval(this.ping); if (this.ws !== ws) return; this.ok = false; this.etat(); this.retenter(); };
    ws.onerror = () => {};
  }
  retenter() { if (this.stop) return; clearTimeout(this.rt); this.rt = setTimeout(() => this.ouvrir(), Math.min(30000, 1000 * 2 ** this.essai++) * (0.7 + Math.random() * 0.6)); }
  lire(garde) {
    const ws0 = this.ws;
    for (;;) {
      const b = this.buf; if (b.length < 2) return;
      let n = 0, m = 1, i = 1, x; do { if (i >= b.length) return; x = b[i++]; n += (x & 127) * m; m *= 128; } while (x & 128 && i < 5);
      if (b.length < i + n) return;
      const type = b[0] >> 4, q = (b[0] >> 1) & 3, c = b.slice(i, i + n); this.buf = b.slice(i + n);
      if (type === 2) {
        if (c[1]) { this.ws.close(); return; }
        clearTimeout(garde); this.ws.send(paquet(0x82, [0, 1, ...mstr(this.sujet + "/#"), 0]));
        this.ping = setInterval(() => { if (Date.now() - this.vu > 95000) ws0.close(); else if (ws0.readyState === 1) ws0.send(new Uint8Array([0xC0, 0])); }, 35000);
      } else if (type === 9) { this.ok = true; this.essai = 0; this.etat(true); }
      else if (type === 3) { const l = (c[0] << 8) + c[1], s = td.decode(c.slice(2, 2 + l)); this.recu(s, c.slice(2 + l + (q ? 2 : 0))); }
    }
  }
  publier(s, corps, garder) {
    if (!this.ok || this.ws.readyState !== 1) return; const t = mstr(s), o = new Uint8Array(t.length + corps.length); o.set(t); o.set(corps, t.length);
    this.ws.send(paquet(garder ? 0x31 : 0x30, o));
  }
  fermer() { this.stop = true; clearTimeout(this.rt); clearInterval(this.ping); try { this.ws?.close(); } catch {} }
}
class SalonCode {
  constructor(code, etat, relais, mdp = "", porte = false) { this.code = code; this.mdp = mdp; this.porte = porte; this.etatCb = etat; this.relais = relais || RELAIS; this.att = new Map(); this.vus = new Map(); this.liens = []; this.init(); }
  async init() {
    if (!globalThis.crypto?.subtle || !globalThis.WebSocket) { this.erreur = "Synchro impossible ici : ouvre l'appli en https ou dans l'APK."; return this.etatCb(); }
    const mat = await crypto.subtle.importKey("raw", te.encode(this.code + (this.mdp ? "\n" + this.mdp : "")), "PBKDF2", false, ["deriveBits"]);
    const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: te.encode("compagnon-jdr-1"), iterations: 150000 }, mat, 384));
    this.cle = await crypto.subtle.importKey("raw", bits.slice(0, 32), "AES-GCM", false, ["encrypt", "decrypt"]);
    this.sujet = "cjdr1/" + hex(bits.slice(32));
    if (this.fini) return;
    this.liens = this.relais.map(u => { const l = new LienMqtt(u, this.sujet, (s, c) => this.recu(s, c), neuf => { this.etatCb(); if (neuf) this.bonjour(l); }); return l; });
    this.reveil = () => { if (!document.hidden) for (const l of this.liens) if (!l.ok) { l.essai = 0; l.ouvrir(); } };
    addEventListener("online", this.reveil); document.addEventListener("visibilitychange", this.reveil);
  }
  get ok() { return this.liens.some(l => l.ok); }
  async chiffrer(o) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, this.cle, te.encode(JSON.stringify(o)))), r = new Uint8Array(12 + c.length); r.set(iv); r.set(c, 12); return r; }
  async bonjour(l) { l.publier(this.sujet + "/h", await this.chiffrer({ h: Store.s.dev, t: Date.now(), mj: Store.s.tables[this.code]?.role === "mj" ? 1 : 0 }), false); setTimeout(() => this.rattraper(), 2500); }
  /* Réponse du MJ à une arrivée : son heure sert de référence */
  async heure() { const c = await this.chiffrer({ k: Date.now(), h: Store.s.dev }); for (const l of this.liens) l.publier(this.sujet + "/h", c, false); }
  /* Entrée d'une table protégée : dit seulement qu'il faut le mot de passe */
  async talon() { const d = Store.s.docs["table-" + this.code]; if (!d) return; const f = {}; for (const k of ["vr", "ve", "nom"]) if (d.f[k]) f[k] = d.f[k]; const c = await this.chiffrer({ id: d.id, c: d.c, t: "table", f }); for (const l of this.liens) l.publier(this.sujet + "/d/" + d.id, c, true); }
  /* Efface du relais les copies de la table laissées sous l'ancienne adresse */
  async vider() { for (const d of Object.values(Store.s.docs)) if (d.c === this.code && Store.partageable(d) && d.t !== "table") for (const l of this.liens) l.publier(this.sujet + "/d/" + d.id, new Uint8Array(0), true); await this.talon(); }
  /* Après connexion ou à l'arrivée de quelqu'un : renvoie ce que les autres n'ont pas encore */
  rattraper(tout) {
    if (this.porte) return void this.talon();
    let n = 0;
    for (const d of Object.values(Store.s.docs)) if (d.c === this.code && Store.partageable(d)) {
      const v = Math.max(0, ...Object.values(Store.publique(d).f).map(x => x[1])), manque = () => tout || (this.vus.get(d.id) || 0) < v;
      if (!manque()) continue;
      /* Les images, plus lourdes, partent ensuite et seulement si personne d'autre ne les a renvoyées */
      if (d.t === "img") setTimeout(() => { if (!this.fini && manque()) this.envoyer(d.id); }, 1500 + 300 * n++ + Math.random() * 1500); else this.envoyer(d.id);
    }
  }
  async recu(sujet, corps) {
    if (corps.length < 13) return;
    let o; try { o = JSON.parse(td.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: corps.slice(0, 12) }, this.cle, corps.slice(12)))); } catch { return; }
    if (sujet.endsWith("/h")) { if (o.k) { if (o.h !== Store.s.dev && Store.s.tables[this.code]?.role !== "mj") Store.dec = Math.abs(o.k - Date.now()) > 2500 ? o.k - Date.now() : 0; return; } if (o.h !== Store.s.dev) { if (Store.s.tables[this.code]?.role === "mj") this.heure(); clearTimeout(this.rat); this.vus.clear(); this.rat = setTimeout(() => this.rattraper(), 400 + Math.random() * 1500); } return; }
    if (this.porte || !Store.valide(o) || o.c !== this.code) return;
    this.vus.set(o.id, Math.max(this.vus.get(o.id) || 0, ...Object.values(o.f).map(x => +x?.[1] || 0)));
    if (Store.fusionner(o)) this.envoyer(o.id);
  }
  envoyer(id) {
    if (this.porte || verrou()) return; const d = Store.s.docs[id]; if (!d || d.c !== this.code || !Store.partageable(d)) return;
    if (AVEC_PUB[d.t] && d.f.pub?.[0]) d.sh = 1;
    clearTimeout(this.att.get(id));
    this.att.set(id, setTimeout(async () => { this.att.delete(id); if (!this.ok) return; const p = await this.chiffrer(Store.publique(Store.s.docs[id])); for (const l of this.liens) l.publier(this.sujet + "/d/" + id, p, true); }, 180));
  }
  fermer() { this.fini = true; for (const l of this.liens) l.fermer(); if (this.reveil) { removeEventListener("online", this.reveil); document.removeEventListener("visibilitychange", this.reveil); } }
}

/* ---------- Transport 2 : base de données de la page Claude (version publiée sur claude.ai) ---------- */
class SalonBase {
  constructor(db, chemin, prive, filtre, etat) {
    Object.assign(this, { prive, filtre, etatCb: etat, file: new Map(), ok: false, col: db.collection(chemin) });
    this.fin = this.col.onSnapshot(s => {
      const sur = !s.metadata.fromCache;
      for (const c of s.docChanges()) { if (c.type === "removed" || c.doc.metadata.hasPendingWrites) continue; let o; try { o = JSON.parse(c.doc.data().j); } catch { continue; } if (o && this.filtre(o) && Store.fusionner(o, this.prive) && sur) this.envoyer(o.id); }
      if (sur && !this.ok) { this.ok = true; const la = new Set(s.docs.map(d => d.id)); for (const d of Object.values(Store.s.docs)) if (!la.has(d.id)) this.envoyer(d.id); }
      this.etatCb();
    }, e => { this.ok = false; this.erreur = "La synchro s'est arrêtée (" + (e?.code || "erreur") + ")."; this.etatCb(); });
  }
  envoyer(id) {
    const d = Store.s.docs[id]; if (!this.ok || !d || !this.filtre(d) || (!this.prive && !Store.partageable(d))) return;
    if (!this.prive && AVEC_PUB[d.t] && d.f.pub?.[0]) d.sh = 1;
    const q = this.file.get(id) || {}; this.file.set(id, q); q.sale = true; if (q.tm || q.cours) return;
    q.tm = setTimeout(() => this.vider(id, q), 500);
  }
  async vider(id, q) {
    q.tm = 0; q.sale = false; q.cours = true; const d = Store.s.docs[id];
    try { await this.col.doc(id).set({ j: JSON.stringify(this.prive ? d : Store.publique(d)) }); this.erreur = ""; }
    catch (e) { if (e?.code === "invalid_argument") this.erreur = this.prive ? "" : "Lecture seule : demande au propriétaire de t'inviter comme Éditeur."; else if (e?.code === "unavailable" || e?.code === "resource_exhausted") { q.sale = true; } this.etatCb(); }
    q.cours = false; if (q.sale && !this.fini) q.tm = setTimeout(() => this.vider(id, q), 1500);
  }
  fermer() { this.fini = true; this.fin?.(); }
}

/* ---------- Mot de passe de table ----------
   Il change l'adresse et la clé du salon : avec le code seul, on ne voit rien et on ne peut rien envoyer.
   La fiche de la table porte un numéro de verrou (vr) et un contrôle de frappe très court (ve), jamais le mot de passe. */
const verrou = () => { const t = Store.s.tables[Store.s.camp], d = Store.s.docs["table-" + Store.s.camp]; if (!t?.sync || globalThis.JDR_CLAUDE) return false; const v = +d?.f.vr?.[0] || 0; return v > (t.vr || 0) && !!d.f.ve?.[0]; };
async function controle(code, mdp) { const m = await crypto.subtle.importKey("raw", te.encode(mdp), "PBKDF2", false, ["deriveBits"]); return hex(new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: te.encode("jdr-mdp-" + code), iterations: 150000 }, m, 256))).slice(0, 4); }
async function poserMdp(mdp) {
  const c = Store.s.camp, t = Store.s.tables[c], id = "table-" + c, anc = Synchro.salon, vr = (t.vr || 0) + 1;
  Store.mettre(id, { vr, ve: mdp ? await controle(c, mdp) : "" }); t.vr = vr; t.mdp = mdp; if (!t.sync) { t.sync = true; Store.mettre(id, { sync: true }); } Store.ecrire();
  /* Les présents reçoivent l'annonce dans l'ancien salon avant qu'il ferme, puis le relais est vidé */
  if (anc?.ok) { await new Promise(r => setTimeout(r, 900)); if (mdp && anc.vider) { await anc.vider(); await new Promise(r => setTimeout(r, 400)); } } Synchro.maj();
}

const Synchro = {
  salon: null, base: null, moi: null, sur: () => {},
  async demarrer() {
    for (let i = 0; globalThis.JDR_CLAUDE && !globalThis.claude?.use && i < 60; i++) await new Promise(r => setTimeout(r, 100));
    const use = globalThis.claude?.use; if (!use) { this.sansBase = !!globalThis.JDR_CLAUDE; return this.maj(); }
    try {
      const [db, user] = await Promise.all([use("db"), use("user")]);
      if (db) { this.base = db; const id = await user?.id?.(); if (id) { Store.miroir = new SalonBase(db, "data/users/" + id, true, d => TYPES.includes(d.t) && !Store.s.tables[d.c]?.demo, () => this.sur()); Store.pousse.add(Store.miroir); } }
    } catch {}
    this.sansBase = !this.base; this.maj();
  },
  /* Ouvre ou ferme le salon selon la table courante */
  maj() {
    const c = Store.s.camp, t = Store.s.tables[c], ve = t?.sync ? c : "", veut = ve && ve + "|" + (t.mdp || "");
    if (this.cur === veut && (this.salon || !veut)) return this.sur();
    if (this.salon) { Store.pousse.delete(this.salon); this.salon.fermer(); this.salon = null; } this.porte?.fermer(); this.porte = null; Store.dec = 0;
    this.cur = veut;
    if (veut) {
      if (this.base) this.salon = new SalonBase(this.base, "tables/" + ve + "/docs", false, d => d.c === ve, () => this.sur());
      else if (globalThis.JDR_CLAUDE || globalThis.claude?.use) { this.cur = null; return this.sur(); }
      else { this.salon = new SalonCode(ve, () => this.sur(), globalThis.JDR_RELAIS, t.mdp || "");
        /* Le MJ garde l'entrée : qui arrive avec le code seul apprend qu'il faut un mot de passe */
        if (t.mdp && t.role === "mj") this.porte = new SalonCode(ve, () => {}, globalThis.JDR_RELAIS, "", true); }
      Store.pousse.add(this.salon);
    }
    this.sur();
  },
  etat() {
    if (Store.s.tables[Store.s.camp]?.demo) return ["local", "Mode démo"];
    if (!Store.s.tables[Store.s.camp]?.sync) return ["local", "Sur cet appareil"];
    if (this.sansBase) return ["err", "Synchro indisponible ici : connecte-toi à Claude."];
    if (verrou()) return ["err", "Mot de passe demandé"];
    if (this.salon?.erreur) return ["err", this.salon.erreur];
    return this.salon?.ok ? ["ok", "Table en ligne"] : ["att", "Connexion…"];
  }
};
