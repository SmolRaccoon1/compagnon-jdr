/* Sorts du SRD 5.1 (règles 2014), résumés. CC-BY-4.0, voir Mentions dans l'appli.
   nom|niveau|école|classes|temps|portée|composantes|durée|marques|usage|jet|dés|par niveau sup.|résumé
   classes : B barde, C clerc, D druide, P paladin, R rôdeur, E ensorceleur, O occultiste, M magicien
   temps : A action, B action bonus, R réaction. marques : c concentration, r rituel, m composante coûteuse
   usage : d dégâts, s soin, c contrôle, p protection, m déplacement, i invocation, u utilitaire
   jet : att = jet d'attaque de sort, sinon sauvegarde (½ = moitié si réussie). M dans les dés = modificateur d'incantation */
const SORTS_TXT = `
Aspersion d'acide|0|inv|EM|A|18 m|VS|instantanée||d|DEX|1d6 acide||Une créature, ou deux côte à côte. Rien si la sauvegarde réussit.
Assistance|0|div|CD|A|contact|VS|1 min|c|u||||La cible ajoute 1d4 à un test de caractéristique de son choix, avant ou après le jet.
Bouffée de poison|0|inv|DEOM|A|3 m|VS|instantanée||d|CON|1d12 poison||Gros dégâts à très courte portée.
Contact glacial|0|néc|EOM|A|36 m|VS|1 tour||d|att|1d8 nécrotiques||La cible ne peut pas récupérer de PV jusqu'à ton prochain tour. Un mort-vivant a aussi un désavantage pour t'attaquer.
Coup au but|0|div|BEOM|A|9 m|S|1 tour|c|u||||Avantage sur ta première attaque contre la cible à ton prochain tour. Coûte ton action : rarement rentable.
Décharge occulte|0|évo|O|A|36 m|VS|instantanée||d|att|1d10 force||Un rayon, puis 2 au niveau 5, 3 au niveau 11, 4 au niveau 17. Un jet d'attaque par rayon.
Druidisme|0|tra|D|A|9 m|VS|instantanée||u||||Petit effet naturel : prédire le temps, faire éclore une fleur, allumer une bougie.
Flamme sacrée|0|évo|C|A|18 m|VS|instantanée||d|DEX|1d8 radiants||L'abri ne donne aucun bonus à la sauvegarde de la cible.
Flammes|0|inv|D|A|personnelle|VS|10 min||d|att|1d8 feu||Une flamme dans la main éclaire à 3 m. Tu peux la lancer à 9 m, tout de suite ou plus tard.
Gourdin magique|0|tra|D|B|contact|VSM|1 min||d||||Ton gourdin ou bâton frappe avec ta Sagesse et fait 1d8 de dégâts magiques.
Illusion mineure|0|ill|BEOM|A|9 m|SM|1 min||u||||Un son ou l'image fixe d'un objet dans un cube de 1,50 m. Pratique pour se cacher derrière.
Lumière|0|évo|BCEM|A|contact|VM|1 h||u||||Un objet éclaire vivement à 6 m, faiblement 6 m de plus.
Lumières dansantes|0|évo|BEM|A|36 m|VSM|1 min|c|u||||Quatre lueurs mobiles, déplaçables de 18 m par action bonus.
Main de mage|0|inv|BEOM|A|9 m|VS|1 min||u||||Main spectrale qui manipule, ouvre ou porte jusqu'à 5 kg. Elle ne peut pas attaquer.
Message|0|tra|BEM|A|36 m|VSM|1 tour||u||||Chuchote à une créature, qui seule entend et peut répondre.
Moquerie cruelle|0|enc|B|A|18 m|V|instantanée||c|SAG|1d4 psychiques||En cas d'échec, désavantage sur la prochaine attaque de la cible avant la fin de son tour.
Poigne électrique|0|évo|EM|A|contact|VS|instantanée||d|att|1d8 foudre||Avantage si la cible porte du métal. Touchée, elle perd sa réaction : idéal pour s'éloigner.
Prestidigitation|0|tra|BEOM|A|3 m|VS|1 h||u||||Tour mineur : nettoyer, réchauffer, parfumer, allumer, colorer.
Rayon de givre|0|évo|EM|A|18 m|VS|instantanée||d|att|1d8 froid||La vitesse de la cible baisse de 3 m jusqu'à ton prochain tour.
Réparation|0|tra|BCDEM|1 min|contact|VSM|instantanée||u||||Répare une cassure ou une déchirure de 30 cm maximum.
Résistance|0|abj|CD|A|contact|VSM|1 min|c|p||||La cible ajoute 1d4 à une sauvegarde de son choix.
Stabilisation|0|néc|C|A|contact|VS|instantanée||s||||Une créature à 0 PV devient stable : plus de jets contre la mort.
Thaumaturgie|0|tra|C|A|9 m|V|1 min||u||||Signe divin : voix amplifiée, tremblement, porte qui claque, flammes qui vacillent.
Trait de feu|0|évo|EM|A|36 m|VS|instantanée||d|att|1d10 feu||L'attaque à distance de base du mage. Enflamme les objets non portés.
Alarme|1|abj|RM|1 min|9 m|VSM|8 h|r|u||||Te prévient, en silence ou par une cloche, si quelqu'un entre dans un cube de 6 m.
Amitié avec les animaux|1|enc|BDR|A|9 m|VSM|24 h||c|SAG|||Une bête d'Intelligence 3 ou moins est charmée. +1 bête par niveau supérieur.
Appel de familier|1|inv|M|1 h|3 m|VSM|instantanée|rm|i||||Un esprit animal te sert d'éclaireur, partage ses sens et peut faire l'action Aider. Coût : 10 po.
Armure de mage|1|abj|EM|A|contact|VSM|8 h||p||||CA de 13 + DEX pour une créature sans armure.
Baies nourricières|1|tra|DR|A|contact|VSM|instantanée||s||||Dix baies. Chacune rend 1 PV et nourrit pour la journée. Se perdent après 24 h.
Bénédiction|1|enc|CP|A|9 m|VSM|1 min|c|p||||Trois créatures ajoutent 1d4 à leurs attaques et sauvegardes. +1 cible par niveau supérieur.
Blessure|1|néc|C|A|contact|VS|instantanée||d|att|3d10 nécrotiques|1d10|Énormes dégâts au contact.
Bouclier|1|abj|EM|R|personnelle|VS|1 tour||p||||Quand tu es touché : +5 à la CA, y compris contre cette attaque, jusqu'à ton prochain tour. Annule Projectile magique.
Bouclier de la foi|1|abj|CP|B|18 m|VSM|10 min|c|p||||+2 à la CA d'une créature.
Charme-personne|1|enc|BDEOM|A|9 m|VS|1 h||c|SAG|||Un humanoïde te voit comme un ami. Avantage à sa sauvegarde s'il te combat. Il le saura à la fin.
Communication avec les animaux|1|div|BDR|A|personnelle|VS|10 min|r|u||||Tu comprends les bêtes et leur parles.
Compréhension des langues|1|div|BEOM|A|personnelle|VSM|1 h|r|u||||Tu comprends toute langue parlée, et écrite si tu touches le texte.
Couleurs dansantes|1|ill|EM|A|cône 4,50 m|VSM|1 tour||c||6d10 PV affectés|2d10|Aveugle les créatures en commençant par celles qui ont le moins de PV, sans sauvegarde.
Création ou destruction d'eau|1|tra|CD|A|9 m|VSM|instantanée||u||||Crée ou détruit 40 litres d'eau, ou dissipe du brouillard.
Déguisement|1|ill|BEM|A|personnelle|VS|1 h||u||||Change ton apparence visuelle. Ne résiste pas au toucher.
Détection de la magie|1|div|BCDPREM|A|personnelle|VS|10 min|cr|u||||Tu perçois la magie à 9 m et peux en voir l'aura et l'école.
Détection du mal et du bien|1|div|CP|A|personnelle|VS|10 min|c|u||||Repère à 9 m les aberrations, célestes, élémentaires, fées, fiélons et morts-vivants.
Détection du poison et des maladies|1|div|CDPR|A|personnelle|VSM|10 min|cr|u||||Repère à 9 m les poisons, créatures venimeuses et maladies.
Disque flottant|1|inv|M|A|9 m|VSM|1 h|r|u||||Un disque de force te suit et porte 250 kg.
Éclair traçant|1|évo|C|A|36 m|VS|1 tour||d|att|4d6 radiants|1d6|La prochaine attaque contre la cible a l'avantage.
Enchevêtrement|1|inv|D|A|27 m|VS|1 min|c|c|FOR|||Carré de 6 m : terrain difficile, et entravé si la sauvegarde échoue. S'en libérer coûte une action (Force).
Faveur divine|1|évo|P|B|personnelle|VS|1 min|c|d||1d4 radiants||Tes attaques d'arme font 1d4 radiants en plus.
Feuille morte|1|tra|BEM|R|18 m|VM|1 min||m||||Jusqu'à 5 créatures qui tombent descendent doucement, sans dégâts.
Fléau|1|enc|BC|A|9 m|VSM|1 min|c|c|CHA|||Trois créatures retirent 1d4 à leurs attaques et sauvegardes. +1 cible par niveau supérieur.
Fou rire|1|enc|BM|A|9 m|VSM|1 min|c|c|SAG|||La cible tombe à terre, incapable d'agir. Nouvelle sauvegarde à chaque tour et à chaque blessure.
Graisse|1|inv|M|A|18 m|VSM|1 min||c|DEX|||Carré de 3 m glissant : terrain difficile, et à terre en cas d'échec.
Grande foulée|1|tra|BDRM|A|contact|VSM|1 h||m||||+3 m de vitesse. +1 cible par niveau supérieur.
Héroïsme|1|enc|BP|A|contact|VS|1 min|c|p||||Immunité à la peur, et PV temporaires égaux à ton modificateur d'incantation à chaque tour.
Identification|1|div|BM|1 min|contact|VSM|instantanée|rm|u||||Révèle les propriétés d'un objet magique et comment s'en servir. Perle à 100 po, non consommée.
Image silencieuse|1|ill|BEM|A|18 m|VSM|10 min|c|u||||Image visuelle de 4,50 m, que tu animes avec ton action.
Injonction|1|enc|CP|A|18 m|V|1 tour||c|SAG|||Un ordre d'un mot : approche, fuis, lâche, à terre, halte. +1 cible par niveau supérieur.
Lueurs féeriques|1|évo|BD|A|18 m|V|1 min|c|c|DEX|||Cube de 6 m : avantage à toutes les attaques contre les créatures illuminées, qui ne peuvent plus être invisibles.
Mains brûlantes|1|évo|EM|A|cône 4,50 m|VS|instantanée||d|DEX½|3d6 feu|1d6|Zone en cône devant toi. Attention aux alliés.
Marque du chasseur|1|div|R|B|27 m|V|1 h|c|d||1d6 arme||Tes attaques d'arme font +1d6 sur la cible. À sa mort, change de cible par action bonus.
Mot de guérison|1|évo|BCD|B|18 m|V|instantanée||s||1d4+M soins|1d4|Relève un allié à 0 PV à distance, en action bonus.
Nappe de brouillard|1|inv|DREM|A|36 m|VS|1 h|c|c||||Sphère de 6 m où l'on ne voit rien. +6 m de rayon par niveau supérieur.
Projectile magique|1|évo|EM|A|36 m|VS|instantanée||d||3d4+3 force|1d4+1|Trois traits qui touchent toujours, à répartir comme tu veux. +1 trait par niveau supérieur.
Protection contre le mal et le bien|1|abj|CPOM|A|contact|VSM|10 min|c|p||||Aberrations, célestes, élémentaires, fées, fiélons et morts-vivants ont un désavantage contre la cible, et ne peuvent la charmer, l'effrayer ou la posséder.
Purification de nourriture et d'eau|1|tra|CDP|A|3 m|VS|instantanée|r|u||||Nourriture et boissons deviennent saines dans une sphère de 1,50 m.
Repli expéditif|1|tra|EOM|B|personnelle|VS|10 min|c|m||||Tu peux Foncer en action bonus à chaque tour.
Représailles infernales|1|évo|O|R|18 m|VS|instantanée||d|DEX½|2d10 feu|1d10|En réaction, quand une créature te blesse.
Sanctuaire|1|abj|C|B|9 m|VSM|1 min||p|SAG|||Pour attaquer la cible, il faut réussir une sauvegarde. Prend fin si la cible attaque ou lance un sort offensif.
Saut|1|tra|DREM|A|contact|VSM|1 min||m||||La distance de saut est triplée.
Serviteur invisible|1|inv|BOM|A|18 m|VSM|1 h|r|u||||Une force invisible fait de petites tâches. Elle n'attaque pas.
Simulacre de vie|1|néc|EM|A|personnelle|VSM|1 h||p||1d4+4 PV temporaires|5|PV temporaires. +5 par niveau supérieur.
Soins|1|évo|BCDPR|A|contact|VS|instantanée||s||1d8+M soins|1d8|Soin de base. Sans effet sur les morts-vivants et créatures artificielles.
Sommeil|1|enc|BEM|A|27 m|VSM|1 min||c||5d8 PV affectés|2d8|Endort sans sauvegarde, en commençant par les créatures qui ont le moins de PV. Excellent à bas niveau.
Texte illusoire|1|ill|BOM|1 min|contact|SM|10 jours|rm|u||||Un écrit que seules les personnes désignées peuvent lire.
Vague tonnante|1|évo|BDEM|A|cube 4,50 m|VS|instantanée||d|CON½|2d8 tonnerre|1d8|Repousse de 3 m en cas d'échec. S'entend à 90 m.
Agrandissement/Rapetissement|2|tra|EM|A|9 m|VSM|1 min|c|u|CON|||Agrandi : avantage en Force, +1d4 aux dégâts d'arme. Rapetissé : l'inverse. Un allié n'a pas à sauvegarder.
Aide|2|abj|CP|A|9 m|VSM|8 h||p||||Trois créatures gagnent 5 PV actuels et maximum. +5 par niveau supérieur. Relève un allié à 0 PV.
Amélioration de caractéristique|2|tra|BCDE|A|contact|VSM|1 h|c|u||||Avantage aux tests d'une caractéristique au choix, plus un petit bonus (par exemple 2d6 PV temporaires avec Constitution).
Apaisement des émotions|2|enc|BC|A|18 m|VS|1 min|c|c|CHA|||Supprime charme ou peur, ou rend des créatures indifférentes, dans une sphère de 6 m.
Appel de destrier|2|inv|P|10 min|9 m|VS|instantanée||i||||Une monture fidèle et intelligente. Tes sorts personnels l'affectent aussi.
Arme magique|2|tra|PM|B|contact|VS|1 h|c|d||||Une arme devient magique : +1 au toucher et aux dégâts (+2 au niveau 4, +3 au niveau 6).
Arme spirituelle|2|évo|C|B|18 m|VS|1 min||d|att|1d8+M force|1d8/2|Une arme flottante attaque en action bonus à chaque tour. Sans concentration.
Augure|2|div|C|1 min|personnelle|VSM|instantanée|rm|u||||Présage sur une action des 30 prochaines minutes : bon, mauvais, les deux ou rien.
Aura magique de l'arcaniste|2|ill|M|A|contact|VSM|24 h||u||||Fausse ce que les divinations révèlent d'un objet ou d'une créature.
Bouche magique|2|ill|BM|1 min|9 m|VSM|permanente|rm|u||||Un objet délivre un message quand ta condition se réalise.
Bourrasque|2|évo|DEM|A|ligne 18 m|VSM|1 min|c|c|FOR|||Vent en ligne : repousse de 4,50 m et ralentit l'approche.
Cécité/Surdité|2|néc|BCEM|A|9 m|V|1 min||c|CON|||Aveuglé ou assourdi, nouvelle sauvegarde à chaque fin de tour. Sans concentration. +1 cible par niveau.
Châtiment révélateur|2|évo|P|B|personnelle|V|1 min|c|d||2d6 radiants|1d6|Ta prochaine attaque d'arme fait +2d6, et la cible brille et ne peut être invisible.
Corde enchantée|2|tra|M|A|contact|VSM|1 h||u||||La corde mène à un espace caché pour 8 créatures : parfait pour un repos court.
Croissance d'épines|2|tra|DR|A|45 m|VSM|10 min|c|c||2d4 perforants||Zone de 6 m de rayon : 2d4 dégâts tous les 1,50 m parcourus. Terrain difficile et camouflé.
Déblocage|2|tra|BEM|A|18 m|V|instantanée||u||||Ouvre serrure, verrou ou barre. Le bruit s'entend à 90 m.
Détection des pensées|2|div|BEM|A|personnelle|VSM|1 min|c|u|SAG|||Lis les pensées de surface à 9 m. Creuser demande une sauvegarde et se remarque.
Discours captivant|2|enc|BO|A|18 m|VS|1 min||c|SAG|||Désavantage aux tests de Perception des auditeurs pour repérer qui que ce soit d'autre que toi.
Flamme éternelle|2|évo|CM|A|contact|VSM|permanente|m|u||||Une flamme sans chaleur, comme une torche. Coût : 50 po.
Flèche acide|2|évo|M|A|27 m|VSM|instantanée||d|att|4d4 acide|1d4|Plus 2d4 à la fin du prochain tour de la cible. Moitié des dégâts immédiats si raté.
Flou|2|ill|EM|A|personnelle|V|1 min|c|p||||Désavantage à toutes les attaques contre toi, sauf vision aveugle ou véritable.
Foulée brumeuse|2|inv|EOM|B|personnelle|V|instantanée||m||||Téléportation de 9 m vers un endroit visible, en action bonus.
Fracassement|2|évo|BEOM|A|18 m|VSM|instantanée||d|CON½|3d8 tonnerre|1d8|Sphère de 3 m de rayon. Désavantage pour les créatures de pierre ou de métal.
Image miroir|2|ill|EOM|A|personnelle|VS|1 min||p||||Trois doubles détournent les attaques. Sans concentration.
Immobilisation de personne|2|enc|BCDEOM|A|18 m|VSM|1 min|c|c|SAG|||Un humanoïde est paralysé : les coups portés au contact sont critiques. Nouvelle sauvegarde chaque tour. +1 cible par niveau.
Invisibilité|2|ill|BEOM|A|contact|VSM|1 h|c|u||||Prend fin si la cible attaque ou lance un sort. +1 cible par niveau supérieur.
Lame de feu|2|évo|D|B|personnelle|VSM|10 min|c|d|att|3d6 feu|1d6/2|Une lame dans ta main : attaque de sort au contact avec ton action.
Lévitation|2|tra|EM|A|18 m|VSM|10 min|c|c|CON|||Une créature ou un objet de 250 kg maximum monte jusqu'à 6 m. Immobilise un ennemi au contact.
Lien de protection|2|abj|C|A|contact|VSM|1 h|m|p||||La cible a +1 à la CA et aux sauvegardes et résiste à tous les dégâts. Tu subis autant de dégâts qu'elle.
Localisation d'animaux ou de plantes|2|div|BDR|A|personnelle|VSM|instantanée|r|u||||Distance et direction de l'espèce nommée la plus proche, à 7,5 km.
Localisation d'objet|2|div|BCDPRM|A|personnelle|VSM|10 min|c|u||||Direction d'un objet connu, à 300 m. Bloqué par le plomb.
Messager animal|2|enc|BDR|A|9 m|VSM|24 h|r|u||||Un petit animal porte un message de 25 mots à un lieu que tu connais.
Métal brûlant|2|tra|BD|A|18 m|VSM|1 min|c|d|CON|2d8 feu|1d8|Chauffe un objet en métal. Dégâts sans sauvegarde, à répéter en action bonus. Terrible contre une armure lourde.
Modification d'apparence|2|tra|EM|A|personnelle|VS|1 h|c|u||||Branchies, griffes (1d6, +1) ou autre apparence.
Passage sans trace|2|abj|DR|A|personnelle|VSM|1 h|c|u||||+10 en Discrétion pour ton groupe à 9 m, et aucune trace.
Pattes d'araignée|2|tra|EOM|A|contact|VSM|1 h|c|m||||Marche aux murs et plafonds, mains libres.
Peau d'écorce|2|tra|DR|A|contact|VSM|1 h|c|p||||La CA de la cible ne peut pas être inférieure à 16.
Préservation des morts|2|néc|CM|A|contact|VSM|10 jours|r|u||||Empêche un corps de pourrir ou de se relever, et prolonge le délai de résurrection.
Prière de guérison|2|évo|C|10 min|9 m|V|instantanée||s||2d8+M soins|1d8|Jusqu'à six créatures. Hors combat uniquement.
Protection contre le poison|2|abj|CDPR|A|contact|VS|1 h||p||||Neutralise un poison, puis avantage aux sauvegardes et résistance au poison.
Rayon affaiblissant|2|néc|OM|A|18 m|VS|1 min|c|c|att|||Les attaques en Force de la cible font moitié moins de dégâts. Sauvegarde de CON à chaque fin de tour.
Rayon ardent|2|évo|EM|A|36 m|VS|instantanée||d|att|2d6 feu||Trois rayons, un jet d'attaque chacun, 2d6 par rayon. +1 rayon par niveau supérieur.
Rayon de lune|2|évo|D|A|36 m|VSM|1 min|c|d|CON½|2d10 radiants|1d10|Colonne de 1,50 m de rayon. Déplace-la de 18 m avec ton action.
Restauration partielle|2|abj|BCDPR|A|contact|VS|instantanée||s||||Met fin à une maladie ou à : aveuglé, assourdi, paralysé, empoisonné.
Sens des pièges|2|div|CDR|A|36 m|VS|instantanée||u||||Indique s'il y a un piège en vue, mais pas où.
Silence|2|ill|BCR|A|36 m|VS|10 min|cr|c||||Sphère de 6 m sans aucun son : impossible d'y lancer un sort verbal.
Sphère de feu|2|inv|DM|A|18 m|VSM|1 min|c|d|DEX½|2d6 feu|1d6|Boule roulante, déplaçable de 9 m en action bonus pour percuter.
Suggestion|2|enc|BEOM|A|9 m|VM|8 h|c|c|SAG|||La cible suit une suggestion d'apparence raisonnable d'une ou deux phrases.
Ténèbres|2|évo|EOM|A|18 m|VM|10 min|c|c||||Sphère de 4,50 m d'obscurité magique, qui bloque la vision dans le noir.
Toile d'araignée|2|inv|EM|A|18 m|VSM|1 h|c|c|DEX|||Cube de 6 m collant : entravé en cas d'échec. Inflammable (2d4).
Verrou magique|2|abj|M|A|contact|VSM|permanente|m|u||||Verrouille une porte ou un coffre. +10 au DD pour forcer. Coût : 25 po.
Vision dans le noir|2|tra|DREM|A|contact|VSM|8 h||u||||Vision dans le noir à 18 m.
Voir l'invisible|2|div|BEM|A|personnelle|VSM|1 h||u||||Tu vois les créatures et objets invisibles, ainsi que le plan éthéré.
Zone de vérité|2|enc|BCP|A|18 m|VS|10 min||u|CHA|||Sphère de 4,50 m où l'on ne peut pas mentir sciemment si la sauvegarde échoue. Tu sais qui a échoué.
Animation des morts|3|néc|CM|1 min|3 m|VSM|instantanée||i||||Un squelette ou zombi à tes ordres pendant 24 h. +2 par niveau supérieur.
Antidétection|3|abj|BRM|A|contact|VSM|8 h|m|u||||La cible échappe aux divinations. Coût : 25 po.
Appel de la foudre|3|inv|D|A|36 m|VS|10 min|c|d|DEX½|3d10 foudre|1d10|Un éclair par action à chaque tour. +1d10 par temps d'orage, en plein air.
Cercle magique|3|abj|CPOM|1 min|3 m|VSM|1 h|m|p|CHA|||Cylindre de 3 m qui bloque un type de créature, ou l'enferme. Coût : 100 po.
Clairvoyance|3|div|BCEM|10 min|1,5 km|VSM|10 min|cm|u||||Un capteur invisible voit ou entend dans un lieu connu.
Clignotement|3|tra|EM|A|personnelle|VS|1 min||p||||Fin de tour, 11 ou plus au d20 : tu disparais jusqu'à ton prochain tour. Sans concentration.
Communication à distance|3|évo|BCM|A|illimitée|VSM|1 tour||u||||Message de 25 mots à une créature connue, qui peut répondre.
Communication avec les morts|3|néc|BC|A|3 m|VSM|10 min||u||||Un cadavre répond à cinq questions, avec ce qu'il savait de son vivant.
Communication avec les plantes|3|tra|BDR|A|personnelle|VS|10 min||u||||Les plantes à 9 m te renseignent et modifient le terrain.
Contresort|3|abj|EOM|R|18 m|S|instantanée||p||||Interrompt un sort de niveau 3 ou moins. Au-delà : test d'incantation contre DD 10 + niveau du sort.
Création de nourriture et d'eau|3|inv|CP|A|9 m|VS|instantanée||u||||De quoi nourrir 15 humanoïdes ou 5 montures pendant 24 h.
Croissance végétale|3|tra|BDR|A|45 m|VS|instantanée||c||||Végétation dense à 30 m : chaque mètre en coûte quatre. Ou bien enrichit les récoltes en 8 h.
Délivrance des malédictions|3|abj|CPOM|A|contact|VS|instantanée||s||||Met fin à toutes les malédictions sur la cible.
Dissipation de la magie|3|abj|BCDPEOM|A|36 m|VS|instantanée||u||||Met fin aux sorts de niveau 3 ou moins sur la cible. Au-delà : test contre DD 10 + niveau.
Don des langues|3|div|BCEOM|A|contact|VM|1 h||u||||La cible comprend toutes les langues parlées et est comprise de tous.
Éclair|3|évo|EM|A|ligne 30 m|VSM|instantanée||d|DEX½|8d6 foudre|1d6|Ligne de 30 m sur 1,50 m.
Esprits gardiens|3|inv|C|A|personnelle|VSM|10 min|c|d|SAG½|3d8 radiants|1d8|Rayon de 4,50 m autour de toi : ennemis ralentis de moitié et blessés en entrant ou en commençant leur tour.
Boule de feu|3|évo|EM|A|45 m|VSM|instantanée||d|DEX½|8d6 feu|1d6|Sphère de 6 m de rayon. Vérifie où sont tes alliés.
Forme gazeuse|3|tra|EOM|A|contact|VSM|1 h|c|m||||La cible devient un nuage qui vole à 3 m, résiste aux dégâts non magiques et passe par les fentes.
Fusion dans la pierre|3|tra|CD|A|contact|VS|8 h|r|p||||Tu te caches dans la pierre.
Glyphe de protection|3|abj|BCM|1 h|contact|VSM|permanente|m|u|DEX½|5d8 au choix|1d8|Un piège magique explosif, ou qui contient un sort. Coût : 200 po.
Hâte|3|tra|EM|A|9 m|VSM|1 min|c|p||||Vitesse doublée, +2 CA, avantage en DEX, une action de plus (une seule attaque). À la fin, la cible perd un tour.
Image majeure|3|ill|BEOM|A|36 m|VSM|10 min|c|u||||Illusion de 6 m avec son, odeur et température.
Invocation d'animaux|3|inv|DR|A|18 m|VS|1 h|c|i||||Des esprits-bêtes combattent pour toi : 1 de FP 2, 2 de FP 1, 4 de FP 1/2 ou 8 de FP 1/4.
Lenteur|3|tra|EM|A|36 m|VSM|1 min|c|c|SAG|||Six créatures : vitesse de moitié, -2 CA et DEX, pas de réaction, action ou action bonus mais pas les deux.
Lueur d'espoir|3|abj|C|A|9 m|VS|1 min|c|s||||Avantage aux sauvegardes de SAG et contre la mort, et les soins reçus sont au maximum.
Lumière du jour|3|évo|CDPRE|A|18 m|VS|1 h||u||||Lumière vive à 18 m. Dissipe les ténèbres magiques de niveau 3 ou moins.
Malédiction|3|néc|BCM|A|contact|VS|1 min|c|c|SAG|1d8 nécrotiques||Au choix : désavantage à une caractéristique, à t'attaquer, perte de son action, ou +1d8 à tes dégâts.
Marche sur l'eau|3|tra|CDRE|A|9 m|VSM|1 h|r|m||||Dix créatures marchent sur tout liquide.
Monture fantôme|3|ill|M|1 min|9 m|VS|1 h|r|m||||Un cheval d'ombre à 30 m de vitesse.
Mot de guérison de groupe|3|évo|C|B|18 m|V|instantanée||s||1d4+M soins|1d4|Six créatures, en action bonus.
Motif hypnotique|3|ill|BEOM|A|36 m|SM|1 min|c|c|SAG|||Cube de 9 m : charmés, incapables d'agir et immobiles. Les blesser ou les secouer les réveille.
Mur de vent|3|évo|DR|A|36 m|VSM|1 min|c|p|FOR½|3d8 contondants||Arrête flèches, gaz et petites créatures volantes.
Nuage nauséabond|3|inv|BEM|A|27 m|VSM|1 min|c|c|CON|||Sphère de 6 m : en cas d'échec, la créature perd son action.
Petite hutte|3|évo|BM|1 min|personnelle|VSM|8 h|r|p||||Dôme de 3 m pour 9 alliés, impénétrable aux créatures et sorts. Idéal pour un repos long.
Peur|3|ill|BEOM|A|cône 9 m|VSM|1 min|c|c|SAG|||Lâche ce qu'elle tient et fuit. Nouvelle sauvegarde seulement hors de ta vue.
Protection contre une énergie|3|abj|CDREM|A|contact|VS|1 h|c|p||||Résistance à l'acide, au feu, au froid, à la foudre ou au tonnerre.
Respiration aquatique|3|tra|DREM|A|9 m|VSM|24 h|r|m||||Dix créatures respirent sous l'eau.
Retour à la vie|3|néc|CP|A|contact|VSM|instantanée|m|s||||Ramène à 1 PV une créature morte depuis moins d'une minute. Diamants de 300 po, consommés.
Tempête de neige|3|inv|DEM|A|45 m|VSM|1 min|c|c|DEX|||Cylindre de 12 m : visibilité nulle, à terre en cas d'échec, concentration menacée.
Toucher du vampire|3|néc|OM|A|personnelle|VS|1 min|c|d|att|3d6 nécrotiques|1d6|Tu récupères la moitié des dégâts infligés. Répétable à chaque action.
Vol|3|tra|EOM|A|contact|VSM|10 min|c|m||||Vitesse de vol de 18 m. +1 cible par niveau supérieur. Chute si la concentration cesse.
Assassin imaginaire|4|ill|M|A|36 m|VS|1 min|c|d|SAG|4d10 psychiques|1d10|La cible est effrayée, puis souffre à chaque fin de tour tant qu'elle échoue.
Bannissement|4|abj|CPEOM|A|18 m|VSM|1 min|c|c|CHA|||Envoie la cible hors du plan. Définitif pour un extraplanaire après 1 min. +1 cible par niveau.
Bouclier de feu|4|évo|M|A|personnelle|VSM|10 min||p||2d8 feu ou froid||Résistance au froid ou au feu, et 2d8 à qui te touche au contact.
Chien de garde|4|inv|M|A|9 m|VSM|8 h||u||4d8 perforants||Un chien invisible aboie et mord les intrus.
Coffre secret|4|inv|M|A|contact|VSM|instantanée|m|u||||Cache un coffre sur le plan éthéré et le rappelle à volonté.
Compulsion|4|enc|B|A|9 m|VS|1 min|c|c|SAG|||Tu diriges les déplacements des créatures affectées.
Confusion|4|enc|BDEM|A|27 m|VSM|1 min|c|c|SAG|||Sphère de 3 m : comportement aléatoire (d10) à chaque tour.
Contrôle de l'eau|4|tra|CDM|A|90 m|VSM|10 min|c|u||||Inondation, partage des eaux, courant ou tourbillon dans un cube de 30 m.
Divination|4|div|C|A|personnelle|VSM|instantanée|rm|u||||Réponse vraie, brève ou énigmatique, sur un événement des 7 prochains jours. Coût : 25 po.
Domination de bête|4|enc|DE|A|18 m|VS|1 min|c|c|SAG|||Tu contrôles une bête par télépathie.
Fabrication|4|tra|M|10 min|36 m|VS|instantanée||u||||Transforme des matières premières en produit fini.
Façonnage de la pierre|4|tra|CDM|A|contact|VSM|instantanée||u||||Modèle un bloc de pierre de 1,50 m : arme, porte, passage.
Flétrissement|4|néc|DEOM|A|9 m|VS|instantanée||d|CON½|8d8 nécrotiques|1d8|Désavantage et dégâts maximum pour une plante.
Gardien de la foi|4|inv|C|A|9 m|V|8 h||d|DEX½|20 radiants||Un gardien immobile blesse les ennemis à 3 m, jusqu'à 60 dégâts au total.
Insecte géant|4|tra|D|A|9 m|VS|10 min|c|i||||Transforme des insectes en versions géantes à tes ordres.
Invisibilité supérieure|4|ill|BEM|A|contact|VS|1 min|c|p||||Reste invisible même en attaquant.
Invocation d'élémentaires mineurs|4|inv|DM|1 min|27 m|VS|1 h|c|i||||Des élémentaires de FP 2 ou moins te servent.
Invocation d'êtres sylvestres|4|inv|DR|A|18 m|VSM|1 h|c|i||||Des fées de FP 2 ou moins te servent.
Liberté de mouvement|4|abj|BCDR|A|contact|VSM|1 h||m||||Ignore terrains difficiles, ralentissements, paralysie et entraves magiques.
Localisation de créature|4|div|BCDPRM|A|personnelle|VSM|1 h|c|u||||Direction d'une créature connue, à 300 m. Bloqué par l'eau courante.
Métamorphose|4|tra|BDEM|A|18 m|VSM|1 h|c|c|SAG|||Change une créature en bête de FP inférieur ou égal au sien, avec les PV de la bête.
Mur de feu|4|évo|DEM|A|36 m|VSM|1 min|c|d|DEX½|5d8 feu|1d8|Mur de 18 m. Un côté brûle à 3 m.
Oeil magique|4|div|M|A|9 m|VSM|1 h|c|u||||Un oeil invisible explore pour toi, à 9 m par action.
Peau de pierre|4|abj|DREM|A|contact|VSM|1 h|cm|p||||Résistance aux dégâts physiques non magiques. Coût : 100 po.
Porte dimensionnelle|4|inv|BEOM|A|150 m|V|instantanée||m||||Téléportation à 150 m, avec un compagnon.
Protection contre la mort|4|abj|CP|A|contact|VS|8 h||p||||La première fois que la cible tomberait à 0 PV, elle reste à 1.
Sanctuaire privé|4|abj|M|10 min|36 m|VSM|24 h||p||||Protège une zone des sons, regards, divinations et téléportations.
Sphère résiliente|4|évo|M|A|9 m|VSM|1 min|c|c|DEX|||Enferme une créature dans une bulle invulnérable, dans les deux sens.
Tempête de grêle|4|évo|DEM|A|90 m|VSM|instantanée||d|DEX½|2d8 contondants + 4d6 froid|1d8|Cylindre de 6 m, puis terrain difficile.
Tentacules noirs|4|inv|M|A|27 m|VSM|1 min|c|c|DEX|3d6 contondants||Carré de 6 m : entravé et blessé à chaque tour.
Terrain hallucinatoire|4|ill|BDOM|10 min|90 m|VSM|24 h||u||||Change l'apparence d'un terrain naturel.
Animation d'objets|5|tra|BEM|A|36 m|VS|1 min|c|i||||Jusqu'à dix objets se battent pour toi. Dirige-les en action bonus.
Apparence trompeuse|5|ill|BEM|A|9 m|VS|8 h||u|CHA|||Change l'apparence de tout un groupe.
Brume mortelle|5|inv|EM|A|36 m|VS|10 min|c|d|CON½|5d8 poison|1d8|Sphère de 6 m qui s'éloigne de 3 m par tour.
Cercle de téléportation|5|inv|BEM|1 min|3 m|VM|1 tour|m|m||||Portail vers un cercle permanent connu. Coût : 50 po.
Colonne de flamme|5|évo|C|A|18 m|VSM|instantanée||d|DEX½|4d6 feu + 4d6 radiants|1d6|Cylindre de 3 m de rayon.
Communion|5|div|C|1 min|personnelle|VSM|1 min|r|u||||Trois questions à ta divinité, réponses par oui ou non.
Communion avec la nature|5|div|DR|1 min|personnelle|VS|instantanée|r|u||||Trois informations sur la région à 4,5 km.
Cône de froid|5|évo|EM|A|cône 18 m|VSM|instantanée||d|CON½|8d8 froid|1d8|Vaste cône devant toi.
Contact avec un autre plan|5|div|OM|1 min|personnelle|V|1 min|r|u||||Cinq questions à une entité. Sauvegarde d'INT DD 15 ou folie temporaire.
Contagion|5|néc|CD|A|contact|VS|7 jours||c|att|||Une maladie grave au choix, installée après trois sauvegardes de CON ratées.
Contrat|5|abj|BCDM|1 h|18 m|VSM|24 h|m|c|CHA|||Force un céleste, élémentaire, fée ou fiélon à te servir. Coût : 1 000 po.
Coquille antivie|5|abj|D|A|personnelle|VS|1 h|c|p||||Barrière de 3 m infranchissable par les vivants.
Création|5|ill|EM|1 min|9 m|VSM|variable||u||||Crée un objet végétal ou minéral temporaire.
Dissipation du mal et du bien|5|abj|CP|A|personnelle|VSM|1 min|c|p||||Désavantage des extraplanaires et morts-vivants contre toi. Tu peux y mettre fin pour bannir ou libérer.
Domination de personne|5|enc|BEM|A|18 m|VS|1 min|c|c|SAG|||Tu contrôles un humanoïde. Nouvelle sauvegarde à chaque blessure.
Double illusoire|5|ill|BM|A|personnelle|S|1 h|c|u||||Tu deviens invisible et un double prend ta place.
Éveil|5|tra|BD|8 h|contact|VSM|instantanée|m|u||||Donne l'intelligence et la parole à une bête ou une plante. Coût : 1 000 po.
Fléau d'insectes|5|inv|CDE|A|90 m|VSM|10 min|c|d|CON½|4d10 perforants|1d10|Sphère de 6 m, terrain difficile.
Immobilisation de monstre|5|enc|BEOM|A|27 m|VSM|1 min|c|c|SAG|||Paralyse toute créature sauf mort-vivant. +1 cible par niveau.
Invocation d'élémentaire|5|inv|DM|1 min|27 m|VSM|1 h|c|i||||Un élémentaire de FP 5. Devient hostile si la concentration cesse.
Lien télépathique|5|div|M|A|9 m|VSM|1 h|r|u||||Huit créatures communiquent par la pensée.
Main arcanique|5|évo|M|A|36 m|VSM|1 min|c|d|att|4d8 force|2d8|Une main géante frappe, repousse, agrippe ou protège, en action bonus.
Modification de mémoire|5|enc|BM|A|9 m|VS|1 min|c|c|SAG|||Réécrit jusqu'à 10 minutes de souvenirs des dernières 24 h.
Mur de force|5|évo|M|A|36 m|VSM|10 min|c|c||||Un mur invisible que rien ne traverse, sauf Désintégration.
Mur de pierre|5|évo|DEM|A|36 m|VSM|10 min|c|c||||Dix panneaux de 3 m. Permanent après 10 min.
Mythes et légendes|5|div|BCM|10 min|personnelle|VSM|instantanée|m|u||||Le savoir connu sur une personne, un lieu ou un objet célèbre. Coût : 250 po.
Passage par les arbres|5|inv|DR|A|personnelle|VS|1 min|c|m||||Passe d'un arbre à un autre de la même espèce, à 150 m.
Passe-muraille|5|tra|M|A|9 m|VSM|1 h||m||||Ouvre un passage de 6 m dans un mur.
Quête|5|enc|BCDPM|1 min|18 m|V|30 jours||c|SAG|5d10 psychiques||Impose un ordre. Désobéir blesse, une fois par jour.
Rappel à la vie|5|néc|BCP|1 h|contact|VSM|instantanée|m|s||||Ramène à 1 PV un mort de moins de 10 jours. Diamant de 500 po.
Réincarnation|5|tra|D|1 h|contact|VSM|instantanée|m|s||||Donne un nouveau corps, de race aléatoire, à un mort de moins de 10 jours. Coût : 1 000 po.
Restauration supérieure|5|abj|BCD|A|contact|VSM|instantanée|m|s||||Retire un niveau d'épuisement, un charme, une pétrification, une malédiction ou une réduction. Coût : 100 po.
Sanctification|5|évo|C|24 h|contact|VSM|permanente|m|p||||Consacre un lieu contre les extraplanaires et morts-vivants. Coût : 1 000 po.
Scrutation|5|div|BCDOM|10 min|personnelle|VSM|10 min|cm|u|SAG|||Observe une créature à distance, sur le même plan.
Soins de groupe|5|évo|BCD|A|18 m|VS|instantanée||s||3d8+M soins|1d8|Six créatures dans une sphère de 9 m.
Songe|5|ill|BOM|1 min|spéciale|VSM|8 h||u|SAG|3d6 psychiques||Parle à quelqu'un en rêve, ou lui envoie un cauchemar.
Télékinésie|5|tra|EM|A|18 m|VS|10 min|c|c||||Déplace une créature (test contre sa Force) ou un objet de 500 kg.
Allié planaire|6|inv|C|10 min|18 m|VS|instantanée||i||||Un être envoyé par ta divinité propose son aide, contre paiement.
Barrière de lames|6|évo|C|A|27 m|VS|10 min|c|d|DEX½|6d10 tranchants||Mur de lames de 30 m. Abri aux trois quarts.
Cercle de mort|6|néc|EOM|A|45 m|VSM|instantanée|m|d|CON½|8d6 nécrotiques|2d6|Sphère de 18 m de rayon.
Chaîne d'éclairs|6|évo|EM|A|45 m|VSM|instantanée||d|DEX½|10d8 foudre||Une cible principale, puis trois autres à 9 m.
Contamination|6|néc|C|A|18 m|VS|instantanée||d|CON½|14d6 nécrotiques||Réduit aussi le maximum de PV pendant 1 h. Ne tue pas : laisse 1 PV.
Convocations instantanées|6|inv|M|1 min|contact|VSM|permanente|rm|u||||Rappelle un objet marqué dans ta main. Coût : 1 000 po.
Création de mort-vivant|6|néc|COM|1 min|3 m|VSM|instantanée|m|i||||Trois goules à tes ordres, lancé de nuit. Mieux aux niveaux supérieurs.
Danse irrésistible|6|enc|BM|A|9 m|V|1 min|c|c||||La cible danse sans sauvegarde initiale : désavantage, et avantage contre elle.
Désintégration|6|tra|EM|A|18 m|VSM|instantanée||d|DEX|10d6+40 force|3d6|Rien si réussi. À 0 PV, la cible devient poussière.
Festin des héros|6|inv|CD|10 min|9 m|VSM|instantanée|m|p||||Douze convives : +2d10 PV maximum, immunité au poison et à la peur, avantage en SAG, 24 h. Coût : 1 000 po.
Globe d'invulnérabilité|6|abj|EM|A|personnelle|VSM|1 min|c|p||||Aucun sort de niveau 5 ou moins n'entre dans la sphère de 3 m.
Guérison|6|évo|CD|A|18 m|VS|instantanée||s||70 soins|10|Rend 70 PV et guérit cécité, surdité et maladies.
Illusion programmée|6|ill|BM|A|36 m|VSM|permanente|m|u||||Une illusion se déclenche selon ta condition.
Interdiction|6|abj|C|10 min|contact|VSM|24 h|rm|p||5d10 radiants ou nécrotiques||Bloque téléportation et portails, et blesse des types de créatures choisis.
Invocation de fée|6|inv|DO|1 min|27 m|VS|1 h|c|i||||Une fée ou un esprit animal de FP 6 ou moins.
Marche sur le vent|6|tra|D|1 min|9 m|VSM|8 h||m||||Dix créatures deviennent des nuages à 90 m de vitesse.
Mauvais oeil|6|néc|BEOM|A|personnelle|VS|1 min|c|c|SAG|||À chaque tour, endort, effraie ou affaiblit une créature à 18 m.
Mot de retour|6|inv|C|A|1,50 m|V|instantanée||m||||Six créatures rentrent à ton sanctuaire.
Mur d'épines|6|inv|D|A|36 m|VSM|10 min|c|c|DEX½|7d8 perforants|1d8|Mur de 18 m, très lent à traverser.
Mur de glace|6|évo|M|A|36 m|VSM|10 min|c|c|DEX½|10d6 froid|2d6|Dôme ou panneaux de 3 m.
Pétrification|6|tra|OM|A|18 m|VSM|1 min|c|c|CON|||Entravé, puis pierre après trois échecs. Permanent si maintenu 1 min.
Prévoyance|6|évo|M|10 min|personnelle|VSM|10 jours|m|p||||Un sort de niveau 5 ou moins se déclenche tout seul à ta condition. Coût : 1 500 po.
Protections et sceaux|6|abj|BM|10 min|contact|VSM|24 h||p||||Brouillard, verrous et toiles protègent un bâtiment.
Rayon de soleil|6|évo|DEM|A|ligne 18 m|VSM|1 min|c|d|CON½|6d8 radiants||Aveugle en cas d'échec. Un nouveau rayon à chaque action.
Sens de l'orientation|6|div|BCD|1 min|personnelle|VSM|24 h|cm|u||||Le chemin le plus court vers un lieu connu.
Sphère glaciale|6|évo|M|A|90 m|VSM|instantanée||d|CON½|10d6 froid|1d6|Sphère de 18 m. Gèle l'eau. Peut être gardée 1 min.
Suggestion de groupe|6|enc|BEOM|A|18 m|VM|24 h||c|SAG|||Suggestion sur douze créatures, sans concentration.
Terraformage|6|tra|DEM|A|36 m|VSM|2 h|c|u||||Remodèle terre, sable ou argile sur 12 m de côté.
Urne magique|6|néc|M|1 min|personnelle|VSM|spéciale|m|c|CHA|||Ton âme quitte ton corps et peut posséder un humanoïde.
Vision suprême|6|div|BCEOM|A|contact|VSM|1 h|m|u||||Vision véritable à 36 m. Coût : 25 po.
Voie végétale|6|inv|D|A|3 m|VS|1 tour||m||||Relie deux plantes sur le même plan.
Boule de feu à retardement|7|évo|EM|A|45 m|VSM|1 min|c|d|DEX½|12d6 feu|1d6|+1d6 par tour d'attente avant l'explosion.
Cage de force|7|évo|BOM|A|30 m|VSM|1 h|m|c||||Prison invisible sans sauvegarde. Se téléporter demande une sauvegarde de CHA.
Changement de plan|7|inv|CDEOM|A|contact|VSM|instantanée|m|m|CHA|||Emmène huit créatures sur un autre plan, ou y bannit une cible.
Dissimulation|7|tra|M|A|contact|VSM|permanente|m|u||||Cache un objet ou une créature consentante, invisible et introuvable. Coût : 5 000 po.
Doigt de mort|7|néc|EOM|A|18 m|VS|instantanée||d|CON½|7d8+30 nécrotiques||Un humanoïde tué se relève en zombi à tes ordres.
Épée arcanique|7|évo|BM|A|18 m|VSM|1 min|cm|d|att|3d10 force||Une épée de force attaque en action bonus.
Forme éthérée|7|tra|BCEOM|A|personnelle|VS|8 h||m||||Tu passes sur le plan éthéré.
Projection d'image|7|ill|BM|A|750 km|VSM|24 h|cm|u||||Un double de toi, à distance, par lequel tu vois et parles.
Inversion de la gravité|7|tra|DEM|A|30 m|VSM|1 min|c|c|DEX|||Cylindre de 15 m : tout tombe vers le haut.
Invocation de céleste|7|inv|C|1 min|27 m|VS|1 h|c|i||||Un céleste de FP 4 ou moins.
Manoir somptueux|7|inv|BM|1 min|90 m|VSM|24 h|m|p||||Une demeure extradimensionnelle avec festin et serviteurs.
Mirage|7|ill|BDM|10 min|vue|VS|10 jours||u||||Illusion tangible sur 1,5 km de terrain.
Parole divine|7|évo|C|B|9 m|V|instantanée||c|CHA|||Effet selon les PV restants : sourd, aveuglé, étourdi ou mort à 20 PV ou moins.
Rayons prismatiques|7|évo|EM|A|cône 18 m|VS|instantanée||d|DEX½|10d6 selon la couleur||Un rayon de couleur au hasard (d8) par cible.
Régénération|7|tra|BCD|1 min|contact|VSM|1 h||s||4d8+15 soins||Puis 1 PV par tour. Fait repousser les membres.
Résurrection|7|néc|BC|1 h|contact|VSM|instantanée|m|s||||Ramène un mort de moins de 100 ans avec tous ses PV. Coût : 1 000 po.
Simulacre|7|ill|M|12 h|contact|VSM|permanente|m|i||||Un double obéissant avec la moitié des PV. Coût : 1 500 po.
Symbole|7|abj|BCM|1 min|contact|VSM|permanente|m|c||||Glyphe piégé puissant : mort, peur, folie, sommeil. Coût : 1 000 po.
Téléportation|7|inv|BEM|A|3 m|V|instantanée||m||||Neuf créatures vers une destination, avec un risque d'erreur si elle est mal connue.
Tempête de feu|7|évo|CDE|A|45 m|VS|instantanée||d|DEX½|7d10 feu||Dix cubes de 3 m à disposer.
Aura sacrée|8|abj|C|A|personnelle|VSM|1 min|cm|p||||Alliés à 9 m : avantage à toutes les sauvegardes, désavantage à qui les attaque.
Aversion/Attirance|8|enc|DM|1 h|18 m|VSM|10 jours||c|SAG|||Attire ou repousse un type de créature.
Bagou|8|tra|BO|A|personnelle|V|1 h||u||||Un test de Charisme peut toujours valoir 15 au dé.
Champ antimagie|8|abj|CM|A|personnelle|VSM|1 h|c|p||||Aucune magie dans une sphère de 3 m.
Clone|8|néc|M|1 h|contact|VSM|instantanée|m|s||||Un corps de rechange pour revenir après la mort. Coût : 1 000 po.
Contrôle du climat|8|tra|CDM|10 min|personnelle|VSM|8 h|c|u||||Change la météo sur 7,5 km.
Dédale|8|inv|M|A|18 m|VS|10 min|c|c||||Bannit dans un labyrinthe sans sauvegarde. Sortie : test d'INT DD 20.
Demi-plan|8|inv|OM|A|18 m|S|1 h||u||||Une porte vers une pièce vide à toi.
Domination de monstre|8|enc|BEOM|A|18 m|VS|1 h|c|c|SAG|||Tu contrôles n'importe quelle créature.
Éclat du soleil|8|évo|DEM|A|45 m|VSM|instantanée||d|CON½|12d6 radiants||Sphère de 18 m. Aveugle 1 min en cas d'échec.
Esprit faible|8|enc|BDOM|A|45 m|VSM|instantanée||c|INT|4d6 psychiques||INT et CHA tombent à 1 : plus de sorts. Nouvelle sauvegarde tous les 30 jours.
Esprit impénétrable|8|abj|BM|A|contact|VS|24 h||p||||Immunité aux dégâts psychiques, au charme et à la lecture de pensées.
Formes animales|8|tra|D|A|9 m|VS|24 h|c|u||||Change tout le groupe en bêtes de FP 4 ou moins.
Mot de pouvoir étourdissant|8|enc|BEOM|A|18 m|V|instantanée||c||||Étourdit sans sauvegarde une cible à 150 PV ou moins.
Nuage incendiaire|8|inv|EM|A|45 m|VS|1 min|c|d|DEX½|10d8 feu||Sphère de 6 m qui s'éloigne de toi.
Tremblement de terre|8|évo|CDE|A|150 m|VSM|1 min|c|c|DEX|||Rayon de 30 m : à terre, fissures, bâtiments détruits.
Arrêt du temps|9|tra|EM|A|personnelle|V|instantanée||u||||Tu joues 1d4+1 tours de suite, sans affecter les autres.
Changement de forme|9|tra|DM|A|personnelle|VSM|1 h|cm|u||||Prends la forme de créatures de FP inférieur ou égal à ton niveau.
Emprisonnement|9|abj|OM|1 min|9 m|VSM|permanente|m|c|SAG|||Prison magique éternelle, avec une condition de libération.
Ennemi subconscient|9|ill|M|A|36 m|VS|1 min|c|d|SAG|4d10 psychiques||Sphère de 9 m : effrayés et blessés à chaque fin de tour.
Guérison de groupe|9|évo|C|A|18 m|VS|instantanée||s||700 soins||700 PV à répartir comme tu veux.
Métamorphose suprême|9|tra|BOM|A|9 m|VSM|1 h|c|c|SAG|||Change créature ou objet en autre chose. Permanent si maintenu 1 h.
Mot de pouvoir mortel|9|enc|BEOM|A|18 m|V|instantanée||d||||Tue sans sauvegarde une cible à 100 PV ou moins.
Mur prismatique|9|abj|M|A|18 m|VS|10 min||p|DEX|||Sept couches de couleurs, chacune avec son effet.
Nuée de météores|9|évo|EM|A|1,5 km|VS|instantanée||d|DEX½|20d6 feu + 20d6 contondants||Quatre sphères de 12 m de rayon.
Portail|9|inv|CEM|A|18 m|VSM|1 min|cm|m||||Ouvre un passage vers un autre plan. Coût : 5 000 po.
Prémonition|9|div|BDOM|1 min|contact|VSM|8 h||p||||Avantage à tous les jets de la cible, désavantage à qui l'attaque.
Projection astrale|9|néc|COM|1 h|3 m|VSM|spéciale|m|m||||Neuf créatures voyagent sur le plan astral.
Résurrection suprême|9|néc|CD|1 h|contact|VSM|instantanée|m|s||||Ramène un mort de moins de 200 ans, même sans corps. Coût : 25 000 po.
Souhait|9|inv|EM|A|personnelle|V|instantanée||u||||Reproduit tout sort de niveau 8 ou moins, ou un voeu libre avec risques.
Tempête vengeresse|9|inv|D|A|vue|VS|1 min|c|d|CON|2d6 tonnerre||Orage de 108 m de rayon, avec un nouvel effet à chaque tour.
`;

