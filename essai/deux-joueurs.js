// Deux navigateurs séparés, le site en ligne, les vrais relais publics
const { chromium } = require("playwright");
const URL_ = "https://smolraccoon1.github.io/compagnon-jdr/";
const RELAIS = ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt", "wss://mqtt.eclipseprojects.io/mqtt", "wss://test.mosquitto.org:8081/mqtt"];
let ko = 0; const ok = (n, c, x = "") => { console.log((c ? "OK    " : "ECHEC ") + n + " " + x); if (!c) ko++; };
(async () => {
  const b = await chromium.launch(), mk = async loc => { const c = await b.newContext({ viewport: { width: 375, height: 812 }, locale: loc }), p = await c.newPage(); p.err = []; p.on("pageerror", e => p.err.push(e.message)); await p.goto(URL_); return p; };
  const a = await mk("fr-FR"), z = await mk("en-GB");
  for (const u of RELAIS) console.log("relais", u, await a.evaluate(u => new Promise(r => { const t = Date.now(), w = new WebSocket(u, "mqtt"); const f = x => r(x + " " + (Date.now() - t) + " ms"); w.onopen = () => { f("ouvert"); w.close(); }; w.onerror = () => f("refusé"); setTimeout(() => f("sans réponse"), 12000); }), u));
  const t0 = Date.now(); await a.click("text=Essayer avec un exemple"); await a.waitForTimeout(400); await a.click(".top .nt"); await a.click("text=Partager cette table");
  await a.waitForFunction(() => Synchro.etat()[0] === "ok", null, { timeout: 40000 }).catch(() => {}); ok("joueur 1 en ligne", await a.evaluate(() => Synchro.etat()[0] === "ok"), (Date.now() - t0) + " ms");
  console.log("liens", JSON.stringify(await a.evaluate(() => Synchro.salon.liens.map(l => [l.url, l.ok]))));
  const code = await a.evaluate(() => Store.s.camp); await a.click("dialog [data-do=fermer]"); await a.waitForTimeout(1500);
  const t1 = Date.now(); await z.fill("#u_code", code); await z.click("text=Join"); await z.waitForFunction(() => groupe().length === 3, null, { timeout: 40000 }).catch(() => {});
  ok("joueur 2 voit les 3 fiches", await z.evaluate(() => groupe().length) === 3, (Date.now() - t1) + " ms");
  const id = await a.evaluate(() => moi().id), pv = await a.evaluate(() => moi().pv);
  const t2 = Date.now(); await a.evaluate(i => ACT.pv(i, "-1"), id); await z.waitForFunction(([i, v]) => D(i)?.pv === v, [id, pv - 1], { timeout: 20000 }).catch(() => {}); ok("PV modifiés par 1, vus par 2", await z.evaluate(i => D(i)?.pv, id) === pv - 1, (Date.now() - t2) + " ms");
  const t3 = Date.now(); await z.evaluate(i => ACT.pv(i, "-5"), id); await a.waitForFunction(([i, v]) => D(i)?.pv === v, [id, pv - 6], { timeout: 20000 }).catch(() => {}); ok("PV modifiés par 2, vus par 1", await a.evaluate(i => D(i)?.pv, id) === pv - 6, (Date.now() - t3) + " ms");
  // 1 coupe tout ; 3 arrive ensuite : la table doit survivre grâce aux messages conservés
  await a.context().close(); await z.context().close(); const n = await mk("fr-FR"); const t4 = Date.now(); await n.fill("#u_code", code); await n.click("text=Rejoindre"); await n.waitForFunction(() => groupe().length === 3, null, { timeout: 40000 }).catch(() => {}); ok("joueur 3 arrive seul et retrouve la table", await n.evaluate(() => groupe().length) === 3, (Date.now() - t4) + " ms");
  ok("aucune erreur", ![a, z, n].some(p => p.err.length)); await b.close(); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
