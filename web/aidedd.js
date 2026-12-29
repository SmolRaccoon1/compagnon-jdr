"use strict";
/* Import d'un personnage du Character Builder d'AideDD (fichier XML, règles 2014).
   Le fichier contient du HTML mal imbriqué dans les textes : on lit donc balise par balise, sans analyseur XML strict. */
const AD_ARMURE = ["Aucune", "Matelassée", "Cuir", "Cuir clouté", "Peaux", "Chemise de mailles", "Écailles", "Cuirasse", "Demi-plate", "Broigne", "Cotte de mailles", "Clibanion", "Harnois"];
const AD_ARME = "|Mains nues|Bâton|Dague|Gourdin|Hachette|Javeline|Lance|Marteau léger|Masse d'armes|Massue|Serpe|Arbalète légère|Arc court|Fléchette|Fronde|Cimeterre|Coutille|Épée à deux mains|Épée courte|Épée longue|Fléau|Fouet|Hache à deux mains|Hache d'armes|Hallebarde|Lance d'arçon|Maillet d'armes|Marteau de guerre|Morgenstern|Pic de guerre|Pique|Rapière|Trident|Arbalète de poing|Arbalète lourde|Arc long|Filet|Sarbacane".split("|");
const AD_OUTIL = "|Kit d'empoisonneur|Kit d'herboriste|Kit de contrefaçon|Kit de déguisement|Outils de navigateur|Outils de voleur|Chalemie|Cor|Cornemuse|Flûte|Flûte de pan|Luth|Lyre|Tambour|Tympanon|Viole|Dés|Jeu d'échecs|Jeu de cartes|Jeu de plateau|Matériel d'alchimiste|Matériel de brasseur|Matériel de calligraphe|Matériel de peintre|Outils de bijoutier|Outils de bricoleur|Outils de cartographe|Outils de charpentier|Outils de cordonnier|Outils de forgeron|Outils de maçon|Outils de menuisier|Outils de potier|Outils de souffleur de verre|Outils de tanneur|Outils de tisserand|Ustensiles de cuisinier|Véhicule terrestre|Véhicule aquatique".split("|");
const AD_OBJET = "|Acide (fiole)|Antidote|Bélier portable|Billes (sac de 1000)|Boîte d'allume-feu|Bougie|Boulier|Sacoche|Cadenas|Carquois|Chaîne (3 m)|Chevalière|Chausse-trappes (20)|Cire à cacheter|Cloche|Coffre|Corde en chanvre (15 m)|Corde en soie (15 m)|Couverture|Craie|Eau bénite|Échelle (3 m)|Encre (bouteille)|Étui à carreaux|Étui à cartes ou parchemins|Feu grégeois|Fiole|Flasque|Focaliseur arcanique, baguette|Focaliseur arcanique, bâton|Focaliseur arcanique, boule de cristal|Focaliseur arcanique, orbe|Focaliseur arcanique, sceptre|Focaliseur druidique, baguette d'if|Focaliseur druidique, bâton|Focaliseur druidique, branche de gui|Focaliseur druidique, totem|Gamelle|Gourde|Grappin|Grimoire|Huile (flasque)|Lampe|Lanterne sourde|Lanterne à capote|Livre|Longue-vue|Loupe|Marteau|Marteau de forgeron|Kit d'escalade|Balance de marchand|Matériel de pêche|Menottes|Billes de fronde|Carreaux|Flèches|Aiguilles de sarbacane|Palan|Papier|Parchemin vierge|Parfum (fiole)|Pelle|Perche (3 m)|Miroir en acier|Pied-de-biche|Piège à mâchoires|Pierre à aiguiser|Pioche de mineur|Piton|Plume d'écriture|Pointes en fer (10)|Poison (fiole)|Pot en fer|Potion de guérison|Rations (1 jour)|Robes|Sablier|Sac|Sac à dos|Sac de couchage|Sacoche à composantes|Savon|Seau|Sifflet|Symbole sacré, amulette|Symbole sacré, emblème|Symbole sacré, reliquaire|Tente|Torche|Trousse de soins|Vêtements communs|Costume|Vêtements fins|Vêtements de voyage|Tonneau|Panier|Cruche|Bouteille".split("|");
const AD_LOT = { 55: 20, 56: 20, 57: 20, 58: 50 };
const AD_RACE = { "nain des montagnes": "Nain des hauts pics", "elfe des bois": "Elfe des clairières", "elfe noir drow": "Elfe des profondeurs", "halfelin robuste": "Halfelin trapu", "gnome des forets": "Gnome des fourrés", "elfe noir": "Elfe des profondeurs", drow: "Elfe des profondeurs", "demi orc": "Demi-orque", "humain don": "Humain adaptable", "humain variante": "Humain adaptable", "humain variant": "Humain adaptable", "variant human": "Humain adaptable", "human variant": "Humain adaptable", nain: "Nain des collines", elfe: "Haut-elfe", halfelin: "Halfelin pied-léger", gnome: "Gnome des roches", dragonborn: "Drakéide", human: "Humain", "human feat": "Humain adaptable", "high elf": "Haut-elfe", "wood elf": "Elfe des clairières", "dark elf": "Elfe des profondeurs", "hill dwarf": "Nain des collines", "mountain dwarf": "Nain des hauts pics", "lightfoot halfling": "Halfelin pied-léger", "stout halfling": "Halfelin trapu", "half elf": "Demi-elfe", "half orc": "Demi-orque", "rock gnome": "Gnome des roches", "forest gnome": "Gnome des fourrés", tiefling: "Tieffelin" };
const AD_CLASSE = { barbarian: "Barbare", bard: "Barde", cleric: "Clerc", druid: "Druide", sorcerer: "Ensorceleur", fighter: "Guerrier", wizard: "Magicien", monk: "Moine", warlock: "Occultiste", ranger: "Rôdeur", rogue: "Roublard" };
const AD_ALIGN = ["Loyal bon", "Loyal neutre", "Loyal mauvais", "Neutre bon", "Neutre", "Neutre mauvais", "Chaotique bon", "Chaotique neutre", "Chaotique mauvais"];
const AD_CAR = ["for", "dex", "con", "int", "sag", "cha"];

function lireAidedd(txt) {
  if (!/<character[\s>]/.test(txt)) throw new Error("format");
  const deco = s => s.replace(/<br\s*\/?>/gi, "\n").replace(/<\/?[a-z][^>]*>/gi, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&amp;/g, "&").trim();
  const tousB = t => [...txt.matchAll(new RegExp("<" + t + "(\\s[^>]*)?>([\\s\\S]*?)</" + t + ">", "g"))].map(m => ({ a: m[1] || "", v: deco(m[2]), b: m[2] })), un = t => tousB(t)[0]?.v || "", nb = (t, d = 0) => { const v = parseInt(un(t), 10); return isNaN(v) ? d : v; };
  const attr = (a, n) => { const m = a.match(new RegExp(n + '="([^"]*)"')); return m ? m[1] : ""; }, liste = t => un(t).split(",").map(x => parseInt(x, 10) || 0);
  const al = [], f = {}, rx = un("race"), rp = plat(rx), cx = un("class"), niv = cl01(nb("level", 1), 1, 20);
  f.race = Object.keys(RACES).find(r => plat(r) === rp) || AD_RACE[rp] || Object.keys(RACES).find(r => r !== "Humain" && r !== "Autre" && rp.includes(plat(r))) || "Autre"; f.raceP = ""; f.rx = null;
  if (f.race === "Autre") { f.raceP = rx || "Race inconnue"; al.push(X(`Race « ${f.raceP} » hors liste : ajoute ses bonus fixes de caractéristiques dans la colonne Autres, et ses traits en capacités.`, `Race "${f.raceP}" isn't in the list: add its fixed ability bonuses in the Other column, and its traits as features.`)); }
  f.cl = Object.keys(CLASSES).find(c => plat(c) === plat(cx)) || AD_CLASSE[plat(cx)] || "";
  if (!f.cl) { f.cl = "Guerrier"; al.push(X(`Classe « ${cx || "?"} » non gérée : Guerrier est mis à la place, à corriger.`, `Class "${cx || "?"}" isn't supported: Fighter is used instead, please fix it.`)); }
  f.niv = niv; f.base = { for: nb("str", 10), dex: nb("dex", 10), con: nb("con", 10), int: nb("int", 10), sag: nb("wis", 10), cha: nb("cha", 10) }; f.aut = zero();
  /* aug_carac0, 1, 2 : indice de la caractéristique augmentée de 1 (au niveau 1, bonus raciaux au choix) */
  let pv = 0, trous = false, dons = [];
  for (const { a, b } of tousB("lvl")) {
    const l = +attr(a, "lvl"); if (!l || l > niv) continue; const v = t => { const m = b.match(new RegExp("<" + t + ">(-?\\d+)<")); return m ? +m[1] : -1; };
    const h = v("hp_brut"); if (h > 0) pv += h; else trous = true;
    if (l > 1 && v("feat_custom") >= 0) { dons.push(l); continue; }
    for (const t of ["aug_carac0", "aug_carac1", "aug_carac2"]) { const c = AD_CAR[v(t)]; if (c) f.aut[c]++; }
  }
  if (dons.length) al.push(X(`Don choisi au niveau ${dons.join(", ")} : AideDD n'enregistre qu'un numéro. Ajoute-le en capacité, avec son éventuel +1.`, `Feat taken at level ${dons.join(", ")}: AideDD only stores a number. Add it as a feature, with its +1 if any.`));
  f.comp = {}; for (const { v } of tousB("skillsProf")) for (const x of v.split(",")) { const c = COMPS[parseInt(x, 10)]; if (c) f.comp[c[0]] = 1; }
  const choix = tousB("classCustom").filter(x => x.v !== "" && +x.v >= 0);
  if (f.cl === "Roublard") { for (const { a, v } of choix) if (+attr(a, "id") < 4) { const c = COMPS[+v]; if (c) f.comp[c[0]] = 2; } } else if (choix.length) al.push(X("Certains choix de classe (expertise, terrain, invocations…) ne sont pas repris : vérifie tes compétences et capacités.", "Some class choices (expertise, terrain, invocations…) aren't imported: check your skills and features."));
  const cp = un("classPath"), k0 = CLASSES[f.cl]; f.sous = !!cp && (plat(k0.sous).includes(plat(cp)) || plat(cp).includes(plat(k0.sous))); if (cp && !f.sous && /[a-z]/i.test(cp)) al.push(X(`Sous-classe « ${cp} » hors SRD : ajoute ses capacités par un lien AideDD, dans Modifier.`, `Subclass "${cp}" is outside the SRD: add its features by hand.`));
  f.sc = cp && !f.sous && /[a-z]/i.test(cp) ? { n: cp.replace(/\|/g, "/").slice(0, 80), cl: f.cl, cap: [] } : null;
  if (!cp && niv >= 3) al.push(X(`Sous-classe non indiquée dans le fichier : coche « ${k0.sous} » si c'est la tienne, sinon ajoute ses capacités.`, `No subclass in the file: tick "${T(k0.sous)}" if it's yours, otherwise add its features.`));
  /* Équipement */
  const ar = nb("armor"); f.arm = AD_ARMURE[ar] || "Aucune"; if (f.arm === "Aucune" && f.cl === "Barbare") f.arm = "Défense sans armure (CON)"; if (f.arm === "Aucune" && f.cl === "Moine") f.arm = "Défense sans armure (SAG)"; if (f.arm === "Aucune" && f.cl === "Ensorceleur" && f.sous) f.arm = "Armure de mage / draconique";
  f.bcl = nb("shield") > 0; f.cab = 0; f.arms = []; f.inv = []; f.caps = [];
  const obj = (n, q, x = {}) => { if (n && q > 0) { const o = OBJETS.find(y => y[0] === n); f.inv.push({ id: uid("o"), n, q, w: 0, ...(o?.[2] ? { dg: o[2] } : {}), ...x }); } };
  const st1 = [un("styleCombat1"), un("styleCombat2")].filter(x => x !== ""), archer = st1.includes("0");
  if (archer) f.caps.push({ id: uid("k"), n: X("Style de combat : archerie", "Fighting Style: Archery"), tx: X("+2 au toucher à distance, déjà compté sur tes armes.", "+2 to hit at range, already counted on your weapons."), t: "P", max: 0, r: "l" });
  if (st1.includes("1")) { f.caps.push({ id: uid("k"), n: X("Style de combat : défense", "Fighting Style: Defense"), tx: X("+1 à la CA en armure, déjà compté.", "+1 AC in armor, already counted."), t: "P", max: 0, r: "l" }); if (ar > 0) f.cab = 1; }
  if (st1.some(x => x !== "0" && x !== "1")) al.push(X("Style de combat non reconnu : ajoute-le en capacité.", "Fighting style not recognized: add it as a feature."));
  const wq = liste("weaponQ"); liste("weapon").forEach((w, i) => { const n = AD_ARME[w]; if (!n) return; const b = ARMES.find(x => x.n === n); f.arms.push(b ? { n, b: n, ...(archer && /distance/.test(b.p) ? { bt: 2 } : {}) } : { n, d: "1", ty: n === "Filet" ? "" : "perforant", p: n === "Filet" ? "lancer 1,50/4,50 m" : "distance 7,50/30 m" }); if (wq[i] > 1) obj(n + "s", wq[i]); });
  const iq = liste("itemQ"); liste("item").forEach((x, i) => obj(AD_OBJET[x], (iq[i] ?? 1) * (AD_LOT[x] || 1))); liste("tools").forEach(x => obj(AD_OUTIL[x], 1)); for (const x of un("itemX").split(/,(?![^(]*\))/)) if (x.trim()) obj(x.trim()[0].toUpperCase() + x.trim().slice(1), 1);
  f.or = { pp: nb("pp"), po: nb("gp"), pe: nb("ep"), pa: nb("sp"), pc: nb("cp") };
  /* Sorts */
  const idx = {}; for (const s of SORTS_L) { idx[plat(s.n)] = s.n; idx[plat(EN[s.n] || s.n)] = s.n; } f.sorts = []; f.psorts = []; const hors = []; let prets = 0;
  for (const { a, v } of [...tousB("innateSpell"), ...tousB("knownSpell")]) for (const nom of v.split(",").map(x => x.trim()).filter(Boolean)) {
    let n = idx[plat(nom)] || nomLibre(nom); if (!n) { n = nom[0].toUpperCase() + nom.slice(1).replace(/\|/g, "/"); if (!f.psorts.some(s => s.n === n)) { f.psorts.push({ n, niv: cl01(attr(a, "lvl"), 0, 9), tps: "A", us: "u", ad: 1, tx: "Hors SRD : complète la portée, les dés et l'effet." }); hors.push(n); } }
    if (!f.sorts.some(s => s.n === n)) f.sorts.push({ n, p: true });
  }
  if (hors.length) al.push(X(`${hors.length} sort${hors.length > 1 ? "s" : ""} hors SRD, sans description : ${hors.join(", ")}.`, `${hors.length} spell${hors.length > 1 ? "s" : ""} outside the SRD, with no description: ${hors.join(", ")}.`));
  /* Identité et textes */
  f.nom = un("name") || `${cx} ${rx}`; f.px = nb("xp"); f.align = AD_ALIGN[nb("alignment", -1)] || ""; f.hist = [un("background"), un("backSpe")].filter(Boolean).join(", ");
  f.langues = [...new Set([...tousB("languages"), ...tousB("toolsProf")].flatMap(x => x.v.split(",")).map(x => x.trim()).filter(Boolean))].join(", ");
  const ph = [["Âge", "age"], ["Taille", "height"], ["Poids", "weight"], ["Yeux", "eyes"], ["Peau", "skin"], ["Cheveux", "hair"]].map(([n, t]) => un(t) && un(t) !== "0" ? n + " : " + un(t) : "").filter(Boolean).join(", ");
  f.notes = [["Apparence", [ph, un("appearance")].filter(Boolean).join("\n")], ["Traits", un("traits")], ["Idéaux", un("ideals")], ["Liens", un("bonds")], ["Défauts", un("flaws")], ["Histoire", un("backstory")], ["Capacités", un("features")], ["Alliés", un("allies")], ["Trésor", un("treasure")]].filter(x => x[1]).map(x => x[0] + "\n" + x[1]).join("\n\n");
  /* Contrôles avec les calculs de l'appli */
  const essai = { ...structuredClone(DEF.pj), ...structuredClone(f) }, k = calc(essai), total = Math.max(niv, pv + k.m.con * niv + (k.ra.pvn ? niv : 0) + (f.cl === "Ensorceleur" && f.sous ? niv : 0));
  f.pva = trous || total === k.pvm; f.pvm = f.pva ? k.pvm : total; if (trous) al.push(X("PV absents du fichier pour certains niveaux : maximum calculé avec la moyenne.", "HP missing for some levels: maximum worked out from the average."));
  if (k.cl.prep) for (const s of f.sorts) { const x = SORT(essai, s.n); if (x?.niv && ++prets > k.prep) s.p = false; }
  if (Object.values(f.base).every(v => v === 10)) al.push(X("Toutes les caractéristiques valent 10 dans le fichier : pense à les répartir.", "Every ability is 10 in the file: remember to assign them."));
  return { f, al };
}
async function fichierAidedd(fi) {
  const b = await fi.arrayBuffer(); let t = new TextDecoder("utf-8").decode(b); if (t.includes("\ufffd")) t = new TextDecoder("windows-1252").decode(b); if (/<character[\s>]/.test(t)) analyserAidedd(t); else recevoir(t);
}
function analyserAidedd(t) { try { UI.d = { ad: lireAidedd(t) }; haut = true; rendre(); } catch (e) { dire("Ce fichier n'est pas un personnage du Character Builder d'AideDD."); } }

SH.aidedd = () => {
  const r = UI.d.ad;
  if (!r) return ["Importer d'AideDD", `<p>Sur AideDD, ouvre ton personnage dans le Character Builder et enregistre-le en local : tu obtiens un fichier XML.</p><label class="fl" style="font-size:16px;color:inherit">Fichier XML<input type="file" id="fxml" accept=".xml,text/xml,application/xml,text/plain"></label>${brou("Ou colle son contenu", "xt", { zone: 1, ph: "<builder>…" })}${btn("Lire le texte collé", "adlire", "p")}<p class="mu">Règles 2014. Le format du créateur 2024 n'est pas garanti.</p>`];
  const p = { ...structuredClone(DEF.pj), ...structuredClone(r.f) }, k = calc(p), g = groupe().filter(x => estMJ() || x.m || x.id === Store.s.moi[Store.s.camp]);
  return [p.nom, `<div style="display:flex;gap:14px;align-items:center">${vign("", P_CL[p.cl], "pj")}<div><h3>${esc(nomRace(p))}, ${esc(p.cl.toLowerCase())} niveau ${p.niv}</h3><p class="mu" data-nt="1">${esc(p.hist)}</p></div></div>
  <table class="st m6"><thead><tr>${CARS.map(([, n]) => `<th>${n.slice(0, 3).toUpperCase()}</th>`).join("")}</tr></thead><tbody><tr>${CARS.map(([c]) => `<td>${k.car[c]}<small>${sg(k.m[c])}</small></td>`).join("")}</tr></tbody></table>
  <p>${k.pvm} PV, CA ${k.ca}. ${Object.keys(p.comp).length} compétences, ${p.sorts.length} sorts, ${p.arms.length} armes, ${p.inv.length} objets.</p>
  ${r.al.length ? `<div><h3>À vérifier</h3>${r.al.map(a => `<p data-nt="1" style="padding:9px 0;border-bottom:1px solid var(--li)">${esc(a)}</p>`).join("")}</div>` : `<p>Tout a été reconnu.</p>`}
  ${btn("Créer ce personnage", "adcreer", "p")}${g.length ? `<div><p class="mu" style="margin-bottom:6px">Ou mettre à jour un personnage (garde ses PV actuels, son sac, son or et sa photo)</p><div class="et">${g.map(x => `<button class="tg" data-do="admaj|${x.id}">${esc(x.nom || "Sans nom")}</button>`).join("")}</div></div>` : ""}`];
};
