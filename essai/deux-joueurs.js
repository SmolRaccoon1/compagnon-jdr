// Trois navigateurs séparés, le site en ligne, les vrais relais publics
const { chromium } = require("playwright");
const URL_ = "https://smolraccoon1.github.io/compagnon-jdr/";
let ko = 0; const ok = (n, c, x = "") => { console.log((c ? "OK    " : "ECHEC ") + n + " " + x); if (!c) ko++; };
(async () => {
  const b = await chromium.launch(), mk = async loc => { const c = await b.newContext({ viewport: { width: 375, height: 812 }, locale: loc }), p = await c.newPage(); p.err = []; p.on("pageerror", e => p.err.push(e.message)); await p.goto(URL_); await p.waitForTimeout(500); return p; };
  const E = (p, f, a) => p.evaluate(f, a), att = (p, f, a) => p.waitForFunction(f, a, { timeout: 25000 }).then(() => true, () => false);
  const m = await mk("fr-FR"); await m.click(".ch2 .m"); await m.waitForTimeout(300); await m.click(".top .nt"); await m.click("text=Partager cette table"); ok("MJ en ligne", await att(m, () => Synchro.etat()[0] === "ok")); await m.waitForTimeout(1500); const code = await E(m, () => Store.s.camp);
  const join = async loc => { const p = await mk(loc); await p.fill("#u_code", code); await p.click(loc === "fr-FR" ? "text=Rejoindre" : "text=Join"); await att(p, () => Synchro.etat()[0] === "ok"); await p.waitForTimeout(1500); return p; };
  const a = await join("fr-FR"), z = await join("en-GB"); await a.click(".ch2 .m"); ok("rôle MJ protégé par la clé", await att(a, () => UI.sh?.[0] === "clemj")); await E(a, () => ACT.fermer()); await a.click(".ch2 .j"); await z.click(".ch2 .j");
  const pj = (p, n) => E(p, n => { const i = creerPj({ nom: n, cl: "Guerrier", niv: 3, base: tableau("Guerrier"), or: { pp: 0, po: 20, pe: 0, pa: 0, pc: 0 }, inv: [{ id: "o1", n: "Potion de guérison", q: 2, dg: "2d4+2" }] }); Store.s.moi[Store.s.camp] = i; rendre(); return i; }, n);
  const A = await pj(a, "Ana"), B = await pj(z, "Bob"); ok("le MJ voit les deux fiches", await att(m, () => groupe().length === 2)); await att(a, i => !!D(i), B);
  await E(z, i => ACT.vis(i, "pv"), B); ok("PV cachés aux autres", await att(a, i => cache(D(i), "pv"), B));
  await E(a, ([x, y]) => envoyerEch({ de: x, a: y, txt: "Tiens", don: [{ ...D(x).inv[0], q: 1 }], dmo: { po: 5 } }), [A, B]); ok("offre reçue", await att(z, () => nonLus() === 1)); await E(z, () => ACT.echok(mesEch()[0].id)); ok("échange conclu des deux côtés", await att(a, i => D(i).or.po === 25 && D(i).inv[0].q === 1, A));
  await E(m, () => { ACT.ajgroupe(); ACT.aucbt("Gobelin"); ACT.debut(); ACT.inimanq(); }); ok("combat visible, états seulement", await att(a, () => D(CO())?.on && D(CO()).l.some(x => x.e === 4)));
  await E(m, () => { const x = fight().l.find(y => y.mo); setCb(x.id, { pv: 0, tu: groupe()[0].id }); ACT.ouvrir("bilan"); ACT.bilgo("1"); }); ok("bilan reçu", await att(z, () => bilans().length === 1 && statsDe(groupe()[0].id).tu === 1));
  await E(m, () => { const i = creerPnj({ typ: "vendeur", lieu: 2, cat: ["av"] }); M(i, { pub: true }); }); ok("boutique montrée, sans secret", await att(z, () => tous("gens").length === 1 && !tous("gens")[0].fic.pv));
  ok("aucune erreur", ![m, a, z].some(p => p.err.length), [m, a, z].flatMap(p => p.err).join(" ; ")); await b.close(); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
