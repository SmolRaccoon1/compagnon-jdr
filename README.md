# Compagnon de table JDR

Appli de jeu de rôle compatible 5e, règles 2014 (SRD 5.1), en français et en anglais. Une seule base de code, trois façons de l'utiliser. L'écran s'adapte du petit téléphone (320 px) au grand moniteur.

**Site : https://smolraccoon1.github.io/compagnon-jdr/**

**APK Android : https://github.com/SmolRaccoon1/compagnon-jdr/releases/latest/download/compagnon-jdr.apk**

| Appareil | Comment |
|---|---|
| Android | APK ci-dessus, ou le site dans Chrome |
| iPhone, iPad | Le site dans Safari, puis Partager, Sur l'écran d'accueil |
| PC, Mac | Le site, installable depuis Chrome ou Edge |

À l'installation de l'APK, Android demande d'autoriser les applis de source inconnue : il ne vient pas du Play Store.

Chaque modification envoyée sur la branche `main` recompile l'APK et met le site à jour, en quelques minutes.

## Se repérer

L'interface est un jeu de cartes. La barre du haut montre toujours le héros : PV, CA et cristaux de magie, à toucher pour les changer. En bas, la carte du milieu ouvre l'écran principal.

| Rôle | Écrans |
|---|---|
| Joueur | Héros, Sorts, **Jouer**, Sac, Groupe |
| MJ | Groupe, Bestiaire, **Combat**, Campagne, Outils |

- Le cadre d'une carte donne son type d'action : or pour l'action, bleu pour le bonus, violet pour la réaction, vert pour le gratuit.
- Le bouton « ? » de chaque écran rappelle où trouver quoi.

## Jouer à plusieurs

Menu, Table, Partager cette table : tu obtiens un code de 8 caractères. Les autres l'entrent sur leur appareil.

- Les échanges passent par deux relais MQTT publics et gratuits (EMQX et HiveMQ). Ils sont chiffrés avec le code : le relais ne lit rien.
- Quiconque a le code peut lire et modifier les fiches de la table. Pour changer de code, crée une nouvelle table.
- Ces relais n'offrent aucune garantie de disponibilité. Sans eux, l'appli reste utilisable et se resynchronise plus tard.
- Pour utiliser ton propre relais, change la liste `RELAIS` dans `web/synchro.js`.

## Rôles et visibilité

- Chaque table a un seul MJ. À l'arrivée, chacun choisit son rôle ; un joueur ne peut plus passer MJ. Le MJ garde une clé (Table de jeu, Clé MJ) pour reprendre son rôle sur un autre appareil.
- Un joueur choisit ce que les autres voient de sa fiche : PV exacts, sac et bourse, sorts, caractéristiques, notes. En combat, les autres ne voient qu'un état, de « pleine santé » à « à terre ».
- Ces protections sont celles de l'interface. La table n'a pas de serveur : quelqu'un qui modifie le code de l'appli et possède le code de table peut les contourner. Les secrets du MJ, eux, ne quittent jamais son appareil.

## Vie de la table

- Échanges : objets, argent et messages, avec accord de l'autre joueur.
- Fin de combat : bilan prérempli (issue, initiative, état, ennemis abattus), historique et statistiques.
- Objets sur mesure : effets chiffrés appliqués à la fiche quand l'objet est équipé, charges, dés à l'utilisation.
- PNJ : générateur à cases à cocher (type, lieu, âge, tempérament, marchandises), fiche, boutique, historique. Prix de base tirés du SRD, prix des objets magiques propres à l'appli.
- Mode démo depuis l'accueil : un MJ, quatre joueurs, une campagne en cours.

## Importer un personnage d'AideDD

Dans le Character Builder d'AideDD, enregistre le personnage en local (fichier XML). Dans l'appli : Menu, Personnages, Importer d'AideDD.

- Repris : caractéristiques, niveau, PV, compétences, armure, armes, équipement, monnaie, sorts, langues, textes.
- Pas repris, et signalé à l'import : le nom des dons (le fichier ne contient qu'un numéro), une partie des choix de classe, les bonus des races hors SRD, le texte des sorts hors SRD.
- Format des règles 2014 seulement.

## Images

Portrait, créature, PNJ ou lieu : touche l'image, choisis un JPG, PNG ou WebP, puis recadre. La photo est réduite à 420 px, puis compressée au plus juste : l'appli compare le résultat à l'original et garde la plus petite taille sans perte visible, souvent 10 à 20 Ko en WebP (JPEG si le navigateur ne sait pas écrire le WebP). Le portrait est visible par la table. Les images du MJ restent privées tant qu'il ne les montre pas.

Style des portraits : photo, peinture, pixel, encre ou gravure, le même pour toute la table. Le style est calculé à l'affichage, les photos d'origine ne changent pas.

## Combat

Le fil du combat note chaque action dans l'ordre, par round et par tour. Pendant son tour, un joueur voit ses propres étapes numérotées. Les PV exacts des créatures et les jets cachés du MJ restent chez lui. Le déroulé est gardé avec le bilan.

## Sauvegarde

Menu, Sauvegardes.

| Où | Quoi |
|---|---|
| Sur l'appareil | Fiches en double (mémoire immédiate et IndexedDB), photos dans IndexedDB, une copie datée par jour d'utilisation (10 au maximum) et une avant chaque suppression, pour revenir en arrière |
| Petit fichier | Un personnage (quelques Ko), une table ou tout, avec ou sans photos. Aussi en texte `JDR1:…` à coller dans un message |
| GitHub | Copie automatique dans un dépôt privé, une minute après un changement. Sert aussi à retrouver ses tables sur un autre appareil |
| Android 10 et plus | L'APK range une copie par jour de semaine dans Téléchargements, Compagnon JDR |

Pour GitHub : un dépôt privé et une clé « fine-grained » limitée à ce dépôt, droit Contents en lecture et écriture. La clé reste sur l'appareil, hors des sauvegardes et de la synchro. L'appli refuse un dépôt public.

Un objet peut être caché à tout le groupe ou montré à certains personnages seulement. Comme pour les autres réglages de visibilité, la protection est celle de l'interface.

## Modifier l'appli

- `web/sorts.js`, `web/donnees.js` : sorts, classes, races, bestiaire, règles
- `web/moteur.js` : calculs et dés
- `web/cartes.js` : cartes, gemmes, pions, onglets, fond animé
- `web/ecrans.js`, `web/feuilles.js`, `web/actions.js`, `web/style.css` : interface
- `web/en-donnees.js`, `web/en-interface.js`, `web/i18n.js` : version anglaise
- `web/pnj.js` : générateur de PNJ. `web/table.js` : rôles, visibilité, échanges, bilans, objets sur mesure, démo
- `web/aidedd.js` : import AideDD. `web/images.js` : photos et recadrage
- `web/synchro.js` : stockage immédiat et synchro. `web/sauvegarde.js` : grande mémoire, copies, petits fichiers, GitHub
- `web/fil.js` : fil du combat
- Après une modification du site, change `VERSION` dans `web/sw.js`.

La clé `android/app/debug.keystore` est une clé de test publique. Elle suffit pour un usage entre amis, pas pour le Play Store.

## Licence des contenus

Ce travail comprend la documentation tirée du Document de Référence du Système 5.1 (« SRD 5.1 ») par Wizards of the Coast LLC et disponible à l'adresse https://dnd.wizards.com/fr/resources/systems-reference-document. Le SRD 5.1 est distribué en vertu de la licence Creative Commons Attribution 4.0 International, https://creativecommons.org/licenses/by/4.0/legalcode.fr. Textes résumés et adaptés.

Compatible avec la cinquième édition. Outil non officiel.

Une pastille bleue signale ce qui a été renommé ou réécrit pour droits d'auteur : 17 sorts, 6 peuples, un objet magique, un jeu, le barème de difficulté, les trésors et les listes de noms.

Dessins de https://game-icons.net, par Lorc, Delapouite, Skoll, Cathelineau, Caro Asercion, Carl Olsen, DarkZaitzev, Sparker et Faithtoken, tracés arrondis, licence CC BY 3.0, https://creativecommons.org/licenses/by/3.0/. Polices Jersey 15 et Fira Sans, licence OFL (textes dans `web/fonts`). Gradle Wrapper, licence Apache 2.0.

AideDD est un site indépendant : l'appli lit ses fichiers et renvoie vers ses pages, sans copier ses textes.


## Nouveautés du 31 décembre 2026

- **Arsenal** : armes et sorts en cartes, un dessin par sort, dés et jet dans les coins, logo d'arme au choix.
- **Plateau** (bouton dans Jouer ou Combat) : terrain dessiné au doigt et animé, pions déplaçables, états et santé, mesure en cases.
- **Projeter** : plein écran pour un rétroprojecteur, avec ou sans pions, résumé sur les bords, taille de case réglable pour des figurines.
- **Mot de passe de table** : Groupe > Code. Il s'ajoute en cours de partie ; chaque joueur le tape une fois.
- **Une seule sauvegarde** : l'appareil du MJ fait foi, et son heure sert de référence à la table.
