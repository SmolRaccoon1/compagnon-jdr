/* Règles 2014 (SRD 5.1), résumées. */
const CARS = [["for","Force"],["dex","Dextérité"],["con","Constitution"],["int","Intelligence"],["sag","Sagesse"],["cha","Charisme"]];
const COMPS = [["Acrobaties","dex"],["Arcanes","int"],["Athlétisme","for"],["Discrétion","dex"],["Dressage","sag"],["Escamotage","dex"],["Histoire","int"],["Intimidation","cha"],["Intuition","sag"],["Investigation","int"],["Médecine","sag"],["Nature","int"],["Perception","sag"],["Persuasion","cha"],["Religion","int"],["Représentation","cha"],["Survie","sag"],["Tromperie","cha"]];
const PX_NIV = [0,300,900,2700,6500,14000,23000,34000,48000,64000,85000,100000,120000,140000,165000,195000,225000,265000,305000,355000];

/* Races 2014 : le bonus de caractéristique vient de la race. */
const RACES = {
 "Humain":{b:{for:1,dex:1,con:1,int:1,sag:1,cha:1},v:9,t:[]},
 "Humain adaptable":{b:{},v:9,t:["+1 à deux caractéristiques au choix : note-les dans la colonne Autres.","Une compétence et un don au choix."]},
 "Nain des collines":{b:{con:2,sag:1},v:7.5,nuit:1,pvn:1,t:["Avantage aux sauvegardes contre le poison, et résistance au poison.","Vitesse non réduite par l'armure lourde.","+1 PV par niveau (déjà compté dans le calcul proposé)."]},
 "Nain des hauts pics":{b:{for:2,con:2},v:7.5,nuit:1,t:["Avantage aux sauvegardes contre le poison, et résistance au poison.","Maîtrise des armures légères et intermédiaires."]},
 "Haut-elfe":{b:{dex:2,int:1},v:9,nuit:1,t:["Avantage contre le charme, et la magie ne peut pas t'endormir.","Transe : 4 h de repos remplacent 8 h de sommeil.","Un sort mineur de magicien, basé sur l'Intelligence."]},
 "Elfe des clairières":{b:{dex:2,sag:1},v:10.5,nuit:1,t:["Avantage contre le charme, et la magie ne peut pas t'endormir.","Transe : 4 h de repos remplacent 8 h de sommeil."]},
 "Elfe des profondeurs":{b:{dex:2,cha:1},v:9,nuit:1,t:["Vision dans le noir à 36 m, mais désavantage en plein soleil.","Avantage contre le charme, et la magie ne peut pas t'endormir."]},
 "Halfelin pied-léger":{b:{dex:2,cha:1},v:7.5,t:["Chanceux : relance les 1 naturels aux attaques, tests et sauvegardes.","Avantage contre la peur.","Tu traverses l'espace des créatures plus grandes et peux te cacher derrière elles."]},
 "Halfelin trapu":{b:{dex:2,con:1},v:7.5,t:["Chanceux : relance les 1 naturels aux attaques, tests et sauvegardes.","Avantage contre la peur.","Avantage et résistance contre le poison."]},
 "Drakéide":{b:{for:2,cha:1},v:9,t:["Résistance à l'élément de ton ascendance."],c:[["A","Souffle","Zone de ton ascendance. DD 8 + CON + maîtrise, moitié si réussi. 2d6, puis 3d6 au niveau 6, 4d6 au 11, 5d6 au 16.","souffle",1,"c"]]},
 "Gnome des roches":{b:{int:2,con:1},v:7.5,nuit:1,t:["Avantage aux sauvegardes d'INT, SAG et CHA contre la magie."]},
 "Gnome des fourrés":{b:{int:2,dex:1},v:7.5,nuit:1,t:["Avantage aux sauvegardes d'INT, SAG et CHA contre la magie.","Tu connais Illusion mineure."]},
 "Demi-elfe":{b:{cha:2},v:9,nuit:1,t:["+1 à deux autres caractéristiques au choix : note-les dans la colonne Autres.","Avantage contre le charme, et la magie ne peut pas t'endormir.","Deux compétences au choix."]},
 "Demi-orque":{b:{for:2,con:1},v:9,nuit:1,t:["Coup critique au corps à corps : un dé de dégâts d'arme en plus."],c:[["G","Endurance implacable","Quand tu tombes à 0 PV sans mourir sur le coup, reste à 1 PV.","endurance",1,"l"]]},
 "Tieffelin":{b:{cha:2,int:1},v:9,nuit:1,t:["Résistance au feu.","Tu connais Thaumaturgie. Représailles infernales au niveau 3 et Ténèbres au niveau 5, une fois par repos long."]},
 "Autre":{b:{},v:9,t:["Race maison : note tes bonus dans la colonne Autres."]}
};

const EMPL = [[],[2],[3],[4,2],[4,3],[4,3,2],[4,3,3],[4,3,3,1],[4,3,3,2],[4,3,3,3,1],[4,3,3,3,2],[4,3,3,3,2,1],[4,3,3,3,2,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1,1],[4,3,3,3,3,1,1,1,1],[4,3,3,3,3,2,1,1,1],[4,3,3,3,3,2,2,1,1]];
/* Pacte de l'occultiste : [nombre, niveau] */
const PACTE = [[0,0],[1,1],[2,1],[2,2],[2,2],[2,3],[2,3],[2,4],[2,4],[2,5],[2,5],[3,5],[3,5],[3,5],[3,5],[3,5],[3,5],[4,5],[4,5],[4,5],[4,5]];
const CONNUS = {
 B:[4,5,6,7,8,9,10,11,12,14,15,15,16,18,19,19,20,22,22,22],
 E:[2,3,4,5,6,7,8,9,10,11,12,12,13,13,14,14,15,15,15,15],
 O:[2,3,4,5,6,7,8,9,10,10,11,11,12,12,13,13,14,14,15,15],
 R:[0,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11]
};
/* Capacités : niveau|type|nom|texte   type : A action, B bonus, R réaction, G gratuit, P passif, S = ligne de la sous-classe SRD (type après le tiret)
   ress : clé, nom, repos (c court, l long), maximum selon (niveau, modificateurs) */
const CLASSES = {
 "Barbare":{dv:12,sv:["for","con"],att:n=>n>=5?2:1,sous:"Voie du berserker",
  ress:[["rage","Rage","l",n=>n>19?99:n>16?6:n>11?5:n>5?4:n>2?3:2]],
  cap:`1|B|Rage|1 min : +2 aux dégâts de FOR (+3 au niveau 9, +4 au 16), résistance contondant, perforant et tranchant, avantage en Force. Pas de sorts. S'arrête si tu n'attaques pas et ne subis rien.|rage
1|P|Défense sans armure|CA = 10 + DEX + CON sans armure.
2|G|Attaque téméraire|Avantage à tes attaques en FOR ce tour. Les ennemis ont aussi l'avantage contre toi.
2|P|Sens du danger|Avantage aux sauvegardes de DEX contre ce que tu vois venir.
5|P|Attaque supplémentaire|Deux attaques avec l'action Attaquer.
5|P|Déplacement rapide|+3 m de vitesse sans armure lourde.
7|P|Instinct sauvage|Avantage à l'initiative.
9|P|Critique brutal|Un dé de dégâts en plus sur un critique (2 au 13, 3 au 17).
11|P|Rage implacable|À 0 PV en rage : sauvegarde de CON DD 10 pour rester à 1 PV (+5 au DD à chaque fois).
3|S-B|Frénésie|En rage, une attaque de corps à corps en action bonus à chaque tour. Un niveau d'épuisement à la fin.
6|S-P|Rage aveugle|En rage, ni charmé ni effrayé.
14|S-R|Représailles|Blessé par une créature au contact : attaque-la en réaction.`},
 "Barde":{l:"B",dv:8,sv:["dex","cha"],inc:"cha",type:"plein",min:n=>n>9?4:n>3?3:2,sous:"Collège du savoir",
  ress:[["insp","Inspiration bardique",n=>n>=5?"c":"l",(n,m)=>Math.max(1,m.cha)]],
  cap:`1|B|Inspiration bardique|Un allié à 18 m reçoit un dé (d6, d8 au 5, d10 au 10, d12 au 15) à ajouter à un jet dans les 10 min.|insp
2|P|Touche-à-tout|Moitié de la maîtrise aux tests sans maîtrise.
2|P|Chant de repos|Repos court : tes alliés qui dépensent un DV récupèrent 1d6 PV en plus.
3|P|Expertise|Maîtrise doublée sur deux compétences (quatre au niveau 10).
6|A|Contre-charme|Tes alliés à 9 m ont l'avantage contre peur et charme jusqu'à ton prochain tour.
3|S-R|Mots cinglants|Dépense une inspiration : retire le dé à l'attaque, au test ou aux dégâts d'un ennemi à 18 m.|insp
14|S-G|Compétence hors pair|Dépense une inspiration pour ton propre test de caractéristique.|insp`},
 "Clerc":{l:"C",dv:8,sv:["sag","cha"],inc:"sag",type:"plein",prep:(n,m)=>n+m.sag,min:n=>n>9?5:n>3?4:3,sous:"Domaine de la vie",
  ress:[["cd","Conduit divin","c",n=>n>17?3:n>5?2:n>1?1:0]],
  cap:`2|A|Renvoi des morts-vivants|Conduit divin. Morts-vivants à 9 m : sauvegarde de SAG ou fuite 1 min. Au niveau 5, détruit ceux de FP 1/2 ou moins.|cd
10|A|Intervention divine|Appelle ta divinité : réussite si d100 est inférieur ou égal à ton niveau. Une fois par semaine si réussi.
1|S-P|Disciple de la vie|Tes sorts de soin rendent 2 + niveau du sort PV de plus.
2|S-A|Préservation de la vie|Conduit divin : répartis 5 PV par niveau entre alliés à 9 m, jusqu'à la moitié de leur maximum.|cd
6|S-P|Guérisseur béni|Soigner un autre te rend 2 + niveau du sort PV.
8|S-P|Frappe divine|Une fois par tour, ton arme fait 1d8 radiants de plus (2d8 au 14).`},
 "Druide":{l:"D",dv:8,sv:["int","sag"],inc:"sag",type:"plein",prep:(n,m)=>n+m.sag,min:n=>n>9?4:n>3?3:2,sous:"Cercle de la terre",
  ress:[["fs","Forme sauvage","c",n=>n>1?2:0]],
  cap:`1|P|Druidique|Langue secrète des druides.
2|A|Forme sauvage|Deviens une bête déjà vue, pour la moitié de ton niveau en heures. FP 1/4 sans vol ni nage au niveau 2, FP 1/2 au 4, FP 1 au 8. Tu prends ses PV.|fs
18|P|Incantation animale|Tu lances des sorts en forme sauvage.
2|S-P|Récupération naturelle|Une fois par jour, repos court : récupère des emplacements pour un total de la moitié de ton niveau, arrondie au supérieur (niveau 5 maximum).
6|S-P|Foulée tellurique|Le terrain difficile non magique ne te ralentit pas.`},
 "Ensorceleur":{l:"E",dv:6,sv:["con","cha"],inc:"cha",type:"plein",min:n=>n>9?6:n>3?5:4,sous:"Lignée draconique",
  ress:[["ps","Points de sorcellerie","l",n=>n>1?n:0]],
  cap:`2|B|Source de magie|Crée un emplacement : niv. 1 = 2 pts, 2 = 3, 3 = 5, 4 = 6, 5 = 7. Ou convertis un emplacement en autant de points que son niveau.
3|G|Métamagie : accélération|2 points : un sort d'1 action se lance en action bonus.|ps
3|G|Métamagie : jumelage|Autant de points que le niveau du sort : vise une seconde cible avec un sort à cible unique.|ps
3|G|Métamagie : intensité|3 points : une cible a un désavantage à sa première sauvegarde.|ps
3|G|Métamagie : prudence|1 point : autant d'alliés que ton CHA réussissent d'office la sauvegarde.|ps
1|S-P|Résistance draconique|+1 PV par niveau. CA = 13 + DEX sans armure.
6|S-P|Affinité élémentaire|Ajoute CHA aux dégâts de ton élément.
14|S-B|Ailes de dragon|Vol à ta vitesse normale.`},
 "Guerrier":{dv:10,sv:["for","con"],att:n=>n>19?4:n>10?3:n>4?2:1,sous:"Champion",crit:n=>n>14?18:n>2?19:20,
  ress:[["sec","Second souffle","c",n=>1],["fou","Fougue","c",n=>n>16?2:n>1?1:0],["ind","Inflexible","l",n=>n>16?3:n>12?2:n>8?1:0]],
  cap:`1|B|Second souffle|Récupère 1d10 + niveau PV.|sec
1|P|Style de combat|Archerie +2 au toucher à distance, Défense +1 CA, Duel +2 dégâts à une main, etc.
2|G|Fougue|Une action supplémentaire ce tour.|fou
5|P|Attaque supplémentaire|Deux attaques par action Attaquer (3 au niveau 11, 4 au 20).
9|G|Inflexible|Relance une sauvegarde ratée.|ind
3|S-P|Critique amélioré|Critique sur 19-20 (18-20 au niveau 15).
7|S-P|Athlète remarquable|Moitié de la maîtrise aux tests de FOR, DEX et CON sans maîtrise.
18|S-P|Survivant|À chaque tour, si tu as moins de la moitié de tes PV : +5 + CON PV.`},
 "Magicien":{l:"M",dv:6,sv:["int","sag"],inc:"int",type:"plein",prep:(n,m)=>n+m.int,min:n=>n>9?5:n>3?4:3,sous:"École d'évocation",
  ress:[["resta","Restauration arcanique","l",n=>1]],
  cap:`1|P|Restauration arcanique|Une fois par jour, après un repos court : récupère des emplacements pour un total de la moitié de ton niveau, arrondie au supérieur (niveau 5 maximum).|resta
1|P|Rituels|Tu peux lancer en rituel tout sort rituel de ton grimoire, même non préparé.
18|P|Maîtrise des sorts|Un sort de niveau 1 et un de niveau 2 à volonté.
2|S-P|Façonneur de sorts|1 + niveau du sort alliés réussissent d'office la sauvegarde contre tes évocations et ne subissent rien.
6|S-P|Sort mineur puissant|Tes sorts mineurs font la moitié des dégâts même si la sauvegarde réussit.
10|S-P|Évocation amplifiée|+INT aux dégâts de tes évocations.`},
 "Moine":{dv:8,sv:["for","dex"],att:n=>n>4?2:1,sous:"Voie de la paume",
  ress:[["ki","Ki","c",n=>n>1?n:0]],
  cap:`1|B|Arts martiaux|Après l'action Attaquer : une attaque à mains nues (1d4, 1d6 au 5, 1d8 au 11, 1d10 au 17).
1|P|Défense sans armure|CA = 10 + DEX + SAG sans armure ni bouclier.
2|B|Déluge de coups|1 ki après l'action Attaquer : deux attaques à mains nues.|ki
2|B|Patience défensive|1 ki : action Esquiver.|ki
2|B|Pas du vent|1 ki : Se désengager ou Foncer, saut doublé.|ki
3|R|Parade de projectiles|Réduis les dégâts d'un projectile de 1d10 + DEX + niveau. À 0, renvoie-le pour 1 ki.
4|R|Chute ralentie|Réduis les dégâts de chute de 5 fois ton niveau.
5|G|Frappe étourdissante|1 ki quand tu touches : sauvegarde de CON ou étourdi jusqu'à la fin de ton prochain tour.|ki
7|P|Dérobade|Sauvegarde de DEX réussie : aucun dégât. Ratée : la moitié.
7|A|Sérénité|Met fin à un charme ou une peur sur toi.
14|P|Âme de diamant|Maîtrise de toutes les sauvegardes. 1 ki pour relancer.
3|S-P|Technique de la paume|Déluge de coups : à terre (DEX), repoussé de 4,50 m (FOR) ou sans réaction.
6|S-A|Plénitude physique|Récupère 3 fois ton niveau en PV, une fois par repos long.`},
 "Occultiste":{l:"O",dv:8,sv:["sag","cha"],inc:"cha",type:"pacte",min:n=>n>9?4:n>3?3:2,sous:"Le Fiélon",
  ress:[["arc6","Arcanum niv. 6","l",n=>n>10?1:0],["arc7","Arcanum niv. 7","l",n=>n>12?1:0],["arc8","Arcanum niv. 8","l",n=>n>14?1:0],["arc9","Arcanum niv. 9","l",n=>n>16?1:0]],
  cap:`1|P|Magie de pacte|Tes emplacements reviennent au repos court et sont tous du niveau maximum.
2|P|Manifestations occultes|Deux invocations au choix, par exemple Décharge déchirante : +CHA aux dégâts de Décharge occulte.
3|P|Faveur de pacte|Chaîne (familier), Lame (arme) ou Grimoire (trois sorts mineurs).
1|S-P|Bénédiction du ténébreux|Réduire un ennemi à 0 PV te donne CHA + niveau PV temporaires.
6|S-G|La chance du ténébreux|+1d10 à un test ou une sauvegarde, une fois par repos court.
10|S-P|Résilience fiélonne|Résistance à un type de dégâts choisi à chaque repos.`},
 "Paladin":{l:"P",dv:10,sv:["sag","cha"],inc:"cha",type:"demi",prep:(n,m)=>Math.floor(n/2)+m.cha,min:()=>0,att:n=>n>4?2:1,sous:"Serment de dévotion",
  ress:[["imp","Imposition des mains (PV)","l",n=>n*5],["sens","Sens divin","l",(n,m)=>Math.max(1,1+m.cha)],["cd","Conduit divin","c",n=>n>2?1:0]],
  cap:`1|A|Imposition des mains|Rends des PV en puisant dans ta réserve de 5 par niveau, ou 5 points pour guérir une maladie ou un poison.|imp
1|A|Sens divin|Repère célestes, fiélons et morts-vivants à 18 m.|sens
2|G|Châtiment divin|Quand tu touches au corps à corps : dépense un emplacement pour +2d8 radiants (+1d8 par niveau au-delà du 1er, 5d8 maximum, +1d8 contre fiélon et mort-vivant).
2|P|Style de combat|Défense +1 CA, Duel +2 dégâts, Protection ou Armes à deux mains.
5|P|Attaque supplémentaire|Deux attaques par action Attaquer.
6|P|Aura de protection|Toi et tes alliés à 3 m ajoutez ton CHA aux sauvegardes (minimum +1).
10|P|Aura de courage|Toi et tes alliés à 3 m ne pouvez pas être effrayés.
11|P|Châtiment divin amélioré|Chaque coup au corps à corps fait 1d8 radiants de plus.
3|S-A|Arme sacrée|Conduit divin : +CHA au toucher pendant 1 min, l'arme brille.|cd
7|S-P|Aura de dévotion|Toi et tes alliés à 3 m ne pouvez pas être charmés.`},
 "Rôdeur":{l:"R",dv:10,sv:["for","dex"],inc:"sag",type:"demi",min:()=>0,att:n=>n>4?2:1,sous:"Chasseur",ress:[],
  cap:`1|P|Ennemi juré|Avantage pour pister et te souvenir d'informations sur un type de créature.
1|P|Explorateur-né|Bonus d'exploration dans ton terrain favori.
2|P|Style de combat|Archerie +2 au toucher à distance, Défense +1 CA, Duel +2 dégâts, Deux armes.
3|A|Vigilance primitive|Dépense un emplacement : sens les aberrations, dragons, fées, fiélons et autres à 1,5 km.
5|P|Attaque supplémentaire|Deux attaques par action Attaquer.
8|P|Foulée tellurique|Le terrain difficile non magique ne te ralentit pas.
14|B|Disparition|Se cacher en action bonus.
3|S-P|Pourfendeur de colosses|Une fois par tour, +1d8 contre une cible déjà blessée. (Une des trois options de Proie du chasseur.)
7|S-P|Tactiques défensives|Au choix, par exemple désavantage aux attaques d'opportunité contre toi.`},
 "Roublard":{dv:8,sv:["dex","int"],sous:"Voleur",ress:[["veine","Coup de chance","c",n=>n>19?1:0]],
  cap:`1|G|Attaque sournoise|Une fois par tour : 1d6 par tranche de 2 niveaux (1d6 au 1, 2d6 au 3, 3d6 au 5). Il faut l'avantage, ou un allié au contact de la cible, et une arme de finesse ou à distance.
1|P|Expertise|Maîtrise doublée sur deux compétences (quatre au niveau 6).
2|B|Ruse|Foncer, Se désengager ou Se cacher en action bonus.
5|R|Esquive instinctive|Divise par deux les dégâts d'une attaque que tu vois.
7|P|Dérobade|Sauvegarde de DEX réussie : aucun dégât. Ratée : la moitié.
11|P|Talent|Avec ta maîtrise, tout 9 ou moins au d20 d'un test compte comme 10.
3|S-B|Mains lestes|Ruse permet aussi d'utiliser un objet, crocheter ou voler à la tire.
9|S-P|Furtivité suprême|Avantage en Discrétion si tu bouges de moins de la moitié de ta vitesse.`}
};

/* Armes : nom|dés|type|propriétés|cat (s simple, g guerre)|kg */
const ARMES_TXT = `Bâton|1d6|contondant|polyvalente 1d8|s|2
Dague|1d4|perforant|finesse, légère, lancer 6/18 m|s|0.5
Gourdin|1d4|contondant|légère|s|1
Hachette|1d6|tranchant|légère, lancer 6/18 m|s|1
Javeline|1d6|perforant|lancer 9/36 m|s|1
Lance|1d6|perforant|lancer 6/18 m, polyvalente 1d8|s|1.5
Marteau léger|1d4|contondant|légère, lancer 6/18 m|s|1
Masse d'armes|1d6|contondant||s|2
Massue|1d8|contondant|deux mains|s|5
Serpe|1d4|tranchant|légère|s|1
Arbalète légère|1d8|perforant|distance 24/96 m, chargement, deux mains|s|2.5
Arc court|1d6|perforant|distance 24/96 m, deux mains|s|1
Fronde|1d4|contondant|distance 9/36 m|s|0
Fléchette|1d4|perforant|distance 6/18 m, finesse, lancer|s|0.1
Cimeterre|1d6|tranchant|finesse, légère|g|1.5
Coutille|1d10|tranchant|allonge, lourde, deux mains|g|3
Épée à deux mains|2d6|tranchant|lourde, deux mains|g|3
Épée courte|1d6|perforant|finesse, légère|g|1
Épée longue|1d8|tranchant|polyvalente 1d10|g|1.5
Fléau|1d8|contondant||g|1
Fouet|1d4|tranchant|finesse, allonge|g|1.5
Hache à deux mains|1d12|tranchant|lourde, deux mains|g|3.5
Hache d'armes|1d8|tranchant|polyvalente 1d10|g|2
Hallebarde|1d10|tranchant|allonge, lourde, deux mains|g|3
Lance d'arçon|1d12|perforant|allonge, spéciale|g|3
Maillet d'armes|2d6|contondant|lourde, deux mains|g|5
Marteau de guerre|1d8|contondant|polyvalente 1d10|g|1
Morgenstern|1d8|perforant||g|2
Pic de guerre|1d8|perforant||g|1
Pique|1d10|perforant|allonge, lourde, deux mains|g|9
Rapière|1d8|perforant|finesse|g|1
Trident|1d6|perforant|lancer 6/18 m, polyvalente 1d8|g|2
Arbalète de poing|1d6|perforant|distance 9/36 m, chargement, légère|g|1.5
Arbalète lourde|1d10|perforant|distance 30/120 m, chargement, lourde, deux mains|g|9
Arc long|1d8|perforant|distance 45/180 m, lourde, deux mains|g|1
Mains nues|1|contondant||s|0`;
const ARMES = ARMES_TXT.split("\n").map(l=>{const[n,d,t,p,c,k]=l.split("|");return{n,d,t,p,c,k:+k}});
/* Armures : CA de base, DEX maximum ajoutée, discrétion désavantagée */
const ARMURES = {"Aucune":[10,99],"Défense sans armure (CON)":[10,99,0,"con"],"Défense sans armure (SAG)":[10,99,0,"sag"],"Armure de mage / draconique":[13,99],"Matelassée":[11,99,1],"Cuir":[11,99],"Cuir clouté":[12,99],"Peaux":[12,2],"Chemise de mailles":[13,2],"Écailles":[14,2,1],"Cuirasse":[14,2],"Demi-plate":[15,2,1],"Broigne":[14,0,1],"Cotte de mailles":[16,0,1],"Clibanion":[17,0,1],"Harnois":[18,0,1]};

const OBJETS = [
 ["Potion de guérison",1,"2d4+2"],["Potion de guérison supérieure",1,"4d4+4"],["Potion de guérison majeure",1,"8d4+8"],["Potion de guérison suprême",1,"10d4+20"],
 ["Antidote",1],["Baie nourricière",1,"1"],["Trousse de soins",1],["Feu grégeois",1],["Eau bénite",1],["Acide (fiole)",1],["Huile (flasque)",1],["Torche",1],["Rations (1 jour)",1],["Corde en chanvre (15 m)",1],["Grappin",1],["Outils de voleur",1],["Carreaux",20],["Flèches",20],["Gourde",1],["Sac de couchage",1],["Parchemin de sort",1]
];
const OBJ_AIDE = {"Potion":"Boire ou faire boire : 1 action.","Antidote":"1 action. Avantage aux sauvegardes contre le poison pendant 1 h.","Trousse de soins":"1 action, 10 usages. Stabilise sans jet une créature à 0 PV.","Feu grégeois":"1 action, jet à 6 m. 1d4 feu au début de chaque tour, DEX DD 10 pour éteindre.","Eau bénite":"1 action, jet à 6 m. 2d6 radiants aux fiélons et morts-vivants.","Acide":"1 action, jet à 6 m. 2d6 acide.","Huile":"1 action, jet à 6 m. +5 dégâts de feu si la cible prend feu dans la minute.","Torche":"Lumière vive à 6 m pendant 1 h.","Baie nourricière":"1 action. Rend 1 PV.","Outils de voleur":"DEX + maîtrise pour crocheter ou désamorcer.","Parchemin":"Lance le sort sans emplacement s'il est sur la liste de ta classe."};

const ETATS = {
 "À terre":"Désavantage à tes attaques. Avantage contre toi au contact, désavantage à distance. Se relever coûte la moitié de ta vitesse.",
 "Agrippé":"Vitesse 0. S'échapper : action, Athlétisme ou Acrobaties contre l'Athlétisme de l'adversaire.",
 "Assourdi":"Tu n'entends rien.",
 "Aveuglé":"Désavantage à tes attaques, avantage contre toi. Tu rates tout test qui demande la vue.",
 "Charmé":"Tu ne peux pas attaquer qui te charme. Avantage à ses tests sociaux sur toi.",
 "Effrayé":"Désavantage à tes attaques et tests tant que tu vois la source. Tu ne peux pas t'en approcher.",
 "Empoisonné":"Désavantage à tes attaques et tests.",
 "Entravé":"Vitesse 0. Désavantage à tes attaques et sauvegardes de DEX, avantage contre toi.",
 "Étourdi":"Ni action, ni réaction, ni mouvement. Échec d'office en FOR et DEX. Avantage contre toi.",
 "Inconscient":"À terre, sans action. Avantage contre toi, et tout coup au contact est critique. Échec d'office en FOR et DEX.",
 "Incapable d'agir":"Ni action ni réaction.",
 "Invisible":"Avantage à tes attaques, désavantage contre toi.",
 "Paralysé":"Ni action ni mouvement. Échec d'office en FOR et DEX. Avantage contre toi, et tout coup au contact est critique.",
 "Pétrifié":"Transformé en pierre, sans action. Résistance à tous les dégâts, avantage contre toi."
};
const EPUIS = ["Aucun effet.","Désavantage aux tests de caractéristique.","Et vitesse divisée par deux.","Et désavantage aux attaques et sauvegardes.","Et maximum de PV divisé par deux.","Et vitesse réduite à 0.","Mort."];

/* Actions communes : type, nom, quand, effet */
const ACTIONS = [
 ["A","Attaquer","Tu veux blesser quelqu'un.","Un jet d'attaque avec une arme. Certaines classes en font plusieurs."],
 ["A","Lancer un sort","Le sort demande 1 action.","Dépense un emplacement, sauf pour un sort mineur."],
 ["A","Se désengager","Tu es au contact et veux partir sans danger.","Ton déplacement ne provoque pas d'attaque d'opportunité ce tour."],
 ["A","Esquiver","Tu es ciblé et dois tenir.","Désavantage aux attaques contre toi, avantage à tes sauvegardes de DEX, jusqu'à ton prochain tour."],
 ["A","Aider","Un allié tente quelque chose de difficile.","Avantage à son prochain test, ou à sa prochaine attaque contre un ennemi à 1,50 m de toi."],
 ["A","Foncer","Tu es trop loin.","Ta vitesse est doublée pour ce tour."],
 ["A","Se cacher","Personne ne te voit clairement.","Test de Discrétion contre la Perception passive. Réussi : avantage à ta prochaine attaque."],
 ["A","Se tenir prêt","Le bon moment n'est pas encore là.","Choisis un déclencheur. Tu agis avec ta réaction quand il arrive. Un sort préparé ainsi demande la concentration."],
 ["A","Chercher","Tu soupçonnes un piège, un ennemi caché ou un passage.","Test de Perception ou d'Investigation."],
 ["A","Utiliser un objet","Boire une potion, allumer une torche, actionner un levier.","Un objet dont l'usage demande ton action."],
 ["A","Agripper","Tu veux immobiliser un ennemi.","Remplace une attaque. Ton Athlétisme contre son Athlétisme ou ses Acrobaties : sa vitesse tombe à 0."],
 ["A","Bousculer","Il est près du vide, ou tu veux le mettre à terre.","Remplace une attaque. Même opposition : à terre, ou repoussé de 1,50 m."],
 ["A","Stabiliser","Un allié est à 0 PV.","Test de Médecine DD 10. Réussi : il ne risque plus de mourir."],
 ["A","Improviser","Tu as une idée.","Décris-la : le MJ choisit le test."],
 ["B","Attaque à deux armes","Tu tiens deux armes légères et tu viens d'attaquer.","Une attaque avec l'autre main, sans ajouter ton modificateur aux dégâts."],
 ["R","Attaque d'opportunité","Un ennemi quitte ton contact sans se désengager.","Une attaque de corps à corps immédiate."],
 ["G","Interagir avec un objet","Une fois par tour.","Dégainer, ouvrir une porte, ramasser une arme. Une deuxième interaction coûte l'action."],
 ["G","Parler","À tout moment.","Quelques mots, un cri, un geste."]
];
const REGLES = [
 ["Avantage et désavantage","Lance deux d20, garde le meilleur avec l'avantage, le pire avec le désavantage. Les deux s'annulent, et ne se cumulent pas."],
 ["Coup critique","20 naturel à l'attaque : touche toujours et lance les dés de dégâts deux fois. 1 naturel : rate toujours."],
 ["Concentration","Un seul sort à la fois. Blessé : sauvegarde de CON, DD 10 ou la moitié des dégâts, au plus élevé. Un nouveau sort à concentration met fin au premier."],
 ["Sort en action bonus","Si tu lances un sort en action bonus, le seul autre sort permis à ton tour est un sort mineur d'une action."],
 ["À 0 PV","Au début de ton tour, d20 : 10 ou plus est un succès. Trois succès, stable. Trois échecs, mort. 20 : tu reviens à 1 PV. 1 : deux échecs. Être blessé : un échec, deux si critique."],
 ["Mort instantanée","Si les dégâts restants après 0 PV atteignent ton maximum de PV."],
 ["Repos court","1 h. Dépense des dés de vie : dé + CON PV chacun."],
 ["Repos long","8 h, un par 24 h. Tous les PV, tous les emplacements, la moitié des dés de vie, un niveau d'épuisement en moins."],
 ["Abri","Partiel : +2 à la CA et aux sauvegardes de DEX. Aux trois quarts : +5. Total : impossible à cibler."],
 ["Terrain difficile","Chaque mètre en coûte deux."],
 ["Chute","1d6 par tranche de 3 m, 20d6 maximum. Tu atterris à terre."],
 ["Surprise","Les créatures surprises n'agissent pas au premier tour, et n'ont pas de réaction avant sa fin."],
 ["Attaque à distance au contact","Désavantage si un ennemi capable d'agir est à 1,50 m de toi."],
 ["DD courants","Très facile 5, facile 10, moyen 15, difficile 20, très difficile 25, presque impossible 30."],
 ["Perception passive","10 + modificateur de Perception. +5 avec l'avantage, -5 avec le désavantage."],
 ["PV temporaires","Perdus en premier. Ils ne se cumulent pas : garde les plus élevés."],
 ["Résistance et vulnérabilité","Moitié ou double des dégâts, après tous les autres calculs."],
 ["Inspiration","Donnée par le MJ. À dépenser pour avoir l'avantage sur un jet."],
 ["Sauter","En longueur : ta valeur de Force en pieds, soit 30 cm par point, avec 3 m d'élan. Moitié sans élan."]
];

const PX_FP = {"0":10,"1/8":25,"1/4":50,"1/2":100,1:200,2:450,3:700,4:1100,5:1800,6:2300,7:2900,8:3900,9:5000,10:5900,11:7200,12:8400,13:10000,14:11500,15:13000,16:15000,17:18000,18:20000,19:22000,20:25000,21:33000,22:41000,23:50000,24:62000,30:155000};
/* Difficulté : barème propre à l'appli. Repère du SRD : quatre aventuriers viennent à bout d'une créature dont le FP égale leur niveau. */
const SEUILS = n => { const m = PX_FP[n] / 4; return [m * .5, m, m * 1.5, m * 2.25].map(v => Math.round(v / 5) * 5); };
/* Noms ou tables remplacés par une version libre : signalés par une pastille bleue */
const MODIF = new Set(["Disque flottant","Fou rire","Aura magique de l'arcaniste","Flèche acide","Petite hutte","Chien de garde","Coffre secret","Sanctuaire privé","Sphère résiliente","Tentacules noirs","Lien télépathique","Main arcanique","Convocations instantanées","Danse irrésistible","Sphère glaciale","Épée arcanique","Manoir somptueux","Humain adaptable","Nain des hauts pics","Elfe des clairières","Elfe des profondeurs","Halfelin trapu","Gnome des fourrés","Manteau passe-inaperçu","Jeu de plateau"]);

/* Bestiaire. Ligne courte : nom|FP|CA|PV
   Ligne complète : ...|taille et type|vitesse|for,dex,con,int,sag,cha|traits|attaques (nom~bonus ou DD~dégâts~note ; séparées par ;) */
const MONSTRES_TXT = `Aboleth|10|17|135
Acolyte|1/4|10|9|M humanoïde|9 m|10,10,10,10,14,11|Sorts de clerc : attaque +4, DD 12. Bénédiction, soins, sanctuaire, flamme sacrée.|Gourdin~+2~1d4 contondants
Aigle|0|12|3
Aigle géant|1|13|26
Âme en peine|5|13|67|M mort-vivant|vol 18 m|6,16,16,12,14,15|Traverse les murs. Résiste aux dégâts non magiques. Immunisé au nécrotique et au poison. Désavantage au soleil.|Absorption de vie~+6~4d8+3 nécrotiques~CON DD 14 ou maximum de PV réduit d'autant
Androsphinx|17|17|199
Ankheg|2|14|39|G monstruosité|9 m, creuse 3 m|17,11,13,1,13,6||Morsure~+5~2d6+3 tranchants~+1d6 acide, agrippé DD 13;Jet d'acide~DD 13 DEX~3d6 acide~ligne 9 m, recharge 6
Araignée|0|12|1
Araignée de phase|3|13|32
Araignée géante|1|14|26|G bête|9 m, escalade 9 m|14,16,12,2,11,4|Marche dans les toiles. +7 en Discrétion.|Morsure~+5~1d8+3 perforants~CON DD 11 : 2d8 poison, moitié si réussi;Toile~+5~~18 m, entravé, FOR DD 12, recharge 5-6
Araignée-loup géante|1/4|13|11|M bête|12 m, escalade 12 m|12,16,13,3,12,4|+7 en Discrétion.|Morsure~+3~1d6+1 perforants~CON DD 11 : 2d6 poison, moitié si réussi
Arbre éveillé|2|13|59
Arbuste éveillé|0|9|10
Archimage|12|12|99|M humanoïde|9 m|10,14,12,20,15,16|Avantage contre la magie. Sorts : attaque +9, DD 17, jusqu'au niveau 9 (arrêt du temps, cône de froid, contresort, globe d'invulnérabilité).|Dague~+6~1d4+2 perforants
Armure animée|1|18|33|M créature artificielle|7,50 m|14,11,13,1,3,1|Immunisée au poison et aux psychiques. Inerte dans un champ antimagie. Deux attaques.|Coup~+4~1d6+2 contondants
Assassin|8|15|78|M humanoïde|9 m|11,16,14,13,11,10|Avantage au premier tour contre qui n'a pas joué, critique si surpris. Attaque sournoise 4d6. Dérobade. Deux attaques.|Épée courte~+6~1d6+3 perforants~CON DD 15 : 7d6 poison, moitié si réussi;Arbalète légère~+6~1d8+3 perforants~24/96 m, même poison
Azer|2|17|39
Babélien|2|9|67
Babouin|0|12|3
Balor|19|19|262|TG démon|12 m, vol 24 m|26,15,22,20,16,22|Avantage contre la magie. Aura de feu 3d6. Explose à sa mort (DEX DD 20, 20d6 feu). Deux attaques.|Épée~+14~3d8+8 tranchants~+3d8 foudre;Fouet~+14~2d6+8 tranchants~+3d6 feu, allonge 9 m, FOR DD 20 ou tiré
Bandit|1/8|12|11|M humanoïde|9 m|11,12,12,10,10,10||Cimeterre~+3~1d6+1 tranchants;Arbalète légère~+3~1d8+1 perforants~24/96 m
Bandit, capitaine|2|15|65|M humanoïde|9 m|15,16,14,14,11,14|Trois attaques. Parade en réaction : +2 CA.|Cimeterre~+5~1d6+3 tranchants;Dague~+5~1d4+3 perforants~6/18 m
Basilic|3|15|52|M monstruosité|6 m|16,8,15,2,8,7|Regard pétrifiant à 9 m : CON DD 12, entravé puis pétrifié.|Morsure~+5~2d6+3 perforants~+2d6 poison
Bec de hache|1/4|11|19
Béhir|11|17|168
Belette|0|13|1
Belette géante|1/8|13|9
Berserker|2|13|67|M humanoïde|9 m|16,12,17,9,11,9|Témérité : avantage à ses attaques et contre lui.|Hache à deux mains~+5~1d12+3 tranchants
Blaireau|0|10|3
Blaireau géant|1/4|10|13
Blême|2|13|36|M mort-vivant|9 m|16,17,10,11,10,8|Puanteur : CON DD 10 à 1,50 m ou empoisonné 1 tour.|Griffes~+5~2d6+3 tranchants~CON DD 10 ou paralysé 1 min;Morsure~+3~2d8+3 perforants
Bulette|5|17|94|G monstruosité|12 m, creuse 12 m|19,11,21,2,10,5||Morsure~+7~4d12+4 perforants;Saut mortel~DD 16 FOR ou DEX~3d6+4 contondants~et 3d6+4 tranchants, à terre
Centaure|2|12|45
Cerf|0|13|4
Chacal|0|12|3
Chameau|1/8|9|15
Chat|0|12|2
Chauve-souris|0|12|1
Chauve-souris géante|1/4|13|22
Cheval de guerre|1/2|11|19|G bête|18 m|18,12,13,2,12,7|Charge de 6 m : FOR DD 14 ou à terre.|Sabots~+6~2d6+4 contondants
Cheval de selle|1/4|10|13
Cheval de trait|1/4|10|19
Chevalier|3|18|52|M humanoïde|9 m|16,11,14,11,11,15|Avantage contre la peur. Deux attaques. Commandement : +1d4 aux alliés. Parade +2 CA.|Épée à deux mains~+5~2d6+3 tranchants;Arbalète lourde~+2~1d10 perforants~30/120 m
Chèvre|0|10|4
Chèvre géante|1/2|11|19
Chien de chasse infernal|3|15|45|M fiélon|15 m|17,12,14,6,13,6|Immunisé au feu. Avantage si un allié est au contact de la cible.|Morsure~+5~1d8+3 perforants~+2d6 feu;Souffle de feu~DD 12 DEX~6d6 feu~cône 4,50 m, recharge 5-6
Chien du trépas|1|12|39
Chien esquiveur|1/4|13|22
Chimère|6|14|114|G monstruosité|9 m, vol 18 m|19,11,19,3,14,10|Trois attaques : morsure, cornes, griffes.|Morsure~+7~2d6+4 perforants;Cornes~+7~1d12+4 contondants;Griffes~+7~2d6+4 tranchants;Souffle de feu~DD 15 DEX~7d8 feu~cône 4,50 m, recharge 5-6
Chouette|0|11|1
Chouette géante|1/4|12|19
Chuul|4|16|93
Cockatrice|1/2|11|27|P monstruosité|6 m, vol 12 m|6,12,12,2,13,5||Morsure~+3~1d4+1 perforants~CON DD 11 deux fois ou pétrifié 24 h
Corbeau|0|12|1
Couatl|4|19|97
Crabe|0|11|2
Crabe géant|1/8|15|13
Crapaud géant|1|11|39|G bête|6 m, nage 12 m|15,13,13,2,10,3||Morsure~+4~1d10+2 perforants~+1d10 poison, agrippé DD 13, peut avaler
Criard|0|5|13
Crocodile|1/2|12|19|G bête|6 m, nage 9 m|15,10,13,2,10,5||Morsure~+4~1d10+2 perforants~agrippé et entravé DD 12
Crocodile géant|5|14|85
Cube gélatineux|2|6|84|G vase|4,50 m|14,3,20,1,6,1|Transparent : Perception DD 15 pour le voir.|Pseudopode~+4~3d6 acide;Engloutir~DD 12 DEX~3d6 acide~puis 6d6 par tour à l'intérieur
Cultiste|1/8|12|9|M humanoïde|9 m|11,12,10,10,11,10|Avantage contre charme et peur.|Cimeterre~+3~1d6+1 tranchants
Destrier noir|3|13|68
Déva|10|17|136
Diable à chaînes|8|16|85
Diable barbelé|5|15|110
Diable barbu|3|13|52
Diable cornu|11|18|178
Diable gelé|14|18|180
Diable osseux|9|19|142
Diablotin|1|13|10|TP diable|6 m, vol 12 m|6,17,13,11,12,14|Invisible à volonté. Change de forme. Avantage contre la magie. Résiste aux armes non magiques et non argentées.|Dard~+5~1d4+3 perforants~CON DD 11 : 3d6 poison, moitié si réussi
Diantrefosse|20|19|300
Djinn|11|17|161
Doppelganger|3|14|52|M monstruosité|9 m|11,18,14,11,12,14|Prend l'apparence d'un humanoïde. Lit les pensées. Surprise au premier tour : +3d6. Deux attaques.|Coup~+6~1d6+4 contondants
Dragon blanc, dragonnet|2|16|32|M dragon|9 m, vol 18 m|14,10,14,5,10,11|Immunisé au froid.|Morsure~+4~1d10+2 perforants~+1d4 froid;Souffle glacé~DD 12 CON~5d8 froid~cône 4,50 m, recharge 5-6
Dragon blanc, jeune|6|17|133|G dragon|12 m, vol 24 m|18,10,18,6,11,12|Immunisé au froid. Trois attaques.|Morsure~+7~2d10+4 perforants~+1d8 froid;Griffe~+7~2d6+4 tranchants;Souffle glacé~DD 15 CON~10d8 froid~cône 9 m, recharge 5-6
Dragon bleu, dragonnet|3|17|52|M dragon|9 m, vol 18 m|17,10,15,12,11,15|Immunisé à la foudre.|Morsure~+5~1d10+3 perforants~+1d6 foudre;Souffle~DD 12 DEX~4d10 foudre~ligne 9 m, recharge 5-6
Dragon bleu, jeune|9|18|152|G dragon|12 m, vol 24 m|21,10,19,14,13,17|Immunisé à la foudre. Trois attaques.|Morsure~+9~2d10+5 perforants~+1d10 foudre;Griffe~+9~2d6+5 tranchants;Souffle~DD 16 DEX~10d10 foudre~ligne 18 m, recharge 5-6
Dragon d'airain, dragonnet|1|16|16
Dragon d'airain, jeune|6|17|110
Dragon d'argent, dragonnet|2|17|45
Dragon d'argent, jeune|9|18|168
Dragon d'or, dragonnet|3|17|60
Dragon d'or, jeune|10|18|178
Dragon de bronze, dragonnet|2|17|32
Dragon de bronze, jeune|8|18|142
Dragon de cuivre, dragonnet|1|16|22
Dragon de cuivre, jeune|7|17|119
Dragon noir, dragonnet|2|17|33|M dragon|9 m, vol 18 m|15,14,13,10,11,13|Immunisé à l'acide.|Morsure~+4~1d10+2 perforants~+1d4 acide;Souffle acide~DD 11 DEX~5d8 acide~ligne 4,50 m, recharge 5-6
Dragon noir, jeune|7|18|127|G dragon|12 m, vol 24 m|19,14,17,12,11,15|Immunisé à l'acide. Trois attaques.|Morsure~+7~2d10+4 perforants~+1d8 acide;Griffe~+7~2d6+4 tranchants;Souffle acide~DD 14 DEX~11d8 acide~ligne 9 m, recharge 5-6
Dragon rouge, dragonnet|4|17|75|M dragon|9 m, vol 18 m|19,10,17,12,11,15|Immunisé au feu.|Morsure~+6~1d10+4 perforants~+1d6 feu;Souffle de feu~DD 13 DEX~7d6 feu~cône 4,50 m, recharge 5-6
Dragon rouge, jeune|10|18|178|G dragon|12 m, vol 24 m|23,10,21,14,11,19|Immunisé au feu. Trois attaques.|Morsure~+10~2d10+6 perforants~+1d6 feu;Griffe~+10~2d6+6 tranchants;Souffle de feu~DD 17 DEX~16d6 feu~cône 9 m, recharge 5-6
Dragon rouge, adulte|17|19|256|TG dragon|12 m, vol 24 m|27,10,25,16,13,21|Immunisé au feu. Trois actions et trois résistances légendaires. Présence terrifiante SAG DD 19. Trois attaques.|Morsure~+14~2d10+8 perforants~+2d6 feu;Griffe~+14~2d6+8 tranchants;Queue~+14~2d8+8 contondants;Souffle de feu~DD 21 DEX~18d6 feu~cône 18 m, recharge 5-6
Dragon vert, dragonnet|2|17|38|M dragon|9 m, vol 18 m|15,12,13,14,11,13|Immunisé au poison.|Morsure~+4~1d10+2 perforants~+1d6 poison;Souffle empoisonné~DD 11 CON~6d6 poison~cône 4,50 m, recharge 5-6
Dragon vert, jeune|8|18|136|G dragon|12 m, vol 24 m|19,12,17,16,13,15|Immunisé au poison. Trois attaques.|Morsure~+7~2d10+4 perforants~+2d6 poison;Griffe~+7~2d6+4 tranchants;Souffle empoisonné~DD 14 CON~12d6 poison~cône 9 m, recharge 5-6
Dretch|1/4|11|18
Drider|6|19|123
Drow|1/4|15|13|M humanoïde (elfe)|9 m|10,14,10,11,11,12|Lueurs féeriques et ténèbres 1/jour. Désavantage au soleil.|Épée courte~+4~1d6+2 perforants;Arbalète de poing~+4~1d6+2 perforants~9/36 m, CON DD 13 ou empoisonné 1 h
Druide|2|11|27|M humanoïde|9 m|10,12,13,12,15,11|Sorts de druide : attaque +4, DD 12. Enchevêtrement, vague tonnante, peau d'écorce.|Bâton~+2~1d6 contondants
Dryade|1|11|22
Duergar|1|16|26
Éclaireur|1/2|13|16|M humanoïde|9 m|11,14,12,11,13,11|Deux attaques.|Épée courte~+4~1d6+2 perforants;Arc long~+4~1d8+2 perforants~45/180 m
Éfrit|11|17|200
Élan|1/4|10|13
Élan géant|2|14|42
Élémentaire de l'air|5|15|90|G élémentaire|vol 27 m|14,20,14,6,10,6|Résiste à la foudre, au tonnerre et aux armes non magiques. Deux attaques.|Coup~+8~2d8+5 contondants;Tourbillon~DD 13 FOR~3d8+2 contondants~projeté à 6 m, recharge 4-6
Élémentaire de l'eau|5|14|114|G élémentaire|9 m, nage 27 m|18,14,18,5,10,8|Résiste à l'acide et aux armes non magiques. Deux attaques.|Coup~+7~2d8+4 contondants;Submersion~DD 15 FOR~2d8+4 contondants~agrippé, se noie, recharge 4-6
Élémentaire de la terre|5|17|126|G élémentaire|9 m, creuse 9 m|20,8,20,5,10,5|Résiste aux armes non magiques. Vulnérable au tonnerre. Deux attaques.|Coup~+8~2d8+5 contondants
Élémentaire du feu|5|13|102|G élémentaire|15 m|10,17,16,6,10,7|Immunisé au feu. Brûle qui le touche (1d10). Sensible à l'eau. Deux attaques.|Toucher~+6~2d6+3 feu~enflamme : 1d10 par tour
Éléphant|4|12|76
Enlaceur|5|20|93
Épaulard|3|12|90
Épée volante|1/4|17|17|P créature artificielle|vol 15 m|12,15,11,1,5,1|Inerte dans un champ antimagie.|Épée longue~+3~1d8+1 tranchants
Érinye|12|18|153
Espion|1|12|27|M humanoïde|9 m|10,15,10,12,14,16|Ruse en action bonus. Attaque sournoise 2d6. Deux attaques.|Épée courte~+4~1d6+2 perforants;Arbalète de poing~+4~1d6+2 perforants~9/36 m
Esprit follet|1/4|15|2
Ettercap|2|13|44|M monstruosité|9 m, escalade 9 m|14,15,13,7,12,8|Deux attaques.|Morsure~+4~1d8+2 perforants~+1d8 poison, CON DD 11 ou empoisonné 1 min;Griffes~+4~2d4+2 tranchants;Toile~+4~~9 m, entravé, FOR DD 11, recharge 5-6
Ettin|4|12|85|G géant|12 m|21,8,17,6,10,8|Deux têtes : avantage en Perception et contre bien des états. Deux attaques.|Hache d'armes~+7~2d8+5 tranchants;Morgenstern~+7~2d8+5 perforants
Fanatique|2|13|33|M humanoïde|9 m|11,14,12,10,13,14|Sorts de clerc : attaque +3, DD 11. Injonction, blessure, arme spirituelle. Deux attaques.|Dague~+4~1d4+2 perforants
Fantôme|4|11|45|M mort-vivant|vol 12 m|7,13,10,10,12,17|Traverse les murs, résistances multiples. Horreur : SAG DD 13 ou effrayé et vieilli. Possession : CHA DD 13.|Toucher flétrissant~+5~4d6+3 nécrotiques
Faucon|0|13|1
Faucon de sang|1/8|12|7
Feu follet|2|19|22|TP mort-vivant|vol 15 m|1,28,10,13,14,11|Invisible à volonté. Absorbe la vie d'une créature à 0 PV (CON DD 10 ou mort).|Décharge~+4~2d8 foudre
Garde|1/8|16|11|M humanoïde|9 m|13,12,12,10,11,10||Lance~+3~1d6+1 perforants~6/18 m
Gardien animé|7|17|142
Gargouille|2|15|52|M élémentaire|9 m, vol 18 m|15,11,16,6,11,7|Passe pour une statue. Résiste aux armes non magiques. Deux attaques.|Morsure~+4~1d6+2 perforants;Griffes~+4~1d6+2 tranchants
Géant des collines|5|13|105|TG géant|12 m|21,8,19,5,9,6|Deux attaques.|Massue~+8~3d8+5 contondants~allonge 3 m;Rocher~+8~3d10+5 contondants~18/72 m
Géant des nuages|9|14|200|TG géant|12 m|27,10,22,12,16,16|Avantage contre la magie. Deux attaques. Brouillard, vol, télékinésie.|Morgenstern~+12~3d8+8 perforants~allonge 3 m;Rocher~+12~4d10+8 contondants~18/72 m
Géant des pierres|7|17|126|TG géant|12 m|23,15,20,10,12,9|Deux attaques. Attrape les rochers.|Massue~+9~3d8+6 contondants~allonge 4,50 m;Rocher~+9~4d10+6 contondants~18/72 m, FOR DD 17 ou à terre
Géant des tempêtes|13|16|230|TG géant|15 m|29,14,20,16,18,18|Immunisé à la foudre et au tonnerre. Deux attaques.|Épée~+14~6d6+9 tranchants;Rocher~+14~4d12+9 contondants~18/72 m;Foudre~DD 17 DEX~12d8 foudre~150 m, recharge 5-6
Géant du feu|9|18|162|TG géant|9 m|25,9,23,10,14,13|Immunisé au feu. Deux attaques.|Épée~+11~6d6+7 tranchants;Rocher~+11~4d10+7 contondants~18/72 m
Géant du givre|8|15|138|TG géant|12 m|23,9,21,9,10,12|Immunisé au froid. Deux attaques.|Hache~+9~3d12+6 tranchants;Rocher~+9~4d10+6 contondants~18/72 m
Gelée ocre|2|8|45|G vase|3 m|15,6,14,2,6,1|Se divise sous la foudre ou une arme tranchante.|Pseudopode~+4~2d6+2 contondants~+1d6 acide
Glabrezu|9|17|157
Gladiateur|5|16|112|M humanoïde|9 m|18,15,16,10,12,15|Trois attaques. Parade +3 CA.|Lance~+7~2d6+4 perforants~6/18 m;Coup de bouclier~+7~2d4+4 contondants~FOR DD 15 ou à terre
Gnoll|1/2|15|22|M humanoïde|9 m|14,12,11,6,10,7|Carnage : tuer au contact lui donne une morsure en action bonus.|Morsure~+4~1d4+2 perforants;Lance~+4~1d6+2 perforants~6/18 m;Arc long~+3~1d8+1 perforants~45/180 m
Gnome des profondeurs (svirfnebelin)|1/2|15|16
Gobelin|1/4|15|7|P humanoïde (gobelinoïde)|9 m|8,14,10,10,8,8|Fuite agile : Se désengager ou Se cacher en action bonus. +6 en Discrétion.|Cimeterre~+4~1d6+2 tranchants;Arc court~+4~1d6+2 perforants~24/96 m
Gobelours|1|16|27|M humanoïde (gobelinoïde)|9 m|15,14,13,8,11,9|Attaque surprise : +2d6 au premier tour contre une cible surprise. +6 en Discrétion.|Morgenstern~+4~2d8+2 perforants;Javeline~+4~2d6+2 perforants~9/36 m, 1d6+2 à distance
Golem d'argile|9|14|133|G créature artificielle|6 m|20,9,18,3,8,1|Immunisé à l'acide et aux armes non magiques. Devient berserk à 60 PV. Deux attaques.|Coup~+8~2d10+5 contondants~CON DD 15 ou maximum de PV réduit
Golem de chair|5|9|93|M créature artificielle|9 m|19,9,18,6,10,5|La foudre le soigne. Craint le feu. Immunisé aux armes non magiques. Deux attaques.|Coup~+7~2d8+4 contondants
Golem de fer|16|20|210|G créature artificielle|9 m|24,9,20,3,11,1|Le feu le soigne, la foudre le ralentit. Deux attaques.|Coup~+13~3d8+7 contondants;Épée~+13~3d10+7 tranchants~allonge 3 m;Souffle empoisonné~DD 19 CON~10d8 poison~cône 4,50 m, recharge 6
Golem de pierre|10|17|178|G créature artificielle|9 m|22,9,20,3,11,1|Avantage contre la magie. Lenteur : SAG DD 17, recharge 5-6. Deux attaques.|Coup~+10~3d8+6 contondants
Gorgone|5|19|114|G monstruosité|12 m|20,11,18,2,12,7|Charge : FOR DD 16 ou à terre.|Cornes~+8~2d12+5 perforants;Souffle pétrifiant~DD 13 CON~~cône 9 m, recharge 5-6
Goule|1|12|22|M mort-vivant|9 m|13,15,10,7,10,6|Immunisée au poison et au charme.|Griffes~+4~2d4+2 tranchants~CON DD 10 ou paralysé 1 min (sauf elfe);Morsure~+2~2d6+2 perforants
Grand singe|1/2|12|19
Grenouille|0|11|1
Grenouille géante|1/4|11|18
Grick|2|14|27
Griffon|2|12|59|G monstruosité|9 m, vol 24 m|18,15,16,2,13,8|Deux attaques.|Bec~+6~1d8+4 perforants;Griffes~+6~2d6+4 tranchants
Guenaude marine|2|14|52
Guenaude nocturne|5|17|112
Guenaude verte|3|17|82|M fée|9 m|18,12,16,13,14,14|Imite les voix, change d'apparence, invisible à volonté.|Griffes~+6~2d8+4 tranchants
Guêpe géante|1/2|12|13
Guerrier tribal|1/8|12|11|M humanoïde|9 m|13,11,12,8,11,8|Avantage si un allié est au contact de la cible.|Lance~+3~1d6+1 perforants~6/18 m
Gynosphinx|11|17|136
Harpie|1|11|38|M monstruosité|6 m, vol 12 m|12,13,12,7,10,13|Chant captivant à 90 m : SAG DD 11 ou charmé et attiré. Deux attaques.|Griffes~+3~2d4+1 tranchants;Gourdin~+3~1d4+1 contondants
Hezrou|8|16|136
Hippocampe|0|11|1
Hippocampe géant|1/2|13|16
Hippogriffe|1|11|19
Hobgobelin|1/2|18|11|M humanoïde (gobelinoïde)|9 m|13,12,12,10,10,9|Avantage martial : +2d6 une fois par tour si un allié est au contact de la cible.|Épée longue~+3~1d8+1 tranchants;Arc long~+3~1d8+1 perforants~45/180 m
Homme-lézard|1/2|15|22|M humanoïde|9 m, nage 9 m|15,10,13,7,12,7|Deux attaques.|Morsure~+4~1d6+2 perforants;Gourdin lourd~+4~1d6+2 contondants;Javeline~+4~1d6+2 perforants~9/36 m
Homme-poisson|1/8|11|11
Homoncule|0|13|5
Hydre|8|15|172|TG monstruosité|9 m, nage 9 m|20,12,20,2,10,7|Cinq têtes, une attaque par tête. 25 dégâts en un tour coupent une tête, deux repoussent sauf brûlure.|Morsure~+8~1d10+5 perforants~allonge 3 m
Hyène|0|11|5
Hyène géante|1|12|45
Kobold|1/8|12|5|P humanoïde|9 m|7,15,9,8,7,8|Avantage si un allié est au contact de la cible. Désavantage au soleil.|Dague~+4~1d4+2 perforants;Fronde~+4~1d4+2 contondants~9/36 m
Kraken|23|18|472
Lamie|4|13|97
Lémure|0|7|13
Lézard|0|10|2
Lézard géant|1/4|12|19
Liche|21|17|135|M mort-vivant|9 m|11,16,16,20,14,16|Sorts jusqu'au niveau 9 : attaque +12, DD 20. Trois résistances et trois actions légendaires. Renaît par son phylactère.|Toucher paralysant~+12~3d6 froid~CON DD 18 ou paralysé 1 min
Licorne|5|12|67
Lion|1|12|26|G bête|15 m|17,15,13,3,12,8|Bond : FOR DD 13 ou à terre, puis morsure en action bonus. Avantage en meute.|Morsure~+5~1d8+3 perforants;Griffe~+5~1d6+3 tranchants
Loup|1/4|13|11|M bête|12 m|12,15,12,3,12,6|Avantage si un allié est au contact de la cible.|Morsure~+4~2d4+2 perforants~FOR DD 11 ou à terre
Loup arctique|3|13|75|G monstruosité|15 m|18,13,14,7,12,8|Immunisé au froid. Avantage en meute.|Morsure~+6~2d6+4 perforants~FOR DD 14 ou à terre;Souffle glacé~DD 12 DEX~4d8 froid~cône 4,50 m, recharge 5-6
Loup sanguinaire|1|14|37|G bête|15 m|17,15,15,3,12,7|Avantage si un allié est au contact de la cible.|Morsure~+5~2d6+3 perforants~FOR DD 13 ou à terre
Loup-garou|3|11|58|M humanoïde|9 m, 12 m en loup|15,13,14,10,11,10|Immunisé aux armes non magiques et non argentées. Deux attaques.|Morsure~+4~1d8+2 perforants~CON DD 12 ou lycanthropie;Griffes~+4~2d4+2 tranchants;Lance~+4~1d6+2 perforants
Mage|6|12|40|M humanoïde|9 m|9,14,11,17,12,11|CA 15 avec armure de mage. Sorts : attaque +6, DD 14. Boule de feu, contresort, foulée brumeuse, cône de froid.|Dague~+5~1d4+2 perforants
Magmatique|1/2|14|9
Malfrat|1/2|11|32|M humanoïde|9 m|15,11,14,10,10,11|Avantage si un allié est au contact de la cible. Deux attaques.|Masse d'armes~+4~1d6+2 contondants;Arbalète lourde~+2~1d10 perforants~30/120 m
Mammouth|6|13|126
Mante obscure|1/2|11|22
Manteleur|8|14|78
Manticore|3|14|68|G monstruosité|9 m, vol 15 m|17,16,17,7,12,8|Trois attaques. 24 pointes par jour.|Morsure~+5~1d8+3 perforants;Griffe~+5~1d6+3 tranchants;Pointe caudale~+5~1d8+3 perforants~30/60 m
Marilith|16|18|189
Méduse|6|15|127|M monstruosité|9 m|10,15,16,12,13,15|Regard à 9 m : CON DD 14 ou pétrifié progressivement. Trois attaques.|Chevelure~+5~1d4+2 perforants~+4d6 poison;Épée courte~+5~1d6+2 perforants;Arc long~+5~1d8+2 perforants~45/180 m, +2d6 poison
Méphite gelé|1/2|11|21
Méphite magmatique|1/2|11|22
Méphite poussiéreux|1/2|12|17
Méphite vaporeux|1/4|10|21
Merrow|2|13|45
Mille-pattes géant|1/4|13|4|P bête|9 m, escalade 9 m|5,14,12,1,7,3||Morsure~+4~1d4+2 perforants~CON DD 11 ou 3d6 poison
Mimique|2|12|58|M monstruosité|4,50 m|17,12,15,5,13,8|Passe pour un objet. Colle ce qui la touche.|Pseudopode~+5~1d8+3 contondants~agrippé DD 13;Morsure~+5~1d8+3 perforants~+1d8 acide
Minotaure|3|14|76|G monstruosité|12 m|18,11,16,6,16,9|Charge : +2d8, FOR DD 14 ou repoussé et à terre. Témérité.|Hache à deux mains~+6~2d12+4 tranchants;Cornes~+6~2d8+4 perforants
Moisissure violette|1/4|5|18
Molosse|1/8|12|5
Momie|3|11|58|M mort-vivant|6 m|16,8,15,6,10,12|Vulnérable au feu. Résiste aux armes non magiques. Regard : SAG DD 11 ou effrayé.|Poing putréfiant~+5~2d6+3 contondants~+3d6 nécrotiques, CON DD 12 ou malédiction
Mule|1/8|10|11
Naga corrupteur|8|15|75
Naga gardien|10|18|127
Nalfeshnie|13|18|184
Nécrophage|3|14|45|M mort-vivant|9 m|15,14,16,10,13,15|Résiste aux armes non magiques et non argentées. Désavantage au soleil. Deux attaques.|Absorption de vie~+4~1d6+2 nécrotiques~CON DD 13 ou maximum de PV réduit;Épée longue~+4~1d8+2 tranchants;Arc long~+4~1d8+2 perforants~45/180 m
Noble|1/8|15|9|M humanoïde|9 m|11,12,11,12,14,16|Parade +2 CA.|Rapière~+3~1d8+1 perforants
Nuée d'insectes|1/2|12|22
Nuée de chauves-souris|1/4|12|22
Nuée de corbeaux|1/4|12|24
Nuée de piranhas|1|13|28
Nuée de rats|1/4|10|24|M nuée|9 m|9,11,9,2,10,3|Résiste aux armes. Occupe l'espace d'une créature.|Morsures~+2~2d6 perforants~1d6 à la moitié de ses PV
Nuée de serpents venimeux|2|14|36
Ogre|2|11|59|G géant|12 m|19,8,16,5,7,7||Massue~+6~2d8+4 contondants;Javeline~+6~2d6+4 perforants~9/36 m
Ombre|1/2|12|16|M mort-vivant|12 m|6,14,13,6,10,8|Se cache en action bonus. Vulnérable au radiant. Résistances multiples.|Absorption de force~+4~2d6+2 nécrotiques~Force -1d4, mort à 0
Oni|7|16|110
Orc|1/2|13|15|M humanoïde|9 m|16,12,16,7,11,10|Agressif : action bonus pour avancer vers un ennemi.|Hache à deux mains~+5~1d12+3 tranchants;Javeline~+5~1d6+3 perforants~9/36 m
Otyugh|5|14|114
Ours brun|1|11|34|G bête|12 m, escalade 9 m|19,10,16,2,13,7|Deux attaques.|Morsure~+5~1d8+4 perforants;Griffes~+5~2d6+4 tranchants
Ours noir|1/2|11|19|M bête|12 m, escalade 9 m|15,10,14,2,12,7|Deux attaques.|Morsure~+3~1d6+2 perforants;Griffes~+3~2d4+2 tranchants
Ours polaire|2|12|42|G bête|12 m, nage 9 m|20,10,16,2,13,7|Deux attaques.|Morsure~+7~1d8+5 perforants;Griffes~+7~2d6+5 tranchants
Ours-garou|5|10|135
Ours-hibou|3|13|59|G monstruosité|12 m|20,12,17,3,12,7|Avantage en Perception. Deux attaques.|Bec~+7~1d10+5 perforants;Griffes~+7~2d8+5 tranchants
Oxydeur|1/2|14|27|M monstruosité|12 m|13,12,13,2,13,6|Rouille le métal non magique qui le touche : -1 cumulatif. Antennes : DEX DD 11.|Morsure~+3~1d8+1 perforants
Panthère|1/4|12|13|M bête|15 m, escalade 12 m|14,15,10,3,14,7|Bond : FOR DD 12 ou à terre, puis morsure en action bonus.|Morsure~+4~1d6+2 perforants;Griffe~+4~1d4+2 tranchants
Pégase|2|12|59
Pieuvre|0|12|3
Pieuvre géante|1|11|52
Piranha|0|13|1
Planétar|16|19|200
Plésiosaure|2|13|68
Poney|1/8|10|11
Pouding noir|4|7|85
Prêtre|2|13|27|M humanoïde|9 m|10,10,12,13,16,13|Sorts de clerc : attaque +5, DD 13. Esprits gardiens, arme spirituelle, soins. Peut ajouter 3d6 radiants à son arme.|Masse d'armes~+2~1d6 contondants
Pseudodragon|1/4|13|7
Quasit|1|13|7|TP démon|12 m|5,17,10,7,10,10|Invisible à volonté. Change de forme. Avantage contre la magie.|Griffes~+4~1d4+3 perforants~CON DD 10 ou 2d4 poison et empoisonné
Rakshasa|13|16|110
Rat|0|10|1
Rat géant|1/8|12|7|P bête|9 m|7,15,11,2,10,4|Avantage si un allié est au contact de la cible.|Morsure~+4~1d4+2 perforants
Rat-garou|2|12|33
Remorhaz|11|17|195
Requin de récif|1/2|12|22
Requin géant|5|13|126
Requin-chasseur|2|12|45
Rhinocéros|2|11|45
Roc|11|15|248
Roturier|0|10|4|M humanoïde|9 m|10,10,10,10,10,10||Gourdin~+2~1d4 contondants
Sahuagin|1/2|12|22
Salamandre|5|15|90
Sanglier|1/4|11|11|M bête|12 m|13,11,12,2,9,5|Charge : +1d6, FOR DD 11 ou à terre. Implacable à 1 PV.|Défenses~+3~1d6+1 tranchants
Sanglier géant|2|12|42
Sanglier-garou|4|10|78
Satyre|1/2|14|31
Scarabée de feu géant|0|13|4
Scorpion|0|11|1
Scorpion géant|3|15|52|G bête|12 m|15,13,15,1,9,3|Trois attaques.|Pince~+4~1d8+2 contondants~agrippé DD 12;Dard~+4~1d10+2 perforants~CON DD 12 : 4d10 poison, moitié si réussi
Seigneur momie|15|17|97
Serpent constricteur|1/4|12|13
Serpent constricteur géant|2|12|60
Serpent venimeux|1/8|13|2|TP bête|9 m, nage 9 m|2,16,11,1,10,3||Morsure~+5~1 perforants~CON DD 10 : 2d4 poison, moitié si réussi
Serpent venimeux géant|1/4|14|11
Serpent volant|1/8|14|5
Singe géant|7|12|157
Solar|21|21|243
Spectre|1|12|22|M mort-vivant|vol 15 m|1,14,11,10,10,11|Traverse les murs. Résistances multiples. Désavantage au soleil.|Absorption de vie~+4~3d6 nécrotiques~CON DD 10 ou maximum de PV réduit
Squelette|1/4|13|13|M mort-vivant|9 m|10,14,15,6,8,5|Vulnérable au contondant. Immunisé au poison.|Épée courte~+4~1d6+2 perforants;Arc court~+4~1d6+2 perforants~24/96 m
Squelette de cheval de guerre|1/2|13|22
Squelette de minotaure|2|12|67
Strige|1/8|14|2|TP bête|3 m, vol 12 m|4,16,11,2,8,6||Drain de sang~+5~1d4+3 perforants~s'accroche et draine 1d4+3 par tour
Succube|4|15|66|M fiélon|9 m, vol 18 m|8,17,13,15,12,20|Charme : SAG DD 15. Change de forme. Passe sur le plan éthéré.|Griffes~+5~1d6+3 tranchants;Baiser~DD 15 CON~5d10+5 psychiques~cible charmée
Sylvanien|9|16|138
Tapis étouffant|2|12|33
Tarasque|30|25|676|Gig monstruosité|12 m|30,11,30,3,11,11|Avantage contre la magie. Renvoie rayons et projectiles magiques. Trois résistances et trois actions légendaires. Cinq attaques.|Morsure~+19~4d12+10 perforants~agrippé DD 20, peut avaler;Griffe~+19~4d8+10 tranchants;Cornes~+19~4d10+10 perforants;Queue~+19~4d6+10 contondants~FOR DD 20 ou à terre
Tertre errant|5|15|136
Tigre|1|12|37|G bête|12 m|17,15,14,3,12,8|Bond : FOR DD 13 ou à terre, puis morsure en action bonus.|Morsure~+5~1d10+3 perforants;Griffe~+5~1d8+3 tranchants
Tigre à dents de sabre|2|12|52
Tigre-garou|4|12|120
Torve|1/4|11|11
Traqueur invisible|6|14|104
Tricératops|5|13|95
Troll|5|15|84|G géant|9 m|18,13,20,7,9,7|Régénère 10 PV par tour, sauf après feu ou acide. Trois attaques : morsure et deux griffes.|Morsure~+7~1d6+4 perforants;Griffes~+7~2d6+4 tranchants
Tyrannosaure|8|13|136
Vampire|13|16|144|M mort-vivant|9 m|18,18,18,17,15,18|Régénère 20 PV. Charme : SAG DD 17. Escalade, brume, chauve-souris. Trois résistances et trois actions légendaires. Craint soleil, eau courante, pieu.|Coup~+9~1d8+4 contondants~ou agrippé DD 18;Morsure~+9~1d6+4 perforants~+3d6 nécrotiques, maximum de PV réduit
Vampirien|5|15|82|M mort-vivant|9 m|16,16,16,11,10,12|Régénère 10 PV. Escalade. Craint soleil et eau courante. Deux attaques.|Griffes~+6~2d4+3 tranchants~ou agrippé DD 13;Morsure~+6~1d6+3 perforants~+2d6 nécrotiques
Vase grise|1/2|8|22
Vautour|0|10|5
Vautour géant|1|10|22
Ver pourpre|15|18|247
Vétéran|3|17|58|M humanoïde|9 m|16,13,14,10,11,10|Deux attaques, plus une à l'épée courte.|Épée longue~+5~1d8+3 tranchants;Épée courte~+5~1d6+3 perforants;Arbalète lourde~+3~1d10+1 perforants~30/120 m
Vrock|6|15|104|G démon|12 m, vol 18 m|17,15,18,8,13,8|Spores : CON DD 14. Cri étourdissant : CON DD 14, 1/jour. Deux attaques.|Bec~+6~2d6+3 perforants;Serres~+6~2d10+3 tranchants
Wiverne|6|13|110|G dragon|6 m, vol 24 m|19,10,16,5,12,6|Deux attaques.|Morsure~+7~2d6+4 perforants;Griffes~+7~2d8+4 tranchants;Dard~+7~2d6+4 perforants~CON DD 15 : 7d6 poison, moitié si réussi
Worg|1/2|13|26|G monstruosité|15 m|16,13,13,7,11,8|Avantage en Perception.|Morsure~+5~2d6+3 perforants~FOR DD 13 ou à terre
Xorn|5|19|73
Zombi|1/4|8|22|M mort-vivant|6 m|13,6,16,3,6,5|Ténacité : à 0 PV, CON DD 5 + dégâts pour rester à 1 PV, sauf radiant ou critique.|Coup~+3~1d6+1 contondants
Zombi ogre|2|8|85|G mort-vivant|9 m|19,6,18,3,6,5|Ténacité, comme le zombi.|Morgenstern~+6~2d8+4 contondants`;

const GEN = {
 tav1:["Le Cerf","La Chope","Le Dragon","La Sirène","Le Bouc","L'Ancre","Le Chaudron","La Licorne","Le Corbeau","L'Ogre"],
 tav2:["borgne","aux mille feux","qui ronfle","du vieux pont","aux trois cloches","en colère","de minuit","sans tête","du bout du monde","de la dernière chance"],
 metiers:["forgeron","herboriste","contrebandier","aubergiste","garde fatigué","scribe","chasseuse de primes","ancien soldat","marchande d'épices","fossoyeur","batelier","apprentie mage","prêtre défroqué","voleuse repentie","éleveur de chèvres","cartographe"],
 traits:["parle trop vite","ne regarde jamais dans les yeux","rit au mauvais moment","collectionne les boutons","sent la fumée","répète les fins de phrase","boite légèrement","porte un seul gant","chuchote toujours","mange en parlant","cite des proverbes faux","a peur des chats"],
 secrets:["doit de l'argent à la guilde des voleurs","a vu le crime et se tait","cherche son frère disparu","travaille pour l'ennemi","possède une clé dont il ignore l'usage","est recherché dans la ville voisine","entend une voix la nuit","connaît un passage sous la ville","n'est pas humain","a volé une relique"],
 lieux:["L'auberge du Cerf borgne","Le moulin abandonné","La crypte des Trois Soeurs","Le pont des Pendus","La tour de l'astronome","Le marché couvert","La mine aux échos","Le sanctuaire noyé","Le relais du Col gris","La bibliothèque brûlée"],
 complic:["Un incendie se déclare","Le sol cède","Une patrouille arrive","Un allié est reconnu","Le temps tourne à l'orage","Un objet important a disparu","Un innocent est pris au milieu","L'ennemi propose un marché","Un cor sonne au loin","La lumière s'éteint"],
 meteo:["Ciel clair","Brume épaisse","Pluie fine et froide","Vent violent","Orage","Neige","Chaleur lourde","Ciel gris et calme"],
 butin:["3d6 po","2d6 pa et une bague en cuivre","Une potion de guérison","Une dague gravée, 25 po","Une carte incomplète","Une gemme à 50 po","Un parchemin de niveau 1","Des lettres compromettantes","Un trousseau de clés","Une statuette en jade, 100 po"]
};

/* Noms par peuple : début, fin, et parfois un nom de famille */
const NOMS_R = {
 "Humain":[["Al","Ber","Cor","Ed","Gar","Hes","Jor","Mar","Os","Ro","Si","Tho","Wil","Ys"],["win","ane","rick","a","ella","bert","olde","and","ine","mar"],["Marchepluie","Dubois","Corbeau","Fort-Gué","Lenoir","Tisserand","Valclair","Brisefer"]],
 "Elfe":[["Ae","Cal","Ely","Fae","Ili","Lae","Myr","Nae","Ova","Syl","Vae"],["lis","vane","rion","toris","nelle","lian","nor","ris","viel","tiel"]],
 "Nain":[["Bor","Dur","Gro","Hel","Mag","Nor","Osk","Ruk","Stu","Vol"],["din","grim","mar","da","kur","nar","mund","vek"],["Barbefer","Poing-de-Roche","Marteclair","Tranchepierre","Forge-Noire","Boit-Sans-Soif"]],
 "Halfelin":[["Bo","Dod","Fa","Gus","Lou","Pim","Ros","Tib","Vic"],["by","line","dal","ette","po","wise","la","bin"],["Bonpain","Vertpré","Courtevoie","Grospot","Tonnelet"]],
 "Gnome":[["Bim","Dab","Fizz","Nyx","Orl","Plo","Quil","Tink","Wob","Zan"],["bert","wick","na","li","zle","bo","tou"],["Cogneboulon","Sifflevapeur","Doublefond","Petitgond"]],
 "Demi-orque":[["Bra","Dro","Gha","Gru","Kra","Mog","Rok","Shu","Tha"],["kka","gash","mok","ruk","sha","zug","dur","ga"]],
 "Drakéide":[["Aze","Bru","Cor","Dze","Fyr","Ix","Othra","Skar","Vez","Zhu"],["rax","thul","vash","mir","zan","kesh","dor","yx"]],
 "Tieffelin":[["Bri","Cin","Dra","Esh","Fer","Isk","Lu","Nox","Sab","Vex"],["aro","ette","ial","mora","nis","rath","ume","yra"]]
};

/* Objets magiques du SRD 5.1, résumés : nom|catégorie|rareté|harmonisation|effet|soin */
const RARETES = ["Commun","Peu commun","Rare","Très rare","Légendaire"];
const OMAG_TXT = `Potion de guérison|Potion|Commun||Rend 2d4+2 PV.|2d4+2
Potion d'escalade|Potion|Commun||1 h : vitesse d'escalade égale à ta vitesse, avantage pour grimper.
Parchemin de sort, niveau 1|Parchemin|Commun||Lance un sort de niveau 1 de ta liste, sans emplacement. DD 13, attaque +5.
Arme +1|Arme|Peu commun||+1 au toucher et aux dégâts, arme magique.
Bouclier +1|Armure|Peu commun||+1 à la CA en plus du bouclier.
Munition +1|Arme|Peu commun||+1 au toucher et aux dégâts, une seule fois par projectile.
Amulette d'antidétection|Objet merveilleux|Peu commun|H|La divination ne peut ni te trouver ni te viser.
Anneau de marche sur l'eau|Anneau|Peu commun||Marche sur tout liquide.
Anneau de nage|Anneau|Peu commun||Vitesse de nage de 12 m.
Anneau de saut|Anneau|Peu commun|H|Saut sur toi, à volonté, en action bonus.
Baguette de détection de la magie|Baguette|Peu commun||3 charges par jour : Détection de la magie.
Baguette de projectiles magiques|Baguette|Peu commun||7 charges : Projectile magique, un niveau de plus par charge ajoutée.
Baguette de toile d'araignée|Baguette|Peu commun|H|7 charges : Toile d'araignée, DD 15.
Balai volant|Objet merveilleux|Peu commun||Vole à 15 m, porte 200 kg.
Bandeau d'intelligence|Objet merveilleux|Peu commun|H|Ton Intelligence passe à 19.
Bottes elfiques|Objet merveilleux|Peu commun||Pas silencieux, avantage en Discrétion pour te déplacer.
Bottes de sept lieues|Objet merveilleux|Peu commun|H|Vitesse de 9 m au moins, sauts triplés.
Broche de défense|Objet merveilleux|Peu commun|H|Résistance à la force, immunité à Projectile magique.
Cape elfique|Objet merveilleux|Peu commun|H|Capuche mise : avantage en Discrétion, désavantage pour te voir.
Cape de protection|Objet merveilleux|Peu commun|H|+1 à la CA et aux sauvegardes.
Chapeau de déguisement|Objet merveilleux|Peu commun|H|Déguisement à volonté.
Gantelets de puissance d'ogre|Objet merveilleux|Peu commun|H|Ta Force passe à 19.
Gants de nage et d'escalade|Objet merveilleux|Peu commun|H|Grimper et nager sans ralentir, +5 aux tests d'Athlétisme pour le faire.
Lunettes de nuit|Objet merveilleux|Peu commun||Vision dans le noir à 18 m.
Lanterne de révélation|Objet merveilleux|Peu commun||Sa lumière révèle l'invisible à 9 m.
Perle de pouvoir|Objet merveilleux|Peu commun|H|Une fois par jour : récupère un emplacement de niveau 3 maximum.
Pierre porte-bonheur|Objet merveilleux|Peu commun|H|+1 aux tests et aux sauvegardes.
Potion de force de géant des collines|Potion|Peu commun||Force de 21 pendant 1 h.
Potion de guérison supérieure|Potion|Peu commun||Rend 4d4+4 PV.|4d4+4
Potion de respiration aquatique|Potion|Peu commun||Respire sous l'eau pendant 1 h.
Potion de résistance|Potion|Peu commun||Résistance à un type de dégâts pendant 1 h.
Sac sans fond|Objet merveilleux|Peu commun||Contient 250 kg pour un poids constant de 7,5 kg.
Amulette de bonne santé|Objet merveilleux|Rare|H|Ta Constitution passe à 19.
Anneau d'esquive totale|Anneau|Rare|H|3 charges : réussis une sauvegarde de DEX ratée.
Anneau de protection|Anneau|Rare|H|+1 à la CA et aux sauvegardes.
Anneau de résistance|Anneau|Rare|H|Résistance à un type de dégâts selon la gemme.
Arme +2|Arme|Rare||+2 au toucher et aux dégâts.
Armure +1|Armure|Rare||+1 à la CA de l'armure.
Armure de résistance|Armure|Rare|H|Résistance à un type de dégâts.
Baguette de boules de feu|Baguette|Rare|H|7 charges : Boule de feu, DD 15, un niveau de plus par charge ajoutée.
Baguette d'éclairs|Baguette|Rare|H|7 charges : Éclair, DD 15.
Baguette de paralysie|Baguette|Rare|H|7 charges : rayon paralysant 1 min, CON DD 15.
Bâton de guérison|Bâton|Rare|H|10 charges : Soins, Restauration partielle, Soins de groupe.
Bottes de rapidité|Objet merveilleux|Rare|H|Vitesse doublée 10 min par jour, désavantage aux attaques d'opportunité contre toi.
Bouclier +2|Armure|Rare||+2 à la CA en plus du bouclier.
Cape de déplacement|Objet merveilleux|Rare|H|Désavantage aux attaques contre toi, jusqu'à ce que tu sois blessé.
Ceinturon de force de géant des collines|Objet merveilleux|Rare|H|Ta Force passe à 21.
Collier de boules de feu|Objet merveilleux|Rare||Perles explosives : Boule de feu, DD 15.
Corde d'enchevêtrement|Objet merveilleux|Rare||Entrave une créature à 6 m, DEX DD 15.
Épée ardente|Arme|Rare|H|Enflammée : +2d6 dégâts de feu et lumière à 12 m.
Épée radieuse|Arme|Rare|H|Lame de lumière : +2, dégâts radiants, +1d8 contre les morts-vivants.
Gemme de vision|Objet merveilleux|Rare|H|3 charges : vision véritable à 36 m pendant 10 min.
Hache du berserker|Arme|Rare|H|+1 et 1 PV de plus par niveau, mais maudite : rage incontrôlée.
Potion de guérison majeure|Potion|Rare||Rend 8d4+8 PV.|8d4+8
Potion d'héroïsme|Potion|Rare||10 PV temporaires et Bénédiction pendant 1 h.
Tueuse de dragons|Arme|Rare||+1, et +3d6 contre les dragons.
Tapis volant|Objet merveilleux|Très rare||Vole jusqu'à 24 m, porte plusieurs personnes.
Anneau de télékinésie|Anneau|Très rare|H|Télékinésie à volonté.
Arme +3|Arme|Très rare||+3 au toucher et aux dégâts.
Épée dansante|Arme|Très rare|H|En action bonus, l'épée vole et attaque seule pendant quatre tours.
Armure +2|Armure|Très rare||+2 à la CA de l'armure.
Bâton de feu|Bâton|Très rare|H|10 charges : Mains brûlantes, Boule de feu, Mur de feu. Résistance au feu.
Bâton de givre|Bâton|Très rare|H|10 charges : Cône de froid, Nappe de brouillard, Tempête de grêle, Mur de glace.
Bouclier +3|Armure|Très rare||+3 à la CA en plus du bouclier.
Miroir d'emprisonnement|Objet merveilleux|Très rare||Capture qui voit son reflet, CHA DD 15.
Potion d'invisibilité|Potion|Très rare||Invisible 1 h, jusqu'à attaquer ou lancer un sort.
Potion de guérison suprême|Potion|Très rare||Rend 10d4+20 PV.|10d4+20
Potion de vitesse|Potion|Très rare||Hâte pendant 1 min, sans concentration.
Robe d'étoiles|Objet merveilleux|Très rare|H|+1 aux sauvegardes, Projectile magique de niveau 5, passage sur le plan astral.
Anneau d'invisibilité|Anneau|Légendaire|H|Invisible à volonté, jusqu'à attaquer ou lancer un sort.
Anneau de triple souhait|Anneau|Légendaire||3 charges de Souhait, puis il perd sa magie.
Armure +3|Armure|Légendaire||+3 à la CA de l'armure.
Bâton du thaumaturge|Bâton|Légendaire|H|50 charges, absorbe la magie, avantage aux sauvegardes contre les sorts.
Manteau passe-inaperçu|Objet merveilleux|Légendaire|H|Trois fois par jour, invisible 10 min, jusqu'à attaquer ou lancer un sort.
Épée vorpale|Arme|Légendaire|H|+3, ignore les résistances. Sur un 20, tranche la tête.
Sainte vengeresse|Arme|Légendaire|H|Paladin : +3, +2d10 radiants contre fiélons et morts-vivants, aura contre la magie.
Lame porte-bonheur|Arme|Légendaire|H|+1 aux sauvegardes, relance un jet par jour, 1d4-1 Souhaits.`;
const OMAG = {}, OMAG_L = OMAG_TXT.split("\n").map(l => { const [n, c, r, h, tx, dg] = l.split("|"); return OMAG[n] = { n, c, r, l: !!h, tx, dg }; });
