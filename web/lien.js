"use strict";
/* Ajout d'un sort, d'un objet magique ou d'une race depuis une page d'AideDD.
   L'appli ne contient aucun de ces textes : la page est lue à la demande, puis rangée dans la fiche du joueur.
   APK : lecture directe. Navigateur : le site bloque souvent la lecture par une autre page, on colle alors le texte de la page. */
const LI_CL = "Artificier|Barbare|Barde|Clerc|Druide|Ensorceleur|Guerrier|Magicien|Moine|Occultiste|Sorcier|Paladin|Rôdeur|Roublard|Artificer|Bard|Cleric|Druid|Sorcerer|Wizard|Warlock|Ranger";
const LI_FIN = new RegExp(`^(?:(?:${LI_CL})[\\s,]*)+$|^(?:(?:${LI_CL})[\\s,]*)*(?:Player.s Handbook|Dungeon Master.s Guide|Xanathar|Tasha|Elemental Evil|Princes of|Sword Coast|Mordenkainen|Fizban|Explorer.s|Eberron|Strixhaven|Acquisitions|Unearthed|Free Basic|System Reference)|^(?:Sorts|Spells|Objets magiques|Magic Items) D&D|^Traduit par|^\\[? ?(?:EN|VO|FR) ?\\]?$`, "i");
const LI_ECO = [["abj", /^abj/], ["div", /^div/], ["enc", /^ench/], ["évo", /^evoc/], ["ill", /^illu/], ["inv", /^(invoc|conj)/], ["néc", /^n[ée]cro/], ["tra", /^trans/]];
const lienAide = u => { try { const x = new URL(String(u || "").trim()); return /^https?:$/.test(x.protocol) && /^(www\.)?aidedd\.org$/.test(x.hostname) && !x.port && !x.username ? "https://www.aidedd.org" + x.pathname + x.search : ""; } catch { return ""; } };

/* Page HTML vers lignes de texte. \u0003 : titre, \u0001 : ligne qui commence par un nom en gras */
function pageEnTexte(html) {
  const d = new DOMParser().parseFromString(html, "text/html"), bloc = /^(P|DIV|H[1-6]|LI|UL|OL|TR|TABLE|ARTICLE|SECTION|BLOCKQUOTE|DT|DD)$/; let o = "";
  const va = n => {
    if (n.nodeType === 3) { o += n.data.replace(/\s+/g, " "); return; } if (n.nodeType !== 1 || /^(SCRIPT|STYLE|NAV|IFRAME|NOSCRIPT|ASIDE|FOOTER|FORM|IMG|SVG|TEMPLATE)$/i.test(n.tagName)) return;
    const t = n.tagName; if (t === "BR") { o += "\n"; return; } if (bloc.test(t)) o += "\n"; if (/^H[1-6]$/.test(t)) o += "\u0003" + (+t[1] < 4 ? "\u0004" : ""); if (/^(STRONG|B)$/.test(t) && /(^|\n)\s*$/.test(o)) o += "\u0001"; n.childNodes.forEach(va); if (t === "TD" || t === "TH") o += " "; if (bloc.test(t)) o += "\n";
  };
  const h = d.querySelector("h1"); va(d.querySelector("article") || h?.parentElement || d.body); return o;
}
const liNet = s => s.replace(/[\u0001\u0003\u0004]/g, "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").replace(/ ([.,])/g, "$1").trim();
const liBloc = l => l.join("\n").replace(/\|/g, "/").slice(0, 8000);
const liMetre = s => s.replace(/(\d+(?:[.,]\d+)?) ?m[èe]tres?/gi, "$1 m").replace(/(\d+(?:[.,]\d+)?) ?feet/gi, "$1 ft");
const LI_CAR = [["for", "Force|Strength"], ["dex", "Dextérité|Dexterity"], ["con", "Constitution"], ["int", "Intelligence"], ["sag", "Sagesse|Wisdom"], ["cha", "Charisme|Charisma"]];

function lireSort(L) {
  const li = L.findIndex(x => /^(niveau|level) ?\d|^(sort|tour) (mineur|de magie)|cantrip/i.test(x)); if (li < 1) return null; const tete = L[li], val = r => { const x = L.find(y => r.test(y)); return x ? liMetre(x.replace(r, "").replace(/^\s*:\s*/, "").trim()) : ""; };
  const inc = val(/^(Temps d.incantation|Casting Time)/i), po = val(/^(Portée|Range)/i), co = val(/^(Composantes|Components)/i), du = val(/^(Durée|Duration)/i); if (!inc) return null;
  const a = L.findIndex(x => /^(Durée|Duration)\s*:/i.test(x)) + 1; let b = L.findIndex((x, j) => j > a && LI_FIN.test(x)); if (b < 0) b = L.length; const tl = liBloc(L.slice(a, b)); if (!a || !tl) return null;
  const nm = L[li - 1].replace(/\|/g, "/").slice(0, 80), niv = cl01(tete.match(/\d/)?.[0] || 0, 0, 9), ec = plat(tete.replace(/^.*?(-|–|—|\d(st|nd|rd|th)?.level|cantrip)/i, "")), [bas, haut] = tl.split(/(?:Aux niveaux supérieurs|À plus haut niveau|At Higher Levels)/i);
  const sv = LI_CAR.find(([, n]) => new RegExp(`(?:sauvegarde de|sauvegarde d.) ?(?:${n})|(?:${n}) saving throw`, "i").test(bas)), des = bas.match(/(\d+)d(\d+)(?: ?\+ ?\d+)?/), att = /attaque (?:au corps à corps |à distance )?avec un sort|attaque de sort|spell attack/i.test(bas);
  const so = /(récupère|regagne|regains?|rend)[^.]{0,60}(points? de vie|hit points)/i.test(bas), dgt = /dégâts|damage/i.test(bas), ty = bas.match(/\d+d\d+[^.]{0,30}?(?:dégâts|points de dégâts) (?:de |d.)?(acide|foudre|feu|froid|force|poison|radiants?|nécrotiques?|psychiques?|tonnerre|contondants?|perforants?|tranchants?)/i);
  const up = haut && haut.match(/(?:augment\w+|supplémentaires?|increases?)[^.]{0,60}?(\d+d\d+)/i);
  const tps = /bonus/i.test(inc) ? "B" : /réaction|reaction/i.test(inc) ? "R" : /^1? ?action/i.test(inc) ? "A" : inc.slice(0, 40);
  return { k: "sort", n: nm, niv, ec: LI_ECO.find(x => x[1].test(ec.trim()))?.[0] || "", tps, inc, po: po.slice(0, 60), du: du.slice(0, 60), co: ["V", "S", "M"].filter(c => new RegExp("(^|[ ,])" + c + "\\b").test(co)).join(""), cot: co, c: /concentration/i.test(du), r: /rituel|ritual/i.test(tete), us: so ? "s" : des && dgt ? "d" : "u", jet: att ? "att" : sv ? sv[0].toUpperCase() + (/moitié|half/i.test(bas) ? "½" : "") : "", dg: des && (dgt || so) ? des[0].replace(/ /g, "") + (ty ? " " + ty[1].toLowerCase() : "") : "", up: up ? up[1] : "", tx: tl };
}
function lireMagie(L) {
  const r = /\b(très rare|peu commun|peu courant|commun|courant|rare|légendaire|artefact|rareté variable|very rare|uncommon|common|legendary|artifact|rarity varies)e?\b/i, li = L.findIndex((x, j) => j && x.length < 160 && r.test(x) && /^(arme|armure|anneau|baguette|bâton|sceptre|parchemin|potion|objet merveilleux|weapon|armor|ring|wand|staff|rod|scroll|wondrous)/i.test(x)); if (li < 1) return null;
  let b = L.findIndex((x, j) => j > li + 1 && LI_FIN.test(x)); if (b < 0) b = L.length; const tx = liBloc(L.slice(li + 1, b)); if (!tx) return null;
  const ef = [], v = [...tx.matchAll(/bonus de \+(\d)[^.]{0,20}?(?:à|aux?) ([^.]{0,90})/gi), ...tx.matchAll(/\+(\d) bonus to ([^.]{0,90})/gi)][0];
  if (v) { if (/\bCA\b|classe d.armure|\bAC\b|armor class/i.test(v[2])) ef.push({ k: "ca", v: +v[1] }); if (/(jets? de )?sauvegardes?|saving throws/i.test(v[2])) ef.push({ k: "sv", v: +v[1] }); }
  return { k: "objet", n: L[li - 1].replace(/\|/g, "/").slice(0, 80), cat: L[li], al: /lien|attunement|harmonisation/i.test(L[li]), tx: L[li] + "\n" + tx, ef };
}
function lireRace(R) {
  const gras = R.some(x => x.includes("\u0001")), L = R.map(x => ({ h: x.includes("\u0003"), g: x.includes("\u0001"), t: liNet(x) })).filter(x => x.t), deb = L.findIndex(x => /^Augmentation (de|des) caractéristiques?/i.test(x.t)); if (deb < 0) return null;
  const vide = n => ({ n, b: {}, v: 0, t: [], choix: "" }), grp = [vide("")]; let g = grp[0], aut = null;
  for (let j = deb; j < L.length; j++) {
    const x = L[j]; if (/^(Traduit par|Sorts D&D|Règles 2014)/i.test(x.t)) break;
    if (x.h || (!gras && x.t.length < 45 && !/[.:,;!?]$/.test(x.t) && L.slice(j + 1, j + 5).some(y => /^Augmentation (de|des) caractéristiques?/i.test(y.t)))) { grp.push(g = vide(x.t)); aut = null; continue; }
    const m = (x.g || !gras) && x.t.match(/^([A-ZÀ-ÝŒ][^.:!?]{1,48})\s?[.:]\s*(.+)$/); if (!m) { if (aut && !x.h && !/^En tant que/i.test(x.t) && x.t.length < 700 && g.t.length) g.t[aut - 1] += "\n" + x.t; continue; }
    const [, n, tx] = m, p = plat(n); aut = null;
    if (/^augmentation/.test(p)) { if (/(toutes|chacune de) vos/i.test(tx)) for (const [c] of LI_CAR) g.b[c] = +(tx.match(/de (\d)/)?.[1] || 1); for (const [c, no] of LI_CAR) { const z = tx.match(new RegExp(`(?:${no})(?: augmente(?:nt)?)? de (\\d)`, "i")); if (z) g.b[c] = +z[1]; } if (/au choix|de votre choix/i.test(tx)) g.choix = tx; }
    else if (/^vitesse$/.test(p)) { const z = tx.match(/(\d+(?:[.,]\d+)?) ?m/); if (z) g.v = parseFloat(z[1].replace(",", ".")); if (tx.split(".").length > 2) aut = g.t.push(n + ". " + tx); }
    else if (!/^(age|alignement|taille|sous races?)$/.test(p)) aut = g.t.push(n + ". " + tx);
  }
  const h1 = L.slice(0, deb).filter(x => !x.h && x.t.length < 40), nom = (R.titre || h1[0]?.t || "Race").replace(/\s*\*$/, "").replace(/\|/g, "/").slice(0, 60), av = grp.slice(1).filter(x => x.t.length || Object.keys(x.b).length);
  return { k: "race", n: nom, base: grp[0], sous: av };
}
/* Page de classe ou d'extension : sous-classes et capacités, niveau lu dans le texte.
   Sur les pages de classe, une flèche précède chaque sous-classe ; ailleurs on se fie aux titres. */
function lireSousClasses(R) {
  const L = R.map(x => ({ h: x.includes("\u0003"), g: x.includes("\u0004"), t: liNet(x) })).filter(x => x.t), html = L.some(x => x.h), fl = L.some(x => x.t.startsWith("➥")), niv = t => { const m = t.match(/\bniveaux? (\d+)/i); return m ? +m[1] : 0; };
  const titre = j => { const x = L[j], y = L[j + 1]; return html ? x.h : x.t.startsWith("➥") || (x.t.length < 60 && /^[A-ZÀ-ÝŒ]/.test(x.t) && !/[.:;,!?]$/.test(x.t) && !!y && y.t.length > 60); };
  const T = L.map((x, j) => j).filter(titre), bl = T.map((j, z) => { const f = T[z + 1] ?? L.length, tx = []; for (const x of L.slice(j + 1, f)) { if (/^(Traduit par|Partagez|Commentaires)/i.test(x.t)) break; if (!/^[\d\s+–-]+$/.test(x.t)) tx.push(x.t); } return { n: L[j].t.replace(/^➥\s*/, "").replace(/\s*\(v\d+\)$/, "").replace(/\|/g, "/").slice(0, 80), g: L[j].g, f: L[j].t.startsWith("➥"), tx: tx.join("\n"), niv: niv(tx.join(" ")) }; });
  const o = []; let c = null;
  bl.forEach((x, z) => {
    const s = fl ? x.f : html ? x.g : !x.niv && bl[z + 1]?.niv > 0 && bl[z + 1].niv <= 3; if (s) return o.push(c = { n: x.n, cap: [] }); if (!c || !x.tx) return;
    const t = x.tx.replace(/action bonus/gi, "\u0002"); c.cap.push({ n: x.n, niv: Math.min(20, x.niv || c.cap[c.cap.length - 1]?.niv || 0), t: /votre réaction/i.test(t) ? "R" : /\u0002/.test(t) && !/en plus de/i.test(t) ? "B" : /(utiliser|dépenser|par|avec) (votre |une )?action\b/i.test(t) ? "A" : "P", tx: x.tx.slice(0, 6000) });
  });
  const l = o.filter(x => x.cap.length > 1 && x.cap.some(y => y.niv)).slice(0, 40); if (!l.length) return null;
  const tt = plat((R.titre || "") + " " + L.slice(0, 8).filter(x => x.t.length < 80).map(x => x.t).join(" ")), cl = Object.keys(CLASSES).find(x => new RegExp("\\b" + plat(x) + "s?\\b").test(tt)) || "";
  for (const x of l) x.mg = x.cap.some(y => /^incantation/i.test(y.n) && /magicien/i.test(y.tx)) ? 1 : 0;
  return { k: "sousc", n: R.titre || "Sous-classes", cl, l };
}
/* Reconnaît la page d'après son contenu, texte collé ou HTML */
function lirePageAide(brut) {
  const html = /<(html|body|div|h1)[\s>]/i.test(brut), t = html ? pageEnTexte(brut) : brut, R = t.split("\n").filter(x => liNet(x)), L = R.map(liNet);
  if (html) R.titre = liNet(new DOMParser().parseFromString(brut, "text/html").querySelector("h1")?.textContent || "");
  return lireSort(L) || (L.some(x => /^Augmentation (de|des) caractéristiques?/i.test(x)) ? lireRace(R) : null) || lireSousClasses(R) || lireMagie(L);
}
const fusRace = (r, j) => { const s = r.sous[j], b = { ...r.base.b }; if (s) for (const c in s.b) b[c] = (b[c] || 0) + s.b[c]; return { n: s ? s.n : r.n, b, v: s?.v || r.base.v || 9, t: [...r.base.t, ...(s ? s.t : [])].map(x => x.slice(0, 2000)), choix: [r.base.choix, s?.choix].filter(Boolean).join(" ") }; };
/* Même sort déjà connu de l'appli : on garde ses calculs et on y ajoute le texte complet */
const sortConnu = (s, u) => { const v = decodeURIComponent(u.match(/[?&]v[fo]=([^&]+)/)?.[1] || ""); return SORTS_L.find(x => !MODIF.has(x.n) && [plat(x.n), plat(EN[x.n] || x.n)].some(y => y === plat(s.n) || (v && y === plat(v)))); };

/* ---------- Lecture d'un lien ---------- */
const Page = {
  att: {}, n: 0,
  lire(u) {
    const A = globalThis.AndroidJDR;
    if (A?.lirePage) return new Promise((ok, ko) => { const i = "p" + ++this.n; this.att[i] = [ok, ko]; setTimeout(() => this.recue(i, null), 25000); A.lirePage(u, i); });
    if (globalThis.JDR_CLAUDE || WEBC()) return Promise.reject(new Error("bloque"));
    return fetch(u, { credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout?.(12000) }).then(r => r.ok ? r.text() : Promise.reject(new Error("" + r.status)));
  },
  recue(i, t) { const a = this.att[i]; if (!a) return; delete this.att[i]; t ? a[0](t) : a[1](new Error("vide")); }
};
globalThis.pageLue = (i, t) => Page.recue(i, t);

SH.lien = i => {
  const p = D(i), r = UI.d.r, u = lienAide(UI.d.lu); if (!p) return ["", ""];
  if (!r) return ["Ajouter depuis AideDD", `<p>Colle le lien d'un sort, d'un objet magique, d'une race ou d'une sous-classe, extensions comprises.</p>${brou("Lien AideDD", "lu", { ph: "https://www.aidedd.org/dnd/sorts.php?vf=…" })}${btn(UI.d.lg ? "Lecture de la page…" : "Lire la page", "lienlire|" + i, "p", UI.d.lg ? "disabled" : "")}
    ${UI.d.le ? `<p class="al"><b>${esc(UI.d.le)}</b></p>` : ""}${UI.d.lm ? `<ol class="lst"><li>${u ? `<a class="bt s a" href="${esc(u)}" target="_blank" rel="noopener noreferrer">Ouvrir la page</a>` : "Ouvre la page sur AideDD."}</li><li>Sélectionne tout son texte et copie-le.</li><li>Colle-le ici.</li></ol>${brou("Texte de la page", "lt", { zone: 1 })}${btn("Lire ce texte", "lientxt|" + i, "p")}` : `<p>${btn("Je préfère coller le texte de la page", "brou|lm|1", "s")}</p>`}
    <p class="mu">Le texte va seulement dans ta fiche. Si ta table est partagée, les autres le voient aussi, sauf si tu le caches.</p>`];
  if (r.k === "sousc") {
    const j = r.l.length === 1 ? 0 : UI.d.ls === undefined ? -1 : Math.min(+UI.d.ls || 0, r.l.length - 1), s = r.l[j], lp = u ? `<p><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">Page AideDD</a></p>` : "";
    return ["Sous-classes", `${r.cl && r.cl !== p.cl ? `<p class="al">Cette page parle d'une autre classe que la tienne.</p>` : ""}<div><p class="mu" style="margin-bottom:6px">Laquelle ?</p><div class="et">${r.l.map((x, z) => `<button class="tg" data-nt="1" aria-pressed="${z === j}" data-do="brou|ls|${z}">${esc(x.n)}</button>`).join("")}</div></div>${s ? `${btn("Prendre cette sous-classe", "liensous|" + i, "p")}${s.mg ? `<p class="mu">Elle donne des sorts : tes emplacements sont calculés.</p>` : ""}${s.cap.map(c => `<div><h3 data-nt="1">${esc(c.n)}</h3><p class="mu">Niveau ${c.niv || nivSous(p.cl)}</p><p class="dsc" data-nt="1">${esc(c.tx)}</p></div>`).join("")}` : ""}${lp}${btn("Autre lien", "lienraz")}`];
  }
  const src = u ? `<p><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">Page AideDD</a></p>` : "", tx = t => `<p class="dsc" data-nt="1">${esc(t)}</p>`, v24 = /\/(spell|magic-item)\//.test(u) ? `<p class="al">Cette page suit les règles 2024. Ta fiche suit celles de 2014.</p>` : "";
  if (r.k === "sort") { const c = sortConnu(r, u); return [r.n, `${v24}<div class="et"><span class="tg">${r.niv ? "Niveau " + r.niv : "Sort mineur"}</span>${r.ec ? `<span class="tg">${ECOLES[r.ec]}</span>` : ""}${[r.inc.length < 40 ? r.inc : TEMPS[r.tps] || "", r.po, r.du].filter(Boolean).map(x => `<span class="tg" data-nt="1">${esc(x)}</span>`).join("")}${r.dg ? `<span class="tg r" data-nt="1">${esc(r.dg)}</span>` : ""}${r.jet ? `<span class="tg c">${r.jet === "att" ? "Attaque de sort" : "Sauvegarde " + r.jet.replace("½", "")}</span>` : ""}</div>${tx(r.tx)}${c ? `<p class="mu">Ce sort existe déjà dans l'appli : ses jets sont gardés, le texte complet est ajouté.</p>` : `<p class="mu">Jets et dés sont devinés d'après le texte. Vérifie-les ensuite avec « Compléter ce sort ».</p>`}${src}${btn("Ajouter à mes sorts", "liensort|" + i, "p")}${btn("Autre lien", "lienraz")}`]; }
  if (r.k === "objet") return [r.n, `${v24}${tx(r.tx)}${r.ef.length ? `<p><b>Bonus reconnus, comptés une fois l'objet équipé</b></p><div class="et">${effH(r)}</div>` : ""}${src}${btn("Mettre dans le sac", "lienobj|" + i, "p")}${btn("Autre lien", "lienraz")}`];
  const j = Math.min(+(UI.d.ls || 0), Math.max(0, r.sous.length - 1)), z = fusRace(r, r.sous.length ? j : -1);
  return [r.n, `${r.sous.length ? `<div><p class="mu" style="margin-bottom:6px">Laquelle ?</p><div class="et">${r.sous.map((s, x) => `<button class="tg" data-nt="1" aria-pressed="${x === j}" data-do="brou|ls|${x}">${esc(s.n)}</button>`).join("")}</div></div>` : ""}<div class="et">${CARS.filter(([c]) => z.b[c]).map(([c, n]) => `<span class="tg c">${n} ${sg(z.b[c])}</span>`).join("")}<span class="tg">Vitesse ${m_(z.v)}</span></div>${z.choix ? `<p class="al">Bonus au choix : ajoute-les dans la colonne Autres de ta fiche.</p>` : ""}${z.t.map(tx).join("")}${src}${btn("Prendre cette race", "lienrace|" + i, "p")}${btn("Autre lien", "lienraz")}`];
};
SH.sousc = i => {
  const p = D(i); if (!p) return ["", ""]; const s = p.sc?.cl === p.cl ? p.sc : null, f = i + "/sc/"; if (!s) return ["Nouvelle sous-classe", `${brou("Nom", "scn")}${btn("Créer", "souscree|" + i, "p")}`];
  return [s.n || "Sous-classe", `${champ("Nom", f + "n", s.n)}${CLASSES[p.cl].type ? "" : `<label class="ck"><input type="checkbox" data-c="${i}/sc/mg" ${s.mg ? "checked" : ""}> Elle donne des sorts de magicien (un tiers du niveau)</label>`}${s.cap.map((c, j) => `<details class="sf"><summary><b data-nt="1">${esc(c.n || "?")}</b> <small>Niveau ${+c.niv || 1}</small></summary><div class="gp" style="margin-top:10px">${champ("Nom", `${f}cap/${j}/n`, c.n)}<div class="g2">${champ("Niveau", `${f}cap/${j}/niv`, +c.niv || 1, { n: 1 })}${champ("Type", `${f}cap/${j}/t`, c.t || "P", { ch: Object.entries(TY) })}</div>${champ("Effet", `${f}cap/${j}/tx`, c.tx, { zone: 1 })}${btn("Retirer", `souscap|${i}|${j}`, "d s")}</div></details>`).join("")}${btn(ic("plus") + "Capacité", `souscap|${i}|`, "v")}<div class="rg">${btn("Supprimer la sous-classe", "soussup|" + i, "d")}${btn("Terminé", "fermer", "p")}</div>`];
};
const ACT_LIEN = {
  sousch(i, v) { const p = D(i), av = [p.pv, calc(p).pvm]; M(i, { sous: v === "s", ...(p.sc ? { sc: { ...p.sc, off: v === "c" ? 0 : 1 } } : {}) }); ajuster(i, av); },
  souscree(i) { const n = String(UI.d.scn || "").trim().replace(/\|/g, "/").slice(0, 80); if (!n) return dire("Donne un nom."); const p = D(i), av = [p.pv, calc(p).pvm]; M(i, { sous: false, sc: { n, cl: p.cl, cap: [], src: "" } }); ajuster(i, av); },
  souscap(i, j) { const s = D(i).sc; M(i, { sc: { ...s, cap: j === "" || j === undefined ? [...s.cap, { n: "Capacité", niv: nivSous(D(i).cl), t: "P", tx: "" }] : s.cap.filter((_, x) => x !== +j) } }); },
  soussup(i) { M(i, { sc: null }); ACT.fermer(); },
  liensous(i) { const p = D(i), r = UI.d.r, s = r.l[r.l.length === 1 ? 0 : +UI.d.ls], av = [p.pv, calc(p).pvm]; M(i, { sous: false, sc: { n: s.n, cl: p.cl, mg: CLASSES[p.cl].type ? 0 : s.mg, src: lienAide(UI.d.lu), cap: s.cap.map(c => ({ ...c, niv: c.niv || nivSous(p.cl) })) } }); ajuster(i, av); ACT.fermer(); dire(s.n + " : sous-classe choisie."); },
  lienlire(i) {
    const u = lienAide(UI.d.lu), d = UI.d; if (!u) { d.le = "Ce n'est pas un lien d'aidedd.org."; return rendre(); } d.le = ""; d.lg = 1; rendre();
    Page.lire(u).then(t => /<title>\s*One moment|request is being verified/i.test(t) ? Promise.reject(new Error("attente")) : t).then(t => { d.lg = 0; const r = lirePageAide(t); if (r) d.r = r; else { d.le = "Page lue, mais je n'y trouve ni sort, ni objet magique, ni race, ni sous-classe."; } }, () => { d.lg = 0; d.lm = "1"; d.le = "Le site n'est pas lisible directement d'ici. Copie le texte de la page, ça marche aussi."; }).catch(() => { d.lg = 0; d.le = "Page lue, mais je n'y trouve ni sort, ni objet magique, ni race, ni sous-classe."; }).then(() => { if (UI.d === d) { haut = true; rendre(); } });
  },
  lientxt() { let r = null; try { r = lirePageAide(String(UI.d.lt || "").slice(0, 200000)); } catch {} if (r) { UI.d.r = r; UI.d.le = ""; haut = true; } else UI.d.le = "Je ne reconnais pas ce texte. Copie la page entière, du titre jusqu'en bas."; rendre(); },
  lienraz() { UI.d = {}; haut = true; rendre(); },
  liende(i, u) { ACT.ouvrir("lien", i); UI.d.lu = u; ACT.lienlire(i); },
  liensort(i) {
    const p = D(i), r = UI.d.r, u = lienAide(UI.d.lu), c = sortConnu(r, u), n = c ? c.n : r.n, deja = p.sorts.find(s => s.n === n), k = calc(p), s = { p: !k.cl.prep || !r.niv || p.sorts.filter(x => x.p && SORT(p, x.n)?.niv).length < k.prep, ...deja, n };
    if (c) { s.tl = r.tx; M(i, { sorts: deja ? p.sorts.map(x => x.n === n ? s : x) : [...p.sorts, s] }); }
    else { const { k: _, n: _n, inc, cot, ...f } = r; M(i, { psorts: [...p.psorts.filter(x => x.n !== n), { n, ...f, src: u, ad: 0 }], sorts: deja ? p.sorts : [...p.sorts, s] }); }
    ACT.fermer(); dire(n + " ajouté.");
  },
  lienobj(i) { const p = D(i), r = UI.d.r; M(i, invit(p, { n: r.n, tx: r.tx, src: lienAide(UI.d.lu), ...(r.al ? { al: 1 } : {}), ...(r.ef.length ? { ef: r.ef } : {}) })); ACT.fermer(); dire(r.n + " ajouté."); },
  lienrace(i) { const p = D(i), r = UI.d.r, j = +(UI.d.ls || 0), z = fusRace(r, r.sous.length ? Math.min(j, r.sous.length - 1) : -1), av = [p.pv, calc(p).pvm]; M(i, { race: "Autre", raceP: z.n, rx: { n: z.n, b: z.b, v: z.v, t: z.t, src: lienAide(UI.d.lu) } }); ajuster(i, av); ACT.fermer(); dire(z.n + " : race choisie."); }
};
