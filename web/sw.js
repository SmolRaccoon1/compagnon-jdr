/* Met l'appli en cache pour jouer hors ligne. Change VERSION à chaque mise à jour. */
const VERSION = "jdr-11";
const FICHIERS = ["./", "index.html", "style.css", "sorts.js", "donnees.js", "pictos.js", "en-donnees.js", "en-interface.js", "i18n.js", "synchro.js", "moteur.js", "cartes.js", "ecrans.js", "feuilles.js", "images.js", "aidedd.js", "pnj.js", "table.js", "fil.js", "lien.js", "hors.js", "plateau.js", "pictos2.js", "simple.js", "sauvegarde.js", "actions.js", "manifest.webmanifest", "icone-192.png", "icone-512.png", "fonts/jersey-15.woff", "fonts/fira-400.woff", "fonts/fira-500.woff", "fonts/fira-700.woff"];
self.addEventListener("install", e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())));
/* Réseau d'abord, cache si hors ligne */
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("index.html"))));
});
