# Compagnon de table JDR

Appli de jeu de rôle compatible 5e, règles 2014 (SRD 5.1), en français et en anglais. Une seule base de code, trois façons de l'utiliser. L'écran s'adapte du petit téléphone (320 px) au grand moniteur.

| Appareil | Comment |
|---|---|
| Android | APK, dans l'onglet Releases du dépôt |
| iPhone, iPad | Site GitHub Pages dans Safari, puis Partager, Sur l'écran d'accueil |
| PC, Mac, Android | Le même site, installable depuis Chrome ou Edge |

## Obtenir l'APK et le site, sans rien installer

1. Crée un compte sur github.com, puis un dépôt **public** vide.
2. Dans le dépôt : Add file, Upload files, envoie `compagnon-jdr.zip`, puis Commit.
3. Settings, Pages, Source : choisis **GitHub Actions**.
4. Add file, Create new file. Nom : `.github/workflows/publier.yml`. Colle le contenu du fichier `publier.yml`, puis Commit.
5. Onglet Actions : attends la fin (quelques minutes). L'APK est dans Releases, l'adresse du site dans Settings, Pages.

À l'installation, Android demande d'autoriser les applis de source inconnue : l'APK ne vient pas du Play Store.

## Jouer à plusieurs

Menu, Table, Partager cette table : tu obtiens un code de 8 caractères. Les autres l'entrent sur leur appareil.

- Les échanges passent par deux relais MQTT publics et gratuits (EMQX et HiveMQ). Ils sont chiffrés avec le code : le relais ne lit rien.
- Quiconque a le code peut lire et modifier les fiches de la table. Pour changer de code, crée une nouvelle table.
- Ces relais n'offrent aucune garantie de disponibilité. Sans eux, l'appli reste utilisable et se resynchronise plus tard.
- Pour utiliser ton propre relais, change la liste `RELAIS` dans `web/synchro.js`.

## Importer un personnage d'AideDD

Dans le Character Builder d'AideDD, enregistre le personnage en local (fichier XML). Dans l'appli : Menu, Table, Importer d'AideDD.

- Repris : caractéristiques, niveau, PV, compétences, armure, armes, équipement, monnaie, sorts, langues, textes.
- Pas repris, et signalé à l'import : le nom des dons (le fichier ne contient qu'un numéro), une partie des choix de classe, les bonus des races hors SRD, le texte des sorts hors SRD.
- Format des règles 2014 seulement.

## Images

Portrait, créature, PNJ ou lieu : touche l'image, choisis un JPG, PNG ou WebP, puis recadre. La photo est réduite à 420 px. Le portrait est visible par la table. Les images du MJ restent privées tant qu'il ne les montre pas.

## Sauvegarde

Tout est enregistré sur l'appareil. Menu, Sauvegarder dans un fichier crée une copie complète, à restaurer sur n'importe quel appareil.

## Modifier l'appli

- `web/sorts.js`, `web/donnees.js` : sorts, classes, races, bestiaire, règles
- `web/moteur.js` : calculs et dés
- `web/ecrans.js`, `web/feuilles.js`, `web/actions.js`, `web/style.css` : interface
- `web/en-donnees.js`, `web/en-interface.js`, `web/i18n.js` : version anglaise
- `web/aidedd.js` : import AideDD. `web/images.js` : photos et recadrage
- `web/synchro.js` : stockage et synchro
- Après une modification du site, change `VERSION` dans `web/sw.js`.

La clé `android/app/debug.keystore` est une clé de test publique. Elle suffit pour un usage entre amis, pas pour le Play Store.

## Licence des contenus

Ce travail comprend la documentation tirée du Document de Référence du Système 5.1 (« SRD 5.1 ») par Wizards of the Coast LLC et disponible à l'adresse https://dnd.wizards.com/fr/resources/systems-reference-document. Le SRD 5.1 est distribué en vertu de la licence Creative Commons Attribution 4.0 International, https://creativecommons.org/licenses/by/4.0/legalcode.fr. Textes résumés et adaptés.

Compatible avec la cinquième édition. Outil non officiel.

Une pastille bleue signale ce qui a été renommé ou réécrit pour droits d'auteur : 17 sorts, 6 peuples, un objet magique, un jeu, le barème de difficulté, les trésors et les listes de noms.

Dessins de https://game-icons.net, par Lorc, Delapouite, Skoll, Cathelineau, Caro Asercion, Carl Olsen, DarkZaitzev, Sparker et Faithtoken, tracés arrondis, licence CC BY 3.0, https://creativecommons.org/licenses/by/3.0/. Polices Anton et Fira Sans, licence OFL (textes dans `web/fonts`). Gradle Wrapper, licence Apache 2.0.

AideDD est un site indépendant : l'appli lit ses fichiers et renvoie vers ses pages, sans copier ses textes.
