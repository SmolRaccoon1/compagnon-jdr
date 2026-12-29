"use strict";
/* Générateur de PNJ. Textes maison, « masculin|féminin|anglais » (féminin vide : même forme).
   Les fiches gardent des numéros, pas des phrases : chacun lit le PNJ dans sa langue. */
const PN = {
  typ: { citoyen: "Citoyen|Citoyenne|Citizen", garde: "Garde||Guard", vendeur: "Vendeur|Vendeuse|Merchant", noble: "Noble||Noble", religieux: "Religieux|Religieuse|Cleric", malfrat: "Malfrat||Crook" },
  lieu: ["Village perdu||Remote village", "Bourg||Small town", "Ville moyenne||Mid-size city", "Capitale||Capital"],
  sx: ["Homme||Man", "Femme||Woman"],
  age: ["Jeune||Young", "Adulte||Adult", "Mûr|Mûre|Middle-aged", "Âgé|Âgée|Elderly"],
  tit: {
    garde: ["milicien de village|milicienne de village|village militia", "garde du bourg||town guard", "garde de la ville||city guard", "garde d'élite de la capitale||elite guard of the capital"],
    noble: ["petit seigneur ruiné|petite dame ruinée|ruined country squire", "propriétaire de terres||landowner", "noble de la ville||city noble", "membre influent de la cour||influential member of the court"],
    religieux: ["ermite du coin||local hermit", "gardien du sanctuaire|gardienne du sanctuaire|shrine keeper", "prêtre du temple|prêtresse du temple|temple priest", "dignitaire du grand temple||dignitary of the great temple"],
    malfrat: ["voleur de poules|voleuse de poules|chicken thief", "coupe-bourse||cutpurse", "homme de main|femme de main|hired muscle", "lieutenant de la pègre|lieutenante de la pègre|underworld lieutenant"],
    citoyen: [
      ["éleveur de chèvres|éleveuse de chèvres|goat herder", "bûcheron|bûcheronne|woodcutter", "meunier|meunière|miller", "braconnier|braconnière|poacher", "charbonnier|charbonnière|charcoal burner", "rebouteux|rebouteuse|bonesetter", "fossoyeur|fossoyeuse|gravedigger", "cultivateur de raves|cultivatrice de raves|turnip farmer"],
      ["boulanger|boulangère|baker", "charretier|charretière|carter", "tonnelier|tonnelière|cooper", "maître d'école|maîtresse d'école|schoolteacher", "tisserand|tisserande|weaver", "palefrenier|palefrenière|stable hand", "sage-femme||midwife", "passeur du bac|passeuse du bac|ferry keeper"],
      ["scribe public|scribe publique|public scribe", "docker|dockeuse|dockworker", "comédien de rue|comédienne de rue|street performer", "allumeur de lanternes|allumeuse de lanternes|lamplighter", "apprenti d'atelier|apprentie d'atelier|workshop apprentice", "crieur public|crieuse publique|town crier", "médecin de quartier||neighborhood doctor", "cocher|cochère|coach driver"],
      ["clerc de notaire||notary's clerk", "archiviste du palais||palace archivist", "maître d'hôtel|maîtresse d'hôtel|butler", "architecte||architect", "chanteur d'opéra|chanteuse d'opéra|opera singer", "changeur de monnaie|changeuse de monnaie|money changer", "étudiant en magie|étudiante en magie|student of magic", "espion à la petite semaine|espionne à la petite semaine|small-time spy"]
    ]
  },
  cat: { ar: "Armes||Weapons", am: "Armures||Armor", av: "Aventure||Adventuring gear", po: "Potions et herbes||Potions and herbs", vi: "Vivres||Food and drink", li: "Livres et parchemins||Books and scrolls", ve: "Vêtements et bijoux||Clothes and jewelry", ou: "Outils||Tools", mo: "Montures||Mounts", ma: "Magie||Magic" },
  bou: {
    ar: ["forgeron de village|forgeronne de village|village blacksmith", "maître armurier|maîtresse armurière|master weaponsmith"], am: ["ferronnier|ferronnière|metalworker", "armurier réputé|armurière réputée|renowned armorer"],
    av: ["épicier-quincaillier|épicière-quincaillière|general storekeeper", "fournisseur d'expéditions|fournisseuse d'expéditions|expedition outfitter"], po: ["herboriste||herbalist", "maître alchimiste|maîtresse alchimiste|master alchemist"],
    vi: ["aubergiste||innkeeper", "traiteur|traiteuse|caterer"], li: ["colporteur de livres|colporteuse de livres|book peddler", "libraire||bookseller"],
    ve: ["mercier ambulant|mercière ambulante|traveling haberdasher", "joaillier|joaillière|jeweler"], ou: ["rémouleur|rémouleuse|tinker", "outilleur|outilleuse|toolmaker"],
    mo: ["maquignon|maquignonne|horse trader", "maître d'écurie|maîtresse d'écurie|stable master"], ma: ["vendeur d'amulettes|vendeuse d'amulettes|amulet seller", "marchand de curiosités magiques|marchande de curiosités magiques|dealer in magical curios"]
  },
  /* tempérament, puis effet sur le marchandage (DD) et sur les prix (%) */
  tmp: [["Chaleureux|Chaleureuse|Warm", -1, 0], ["Bourru|Bourrue|Gruff", 1, 0], ["Nerveux|Nerveuse|Nervous", -2, 0], ["Rusé|Rusée|Cunning", 3, 5], ["Hautain|Hautaine|Haughty", 2, 10], ["Jovial|Joviale|Jovial", -2, -5], ["Avare||Stingy", 4, 10], ["Honnête||Honest", 0, -5], ["Curieux|Curieuse|Curious", -1, 0], ["Blasé|Blasée|Jaded", 0, 0], ["Colérique||Hot-tempered", 2, 0], ["Timide||Shy", -2, 0], ["Vantard|Vantarde|Boastful", 0, 5], ["Méfiant|Méfiante|Wary", 2, 0]],
  app: ["cheveux gris tressés||braided gray hair", "cicatrice au menton||scar on the chin", "mains couvertes de taches d'encre||ink-stained hands", "manteau trop grand||oversized coat", "dent en or||gold tooth", "yeux de deux couleurs||mismatched eyes", "nez cassé||broken nose", "tatouage de navire||ship tattoo", "très grande taille||very tall", "petite taille, voix grave||short, with a deep voice", "bagues à chaque doigt||rings on every finger", "crâne rasé||shaved head", "tablier brûlé||scorched apron", "parfum entêtant||heavy perfume", "boiterie légère||slight limp", "chapeau à plume||feathered hat", "lunettes rafistolées||patched-up glasses", "tache de vin sur la joue||birthmark on the cheek", "bottes impeccables||spotless boots", "écharpe rouge vif||bright red scarf"],
  man: ["parle trop vite||talks too fast", "ne regarde jamais dans les yeux||never makes eye contact", "rit au mauvais moment||laughs at the wrong time", "répète les fins de phrase||repeats the ends of sentences", "chuchote toujours||always whispers", "mange en parlant||eats while talking", "cite des proverbes faux||quotes fake proverbs", "compte tout à voix basse||counts everything under their breath", "donne un surnom à tout le monde||gives everyone a nickname", "tutoie même les nobles||is overly familiar, even with nobles", "ferme les yeux pour réfléchir||closes their eyes to think", "tapote la table sans arrêt||keeps tapping the table", "se méfie des chats||distrusts cats", "collectionne les boutons||collects buttons", "raconte toujours la même bataille||always tells the same battle story", "change de sujet dès qu'on parle d'argent||changes the subject whenever money comes up"],
  but: ["marier sa fille cadette||marry off a younger daughter", "rembourser une dette avant la fin du mois||pay off a debt before month's end", "retrouver son frère disparu||find a missing brother", "quitter la région pour de bon||leave the region for good", "obtenir une promotion||earn a promotion", "ouvrir une seconde boutique||open a second shop", "venger un vieil affront||avenge an old insult", "protéger ses enfants de la guerre||keep the children safe from war", "prouver sa valeur||prove their worth", "racheter la maison familiale||buy back the family home", "apprendre à lire||learn to read", "faire oublier son passé||leave the past behind", "gagner le concours de tourtes||win the pie contest", "se faire oublier de la guilde||stay off the guild's radar", "guérir une malédiction bénigne||lift a mild curse", "écrire ses mémoires||write their memoirs"],
  sec: ["doit de l'argent à la guilde des voleurs||owes money to the thieves' guild", "a vu un crime et se tait||saw a crime and keeps quiet", "travaille pour l'ennemi||works for the enemy", "possède une clé dont il faut trouver la serrure||owns a key to an unknown lock", "vit sous un faux nom||lives under a false name", "entend une voix la nuit||hears a voice at night", "connaît un passage sous la ville||knows a passage beneath the town", "n'est pas humain sous cette apparence||isn't what they appear to be", "a volé une relique||stole a relic", "cache un fugitif au grenier||hides a fugitive in the attic", "falsifie ses comptes||cooks the books", "écrit des lettres anonymes||writes anonymous letters", "a déserté l'armée||deserted the army", "aime quelqu'un du camp adverse||loves someone on the other side", "élève un monstre bébé en cachette||secretly raises a baby monster", "garde le testament d'un mort||holds a dead man's will", "a vendu une fausse potion mortelle||sold a fake potion that killed someone", "descend d'une lignée oubliée||descends from a forgotten line"],
  rum: ["des lumières bougent dans la vieille tour||lights move in the old tower", "un convoi n'est jamais arrivé||a convoy never arrived", "le puits a un goût de fer||the well tastes of iron", "on paie bien pour des dents de loup||someone pays well for wolf teeth", "le capitaine a changé depuis l'hiver||the captain has changed since winter", "une statue pleure les nuits de brume||a statue weeps on foggy nights", "les rats fuient les caves du nord||rats are fleeing the northern cellars", "un étranger pose des questions sur vous||a stranger is asking about you", "la route de l'est est coupée||the eastern road is cut off", "un tombeau s'est ouvert tout seul||a tomb opened by itself", "la guilde recrute en secret||the guild is recruiting in secret", "le prix du sel va doubler||the price of salt is about to double", "des enfants dessinent tous le même symbole||all the children draw the same symbol", "le vieux pont ne tiendra pas l'automne||the old bridge won't last the autumn"]
};
/* « m|f|en » dans la langue affichée */
const pt = (s, sx = 0) => { const [m, f, e] = String(s || "").split("|"); return LANG === "en" ? e : sx === 1 && f ? f : m; };
const maj1 = s => s ? s[0].toUpperCase() + s.slice(1) : "";

/* Marchandises : catégorie | nom | anglais | prix en po (SRD) | niveau de lieu minimum */
const CATA_TXT = `vi|Rations (1 jour)||0.5|0
vi|Pain et fromage|Bread and cheese|0.1|0
vi|Tourte du jour|Pie of the day|0.2|0
vi|Bière, un pichet|Ale, one pitcher|0.2|0
vi|Vin ordinaire, un pichet|Common wine, one pitcher|0.2|0
vi|Grand cru, une bouteille|Fine wine, one bottle|10|2
vi|Jambon fumé|Smoked ham|0.5|0
vi|Festin pour quatre|Feast for four|10|2
vi|Épices rares, un sachet|Rare spices, one pouch|2|2
vi|Nuit à l'auberge|Night at the inn|0.5|0
av|Torche||0.01|0
av|Corde en chanvre (15 m)||1|0
av|Corde en soie (15 m)||10|2
av|Sac à dos||2|0
av|Sac de couchage||1|0
av|Grappin||2|1
av|Gourde||0.2|0
av|Lanterne à capuchon|Hooded lantern|5|1
av|Lanterne sourde|Bullseye lantern|10|2
av|Huile (flasque)||0.1|0
av|Tente pour deux|Two-person tent|2|1
av|Pied-de-biche|Crowbar|2|0
av|Piège à mâchoires|Hunting trap|5|0
av|Briquet à amadou|Tinderbox|0.5|0
av|Chausse-trappes (20)|Caltrops (20)|1|1
av|Menottes|Manacles|2|1
av|Cadenas|Lock|10|1
av|Longue-vue|Spyglass|1000|3
av|Matériel d'escalade|Climber's kit|25|2
av|Miroir en acier|Steel mirror|5|1
ar|Dague||2|0
ar|Gourdin||0.1|0
ar|Hachette||5|0
ar|Lance||1|0
ar|Bâton||0.2|0
ar|Arc court||25|0
ar|Flèches|| 1|0
ar|Carreaux||1|1
ar|Épée courte||10|1
ar|Masse d'armes||5|1
ar|Hache d'armes||10|1
ar|Épée longue||15|1
ar|Marteau de guerre||15|1
ar|Arbalète légère||25|1
ar|Rapière||25|2
ar|Cimeterre||25|2
ar|Arc long||50|2
ar|Hache à deux mains||30|2
ar|Épée à deux mains||50|2
ar|Hallebarde||20|2
ar|Arbalète de poing||75|3
ar|Arbalète lourde||50|3
am|Cuir||10|0
am|Peaux||10|0
am|Matelassée||5|0
am|Bouclier|Shield|10|0
am|Cuir clouté||45|1
am|Chemise de mailles||50|1
am|Broigne||30|1
am|Écailles||50|2
am|Cotte de mailles||75|2
am|Clibanion||200|2
am|Cuirasse||400|3
am|Demi-plate||750|3
am|Harnois||1500|3
po|Potion de guérison||50|1
po|Antidote||50|1
po|Trousse de soins||5|0
po|Trousse d'herboriste|Herbalism kit|5|0
po|Baume pour les plaies|Wound balm|1|0
po|Tisane du soir|Evening herbal tea|0.1|0
po|Eau bénite||25|1
po|Acide (fiole)||25|2
po|Feu grégeois||50|2
po|Poison, fiole simple|Basic poison (vial)|100|3
po|Matériel d'alchimiste|Alchemist's supplies|50|2
li|Livre d'occasion|Second-hand book|5|0
li|Carte de la région|Map of the region|1|0
li|Encre et plume|Ink and pen|10|1
li|Parchemin vierge|Blank parchment|0.1|0
li|Traité d'histoire|History treatise|25|2
li|Grimoire vierge|Blank spellbook|50|2
li|Étui à cartes|Map case|1|1
li|Atlas du royaume|Atlas of the realm|60|3
ve|Vêtements de travail|Work clothes|0.5|0
ve|Vêtements de voyage|Traveler's clothes|2|0
ve|Vêtements fins|Fine clothes|15|2
ve|Costume de scène|Stage costume|5|1
ve|Cape chaude|Warm cloak|1|0
ve|Bottes solides|Sturdy boots|1|0
ve|Chevalière|Signet ring|5|1
ve|Parfum, une fiole|Perfume (vial)|5|2
ve|Collier d'argent|Silver necklace|30|2
ve|Broche ornée d'un grenat|Garnet brooch|120|3
ou|Outils de voleur||25|2
ou|Outils de charpentier|Carpenter's tools|8|0
ou|Outils de forgeron|Smith's tools|20|1
ou|Outils de cuisine|Cook's utensils|1|0
ou|Matériel de pêche|Fishing tackle|1|0
ou|Pelle|Shovel|2|0
ou|Pioche de mineur|Miner's pick|2|0
ou|Outils de bricoleur|Tinker's tools|50|2
ou|Outils de joaillier|Jeweler's tools|25|2
ou|Nécessaire de déguisement|Disguise kit|25|2
ou|Loupe|Magnifying glass|100|3
ou|Pierre à aiguiser|Whetstone|0.01|0
mo|Âne ou mule|Donkey or mule|8|0
mo|Poney|Pony|30|0
mo|Chien de garde dressé|Trained guard dog|25|0
mo|Cheval de selle|Riding horse|75|1
mo|Cheval de trait|Draft horse|50|0
mo|Cheval de guerre|Warhorse|400|3
mo|Selle|Saddle|10|0
mo|Charrette|Cart|15|0
mo|Fourrage, une semaine|Feed, one week|0.35|0
ma|Amulette porte-bonheur|Lucky charm|2|0
ma|Bougie parfumée « bénie »|"Blessed" scented candle|1|0`;
const CATA = CATA_TXT.split("\n").map(l => { const [c, n, e, p, t] = l.split("|"); if (e) EN[n] = e; return { c, n, p: +p, t: +t }; });
/* Prix maison pour les objets magiques, le SRD n'en donne pas */
const PRIX_MAG = { "Commun": 75, "Peu commun": 350, "Rare": 3500, "Très rare": 25000 };
/* 2,3 po → « 2 po 3 pa » */
const sous = n => { const t = Math.max(0, Math.round(n * 100)); let po = Math.floor(t / 100), pa = Math.floor(t % 100 / 10), pc = t % 10; if (po >= 10) pa = pc = 0; else if (po) pc = 0; const u = LANG === "en" ? ["gp", "sp", "cp"] : ["po", "pa", "pc"]; return [[po, u[0]], [pa, u[1]], [pc, u[2]]].filter(x => x[0]).map(x => x.join(" ")).join(" ") || "0 " + u[0]; };
const arrondi = n => { const t = n * 100; return (t >= 10000 ? Math.round(t / 500) * 500 : t >= 1000 ? Math.round(t / 100) * 100 : t >= 100 ? Math.round(t / 10) * 10 : Math.max(1, Math.round(t))) / 100; };

/* Fiches de base : [FOR,DEX,CON,INT,SAG,CHA], dés de vie, armure [CA, DEX max, bouclier], armes, compétences, FP, attaques */
const PN_FIC = {
  citoyen: [[[11, 10, 11, 9, 10, 10], 1, [10, 9, 0], ["Gourdin"], [], "0"], [[10, 10, 10, 10, 10, 10], 1, [10, 9, 0], ["Gourdin"], [], "0"], [[10, 10, 10, 11, 11, 11], 1, [10, 9, 0], ["Dague"], [], "0"], [[10, 10, 10, 12, 11, 12], 2, [10, 9, 0], ["Dague"], [], "0"]],
  garde: [[[12, 11, 11, 9, 10, 9], 2, [11, 9, 0], ["Lance"], ["Perception"], "1/8"], [[13, 12, 12, 10, 11, 10], 2, [13, 2, 0], ["Lance"], ["Perception"], "1/8"], [[14, 12, 12, 10, 12, 10], 3, [13, 2, 2], ["Épée longue", "Arbalète légère"], ["Perception", "Athlétisme"], "1/2"], [[16, 13, 14, 11, 13, 12], 6, [16, 0, 2], ["Épée longue", "Arbalète lourde"], ["Perception", "Athlétisme", "Intimidation"], "2", 2]],
  vendeur: [[[11, 10, 11, 10, 11, 12], 1, [10, 9, 0], ["Gourdin"], ["Persuasion"], "0"], [[10, 10, 10, 11, 12, 13], 1, [10, 9, 0], ["Dague"], ["Persuasion", "Intuition"], "0"], [[10, 11, 10, 12, 13, 14], 2, [10, 9, 0], ["Dague"], ["Persuasion", "Intuition"], "0"], [[10, 12, 11, 13, 14, 16], 3, [10, 9, 0], ["Dague", "Arbalète de poing"], ["Persuasion", "Intuition", "Tromperie"], "1/8"]],
  noble: [[[10, 11, 10, 11, 10, 12], 1, [10, 9, 0], ["Dague"], ["Histoire"], "0"], [[11, 12, 11, 12, 12, 13], 2, [11, 9, 0], ["Rapière"], ["Persuasion", "Histoire"], "1/8"], [[11, 12, 11, 12, 14, 16], 2, [14, 2, 0], ["Rapière"], ["Persuasion", "Intuition", "Tromperie"], "1/8"], [[12, 14, 12, 14, 14, 17], 5, [14, 2, 0], ["Rapière"], ["Persuasion", "Intuition", "Tromperie", "Histoire"], "1", 2]],
  religieux: [[[10, 10, 10, 11, 13, 10], 2, [10, 9, 0], ["Bâton"], ["Nature", "Médecine"], "0"], [[10, 10, 10, 11, 14, 11], 2, [10, 9, 0], ["Masse d'armes"], ["Religion", "Médecine"], "1/4"], [[10, 10, 12, 12, 15, 12], 3, [13, 2, 0], ["Masse d'armes"], ["Religion", "Médecine", "Intuition"], "1/2"], [[10, 10, 12, 13, 16, 13], 5, [13, 2, 0], ["Masse d'armes"], ["Religion", "Médecine", "Intuition", "Persuasion"], "2"]],
  malfrat: [[[11, 12, 11, 9, 9, 9], 2, [10, 9, 0], ["Gourdin"], ["Discrétion"], "1/8"], [[11, 13, 12, 10, 10, 10], 2, [11, 9, 0], ["Dague"], ["Discrétion", "Escamotage"], "1/8"], [[15, 11, 14, 10, 10, 11], 5, [11, 9, 0], ["Masse d'armes", "Arbalète lourde"], ["Intimidation"], "1/2", 2], [[15, 14, 14, 13, 12, 14], 8, [12, 9, 0], ["Épée courte", "Arbalète de poing"], ["Tromperie", "Intimidation", "Discrétion"], "2", 2]]
};
const PN_RACE = { "Elfe": [1, 7], "Nain": [2, 3.5], "Halfelin": [1, 1.5], "Gnome": [3, 4], "Demi-orque": [0, .75], "Drakéide": [0, .8], "Tieffelin": [5, 1] };
const PN_SORTS = ["Flamme sacrée, Assistance.", "Flamme sacrée, Soins (2 fois par jour).", "Flamme sacrée, Soins (3 fois par jour), Bénédiction.", "Flamme sacrée, Soins (3 fois par jour), Bénédiction, Restauration partielle."];

/* Tirage : les cases cochées limitent le hasard, une rubrique vide laisse tout possible */
const PNC = () => UI.pn = UI.pn || { typ: "citoyen", lieu: "", race: [], sx: [], age: [], tmp: [], cat: [], prix: "" };
const parmi = (l, tout) => pioche(l && l.length ? l : tout);
function deux(l, n) { const a = [...l.keys()], o = []; while (o.length < n && a.length) o.push(a.splice(de(a.length) - 1, 1)[0]); return o; }
function fichePnj(typ, lieu, race, age, tmp) {
  const [b, dv, ar, am, co, fp, na] = PN_FIC[typ][lieu], c = [...b], r = PN_RACE[race]; if (r) c[r[0]] += 2;
  if (age === 0) { c[1]++; c[4]--; } if (age === 3) { c[0] -= 2; c[1]--; c[2]--; c[3]++; c[4] += 2; }
  for (let i = 0; i < 6; i++) c[i] = cl01(c[i] + de(3) - 2, 3, 20);
  const m = c.map(mod), pv = Math.max(1, Math.floor(dv * 4.5 + dv * m[2])), ca = ar[0] + (ar[1] ? Math.min(m[1], ar[1]) : 0) + ar[2];
  const ix = { for: 0, dex: 1, con: 2, int: 3, sag: 4, cha: 5 }, cp = {}; for (const n of co) cp[n] = m[ix[COMPS.find(x => x[0] === n)[1]]] + 2; if (tmp.includes(3) && !cp.Tromperie) cp.Tromperie = m[5] + 2; if (!Object.keys(cp).length) { const n = pioche(COMPS)[0]; cp[n] = m[ix[COMPS.find(x => x[0] === n)[1]]] + 2; }
  const at = am.map(n => { const a = ARMES.find(x => x.n === n), s = /distance/.test(a.p) ? 1 : /finesse/.test(a.p) ? (m[1] > m[0] ? 1 : 0) : 0, x = m[s]; return { n, b: sg(x + 2).replace("\u2212", "-"), d: a.d + (x ? (x > 0 ? "+" : "-") + Math.abs(x) : "") + " " + a.t + "s", x: a.p.includes("distance") ? a.p.split(",").find(y => y.includes("distance")).trim() : "" }; });
  return { car: c, pv, ca, at, cp, fp, na: na || 1, pp: 10 + (cp.Perception ?? m[4]), so: typ === "religieux" ? lieu + 1 : 0, dd: 10 + (cp.Intuition ?? m[4]) + tmp.reduce((s, i) => s + PN.tmp[i][1], 0) };
}
function stockPnj(lieu, cats, tmp, prix) {
  const mult = [.9, 1, 1.05, 1.2][lieu] * prix * (1 + tmp.reduce((s, i) => s + PN.tmp[i][2], 0) / 100), nb = [6, 8, 11, 15][lieu], l = CATA.filter(x => cats.includes(x.c) && (x.t <= lieu || (x.t === lieu + 1 && de(5) === 1))), o = [];
  for (const i of deux(l, Math.max(nb, cats.length * 3))) { const x = l[i]; o.push({ n: x.n, c: x.c, p: arrondi(x.p * mult * (x.t > lieu ? 1.5 : 1) * (.92 + de(17) / 100)), q: x.p >= 200 ? 1 : x.p >= 20 ? de(3) : de(8) + 1 }); }
  if (cats.includes("ma") && lieu > 0) { const R = [[], ["Commun"], ["Commun", "Peu commun"], ["Commun", "Peu commun", "Peu commun", "Rare"]][lieu]; for (let i = 0; i < [0, 2, 4, 7][lieu]; i++) { const r = pioche(R), c = OMAG_L.filter(x => x.r === r && !o.some(y => y.n === x.n)); if (c.length) { const x = pioche(c), pot = x.c === "Potion" || x.c === "Parchemin" ? .5 : 1; o.push({ n: x.n, c: "ma", m: 1, p: arrondi((x.n === "Potion de guérison" ? 50 : PRIX_MAG[r] * pot) * mult * (.85 + de(30) / 100)), q: 1 }); } } }
  const ord = Object.keys(PN.cat); return o.sort((a, b) => ord.indexOf(a.c) - ord.indexOf(b.c) || a.p - b.p);
}
function creerPnj(o, garder) {
  const typ = o.typ && PN.typ[o.typ] ? o.typ : pioche(Object.keys(PN.typ)), lieu = o.lieu === "" || o.lieu == null ? de(4) - 1 : cl01(o.lieu, 0, 3), race = parmi(o.race, ["Humain", "Humain", "Humain", ...Object.keys(NOMS_R)]), sx = +parmi(o.sx, [0, 1]), age = +parmi(o.age, [0, 1, 1, 2, 2, 3]), tmp = o.tmp?.length ? (o.tmp.length > 2 ? deux(o.tmp, 2).map(i => +o.tmp[i]) : o.tmp.map(Number)) : deux(PN.tmp, 2);
  const cats = typ === "vendeur" ? (o.cat?.length ? o.cat : [parmi(null, Object.keys(PN.cat).filter(c => c !== "ma" || lieu > 1))]) : [], prix = +o.prix || 1, [mn, mx] = [[16, 24], [25, 44], [45, 64], [65, 82]][age];
  const f = {
    nom: nomRaceAleatoire(race), typ, lieu, race, sx, age, ans: Math.round((mn + de(mx - mn + 1) - 1) * (PN_RACE[race]?.[1] || 1)), tmp, met: typ === "citoyen" ? de(8) - 1 : 0, app: deux(PN.app, 2), man: de(PN.man.length) - 1, stock: cats.length ? stockPnj(lieu, cats, tmp, prix) : [], prix, cat: cats[0] || "",
    bourse: cats.length ? arrondi([20, 120, 600, 3000][lieu] * (.6 + de(80) / 100)) : 0, note: "", pub: false, sv: !!garder, cree: Date.now(), secret: { but: de(PN.but.length) - 1, sec: de(PN.sec.length) - 1, rum: de(PN.rum.length) - 1 }, fic: fichePnj(typ, lieu, race, age, tmp)
  };
  const id = Store.creer("gens", f), vieux = tous("gens").filter(x => !x.sv && !x.pub && x.id !== id).sort((a, b) => b.cree - a.cree).slice(39); for (const x of vieux) Store.oublier(x.id); return id;
}
DEF.gens.cat = "";
const metierPnj = g => g.typ === "vendeur" ? pt((PN.bou[g.cat] || PN.bou.av)[g.lieu > 1 ? 1 : 0], g.sx) : g.typ === "citoyen" ? pt(PN.tit.citoyen[cl01(g.lieu, 0, 3)][cl01(g.met, 0, 7)], g.sx) : pt((PN.tit[g.typ] || PN.tit.garde)[cl01(g.lieu, 0, 3)], g.sx);
const tmpPnj = g => g.tmp.map(i => pt(PN.tmp[i]?.[0], g.sx)).filter(Boolean).join(", ").toLowerCase();
const PN_ART = { citoyen: "Roturier", garde: "Garde", vendeur: "Roturier", noble: "Noble", religieux: "Acolyte", malfrat: "Bandit" };
const artPnj = g => g.typ === "vendeur" ? P_UI.sac : (P_MO[PN_ART[g.typ]] || "hHood").slice(1);
const vGens = (g, o) => vign(g.id, artPnj(g), "h", o);
/* PNJ vu comme une créature, pour le combat et les jets */
const gensMonstre = g => { const f = g.fic, n = Array.isArray(f.car) && f.car.length === 6; return { n: g.nom, fp: PX_FP[f.fp] != null ? f.fp : "0", ca: cl01(f.ca || 10, 1, 40), pv: cl01(f.pv || 4, 1, 999), ty: "humanoïde", vi: "9 m", st: n ? f.car.map(v => cl01(v, 1, 30)) : null, tr: f.so ? PN_SORTS[cl01(f.so, 1, 4) - 1] : "", at: Array.isArray(f.at) ? f.at.filter(a => a && typeof a.n === "string").map(a => ({ n: a.n, b: String(a.b || ""), d: String(a.d || ""), x: String(a.x || "") })) : [], id: g.id, pi: artPnj(g), gens: 1 }; };
const ligneGens = g => `<li class="ligne">${vGens(g)}<button class="x" data-do="ouvrir|gens|${g.id}"><b data-nt="1">${esc(g.nom)}</b><br><small data-nt="1">${esc(maj1(metierPnj(g)))}, ${esc(pt(PN.lieu[cl01(g.lieu, 0, 3)]).toLowerCase())}. ${esc(maj1(tmpPnj(g)))}</small></button>${btn(g.sv ? "Gardé" : "Garder", "gsauv|" + g.id, "s " + (g.sv ? "on" : ""), `aria-pressed="${g.sv}"`)}${btn(ic("x"), "gsup|" + g.id, "s", `aria-label="Supprimer ${esc(g.nom)}"`)}</li>`;
const lGens = (f, n = 99) => { const l = tous("gens").filter(g => f === "s" ? g.sv : f === "h" ? !g.sv : true).sort((a, b) => b.cree - a.cree); return l.length ? `<ul class="li">${l.slice(0, n).map(ligneGens).join("")}</ul>` : `<p class="mu" style="padding:12px 0">Aucun PNJ pour l'instant.</p>`; };

const coche = (g, v, t, un) => { const p = PNC(), on = un ? String(p[g]) === String(v) : p[g].map(String).includes(String(v)); return `<label class="cc"><input type="${un ? "radio" : "checkbox"}" name="pn_${g}" data-do="pnc|${g}|${esc(v)}" ${on ? "checked" : ""}><span>${esc(t)}</span></label>`; };
const groupeC = (t, h) => `<fieldset class="ccs"><legend>${t}</legend><div data-nt="1">${h}</div></fieldset>`;
Object.assign(SH, {
  pnjgen() {
    const p = PNC(); return ["Créer un PNJ", `<p class="mu">Coche ce que tu veux imposer. Une rubrique vide est tirée au hasard.</p>
    ${groupeC("Type", Object.entries(PN.typ).map(([k, t]) => coche("typ", k, pt(t), 1)).join(""))}${groupeC("Valeur du lieu", coche("lieu", "", X("Au hasard", "Random"), 1) + PN.lieu.map((t, i) => coche("lieu", i, pt(t), 1)).join(""))}
    ${p.typ === "vendeur" ? groupeC("Ce qui est vendu", Object.entries(PN.cat).map(([k, t]) => coche("cat", k, pt(t))).join("")) + groupeC("Prix", [["", X("Selon le lieu", "By location")], ["0.75", X("Bradés", "Bargain")], ["1.4", X("Chers", "Expensive")]].map(([v, t]) => coche("prix", v, t, 1)).join("")) : ""}
    ${groupeC("Âge", PN.age.map((t, i) => coche("age", i, pt(t))).join(""))}${groupeC("Tempérament", PN.tmp.map((t, i) => coche("tmp", i, pt(t[0]))).join(""))}${groupeC("Peuple", Object.keys(NOMS_R).map(r => coche("race", r, T(r))).join(""))}${groupeC("Genre", PN.sx.map((t, i) => coche("sx", i, pt(t))).join(""))}
    <div class="colle">${btn("Créer le PNJ", "pngo", "p")}${btn("Tout décocher", "pnvide", "s")}</div>`];
  },
  gens(i) {
    const g = D(i); if (!g) return ["", ""]; const mj = estMJ(), f = g.fic, s = g.secret, re = k => mj ? `<button class="bt s re" data-do="grel|${i}|${k}" aria-label="Changer">↻</button>` : "", lg = (t, v, k) => `<div class="lgp"><span class="mu">${t}</span><span data-nt="1">${esc(v)}</span>${re(k)}</div>`;
    const cats = [...new Set(g.stock.map(x => x.c))], m = mj && f.pv ? gensMonstre(g) : null;
    return [g.nom || "PNJ", `<div class="tgp">${vGens(g, mj ? { b: "ouvrir|photo|" + i + "|info", l: "Changer l'image", c: "gm" } : { c: "gm" })}<div><p data-nt="1" style="font-size:20px;font-weight:700;line-height:1.25">${esc(maj1(metierPnj(g)))}</p><p class="mu" data-nt="1">${esc([pt(PN.lieu[cl01(g.lieu, 0, 3)]), T(g.race), g.ans + (LANG === "en" ? " years old" : " ans")].join(", "))}</p><p data-nt="1">${esc(maj1(tmpPnj(g)))}</p></div></div>
    ${mj ? `<div class="rg">${btn(g.sv ? "Gardé" : "Garder", "gsauv|" + i, g.sv ? "on" : "p")}${btn("Au combat", "gcbt|" + i)}${btn("Refaire", "grefaire|" + i)}${btn("Supprimer", "gsup|" + i + "|1", "d")}</div>` : ""}
    <div>${lg("Apparence", g.app.map(x => pt(PN.app[x])).filter(Boolean).join(", "), "app")}${lg("Manie", pt(PN.man[g.man]), "man")}${mj ? lg("But", pt(PN.but[s.but]), "but") + lg("Secret", pt(PN.sec[s.sec]), "sec") + lg("Rumeur", pt(PN.rum[s.rum]), "rum") : ""}</div>
    ${g.stock.length ? `<div><header class="hb"><h3>Boutique</h3>${mj ? btn("Renouveler", "grel|" + i + "|stock", "s") : ""}</header>${mj ? `<p class="mu">Marchander : Persuasion DD ${cl01(f.dd, 5, 30)}, 10 % de moins si réussi, 20 % avec 5 de plus.</p><p class="mu"><span>Peut acheter pour</span> <span data-nt="1">${sous(g.bourse)}</span></p>` : ""}${cats.map(c => `<p class="ctg" data-nt="1">${esc(pt(PN.cat[c] || "||"))}</p><ul class="li">${g.stock.filter(x => x.c === c).map(x => `<li><button class="ligne lgs ${+x.q > 0 ? "" : "ko"}" data-do="ouvrir|vente|${i}|${esc(x.n)}"><span class="x"><b>${esc(x.n)}</b> <small data-nt="1">×${cl01(x.q, 0, 99)}</small></span><b class="an" data-nt="1">${sous(+x.p || 0)}</b></button></li>`).join("")}</ul>`).join("")}</div>` : ""}
    ${m ? `<div><h3>Fiche</h3>${blocMonstre(m)}<p style="margin-top:8px"><span>Perc. passive</span> <b>${cl01(f.pp, 1, 40)}</b></p><div class="et" style="margin-top:6px">${Object.entries(f.cp || {}).map(([n, v]) => `<button class="tg" data-do="gcomp|${i}|${esc(n)}"><span>${esc(n)}</span> ${sg(+v || 0)}</button>`).join("")}</div>${f.na > 1 ? `<p class="mu" style="margin-top:6px">${f.na} attaques par action Attaquer</p>` : ""}</div>
    ${champ("Nom", i + "/nom", g.nom)}${champ("Notes du MJ", i + "/note", g.note, { zone: 1 })}<label class="ck"><input type="checkbox" data-c="${i}/pub" ${g.pub ? "checked" : ""}> Montrer aux joueurs</label><p class="mu">Ils voient le nom, l'allure, le caractère et la boutique. Jamais la fiche, le but ni le secret.</p>` : ""}`];
  },
  vente(i, n) {
    const g = D(i), x = g?.stock.find(y => y.n === n); if (!x) return ["", ""]; const mj = estMJ(), pr = +(UI.d.vp ?? x.p) || 0, me = moi();
    return [T(n), `<p>${esc(aideObj(n) || OMAG[n]?.tx || "")}</p><p class="mu"><span>En stock :</span> ${cl01(x.q, 0, 99)}</p>
    ${mj ? `${brou("Prix en po", "vp", { v: x.p })}<div class="et">${[["-10 %", .9], ["-20 %", .8], ["+20 %", 1.2]].map(([t, k]) => `<button class="tg" data-nt="1" data-do="brou|vp|${arrondi(x.p * k)}">${t}</button>`).join("")}</div><div><p class="mu" style="margin-bottom:6px">Vendre à</p><div class="et">${groupe().map(p => `<button class="tg" data-do="vendre|${i}|${esc(n)}|${p.id}">${esc(p.nom)}</button>`).join("") || `<span class="mu">Aucun personnage à la table.</span>`}</div></div>${btn("Retirer du stock", `gstock|${i}|${esc(n)}`, "d")}`
      : `<p style="font-size:20px"><b data-nt="1">${sous(x.p)}</b></p>${me && +x.q > 0 ? `<p class="mu"><span>Tu as</span> <span data-nt="1">${sous(valeur(me.or) / 100)}</span></p>${brou("Ton prix, en po", "vp", { v: x.p })}${btn("Proposer l'achat au MJ", `acheter|${i}|${esc(n)}`, "p")}` : ""}`}`];
  },
  gvider() { const n = tous("gens").filter(g => !g.sv).length; return ["Vider l'historique ?", `<p>Les PNJ gardés restent. Les autres sont supprimés pour de bon.</p><p class="mu">À supprimer : ${n}</p><div class="rg">${btn("Annuler", "fermer")}${btn("Vider l'historique", "gvider", "d", n ? "" : "disabled")}</div>`]; }
});
const ACT_PNJ = {
  pnc(g, v = "") { const p = PNC(); if (["typ", "lieu", "prix"].includes(g)) p[g] = v; else p[g] = p[g].map(String).includes(v) ? p[g].filter(x => String(x) !== v) : [...p[g], v]; rendre(); },
  pnvide() { const t = PNC().typ; UI.pn = null; PNC().typ = t; rendre(); },
  pngo() { const i = creerPnj(PNC()); UI.sh = null; UI.pile = []; ACT.ouvrir("gens", i); },
  grefaire(i) { const g = D(i), o = UI.pn && UI.pn.typ === g.typ ? UI.pn : { typ: g.typ, lieu: g.lieu, cat: [...new Set(g.stock.map(x => x.c))], prix: g.prix === 1 ? "" : g.prix }; if (!g.sv) Store.oublier(i); const j = creerPnj(o); UI.sh = null; UI.pile = []; ACT.ouvrir("gens", j); },
  grel(i, k) { const g = D(i), un = (l, v) => { let r; do r = de(l.length) - 1; while (r === v); return r; }; if (k === "app") M(i, { app: deux(PN.app, 2) }); else if (k === "man") M(i, { man: un(PN.man, g.man) }); else if (k === "stock") M(i, { stock: stockPnj(g.lieu, [...new Set(g.stock.map(x => x.c))], g.tmp, g.prix) }); else M(i, { secret: { ...g.secret, [k]: un(PN[k], g.secret[k]) } }); },
  gsauv(i) { M(i, { sv: !D(i).sv }); }, gsup(i, f) { const n = D(i).nom; if (f) ACT.fermer(); Coffre.copie("Avant une suppression"); Store.oublier(i); rendre(); dire("Supprimé."); },
  gvider() { Coffre.copie("Avant une suppression"); for (const g of tous("gens")) if (!g.sv) Store.oublier(g.id); UI.sh = null; UI.pile = []; rendre(); dire("Historique vidé."); },
  gcbt(i) { ajouterMonstre(gensMonstre(D(i)), 1); dire(D(i).nom + " rejoint le combat."); }, gcomp(i, n) { const g = D(i); d20(g.nom + ", " + T(n), +g.fic.cp[n] || 0, { qui: "MJ" }); },
  gstock(i, n) { M(i, { stock: D(i).stock.filter(x => x.n !== n) }); ACT.fermer(); },
  vendre(i, n, j) { const g = D(i), x = g.stock.find(y => y.n === n), p = D(j), pr = Math.max(0, parseFloat(String(UI.d.vp ?? x.p).replace(",", ".")) || 0), or = payer(p.or, Math.round(pr * 100)); if (!(+x.q > 0)) return dire("Plus en stock."); if (!or) return dire(p.nom + " n'a pas assez d'argent."); M(j, { or, inv: ajoutInv(p.inv, objetVendu(x), 1) }); M(i, { stock: g.stock.map(y => y === x ? { ...y, q: y.q - 1 } : y), bourse: g.bourse + pr }); dire(T(n) + " : dans le sac de " + p.nom + "."); },
  acheter(i, n) { const g = D(i), x = g.stock.find(y => y.n === n), p = moi(), pr = Math.max(0, parseFloat(String(UI.d.vp ?? x.p).replace(",", ".")) || 0), t = Math.round(pr * 100); if (valeur(p.or) < t) return dire("Tu n'as pas assez d'argent."); envoyerEch({ de: p.id, a: "mj", txt: "", dor: { po: Math.floor(t / 100), pa: Math.floor(t % 100 / 10), pc: t % 10 }, dem: [{ ...objetVendu(x), q: 1, bt: i }] }); ACT.fermer(); dire("Offre envoyée au MJ."); }
};
const objetVendu = x => ({ n: x.n, tx: "", w: 0, ...(OMAG[x.n] ? { mg: 1, ...(OMAG[x.n].dg ? { dg: OMAG[x.n].dg } : {}) } : OBJETS.find(o => o[0] === x.n)?.[2] ? { dg: OBJETS.find(o => o[0] === x.n)[2] } : {}) });
