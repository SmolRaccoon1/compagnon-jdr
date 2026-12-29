// La vraie copie GitHub, depuis le site en ligne, avec la clé temporaire de cette exécution, sur une branche d'essai supprimée à la fin
const { chromium } = require("playwright");
const URL_ = "https://smolraccoon1.github.io/compagnon-jdr/", R = process.env.GITHUB_REPOSITORY, K = process.env.CLE, B = "essai-sauvegarde";
let ko = 0; const ok = (n, c, x = "") => { console.log((c ? "OK    " : "ECHEC ") + n + " " + x); if (!c) ko++; };
const api = (ch, o = {}) => fetch("https://api.github.com/repos/" + R + ch, { ...o, headers: { Authorization: "Bearer " + K, Accept: "application/vnd.github+json" } });
(async () => {
  await api("/git/refs/heads/" + B, { method: "DELETE" }); const m = await (await api("/git/ref/heads/main")).json(); ok("branche d'essai", (await api("/git/refs", { method: "POST", body: JSON.stringify({ ref: "refs/heads/" + B, sha: m.object.sha }) })).status === 201);
  const b = await chromium.launch(), mk = async () => { const c = await b.newContext({ viewport: { width: 375, height: 812 }, locale: "fr-FR" }), p = await c.newPage(); p.err = []; p.on("pageerror", e => p.err.push(e.message)); await p.goto(URL_); await p.waitForTimeout(1200); return p; };
  try {
    const a = await mk(); await a.click(".ch2 .m"); await a.waitForTimeout(300); ok("dépôt public refusé", /public/.test(await a.evaluate(([r, k]) => Nuage.brancher(r, k), [R, K]))); ok("mauvaise clé refusée", /Clé refusée/.test(await a.evaluate(r => Nuage.brancher(r, "github_pat_faux"), R)));
    await a.evaluate(() => { const i = creerPj({ nom: "Essai Éàç", cl: "Barde", niv: 3, base: tableau("Barde") }); const c = document.createElement("canvas"); c.width = c.height = 420; const g = c.getContext("2d"); for (let k = 0; k < 40; k++) { g.fillStyle = `hsl(${k * 9} 60% 50%)`; g.fillRect(k * 10, k * 7, 90, 90); } poserImage(i, { d: c.toDataURL("image/webp", .7), pub: true }); });
    const go = (p, tout) => p.evaluate(async ([r, k, b, t]) => { Nuage.c = Nuage.c || { r, k, b, essai: 1 }; await Nuage.passer(t); return Nuage.err; }, [R, K, B, tout]);
    ok("première copie", !await go(a, true), await a.evaluate(() => Nuage.err)); await a.evaluate(() => M(groupe()[0].id, { pv: 5 })); ok("seconde copie, même fichier", !await go(a));
    const z = await mk(); ok("reprise sur un autre appareil", !await go(z, true)); ok("fiche, photo et rôle retrouvés", await z.evaluate(() => { const p = groupe()[0]; return !!p && p.nom === "Essai Éàç" && p.pv === 5 && !!brute(p.id) && estMJ(); }));
    await z.evaluate(() => M(groupe()[0].id, { pv: 2 })); await go(z); ok("retour vers le premier appareil", !await go(a) && await a.evaluate(() => groupe()[0].pv === 2)); ok("aucune erreur", !a.err.length && !z.err.length, [...a.err, ...z.err].join(" ; "));
  } finally { ok("branche d'essai supprimée", (await api("/git/refs/heads/" + B, { method: "DELETE" })).status === 204); await b.close(); }
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(String(e.message).slice(0, 400)); process.exit(1); });
