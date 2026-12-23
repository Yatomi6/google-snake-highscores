# Records Snake — Highscores par mods

Extension (Manifest V3) pour [Google Snake](https://www.google.com/fbx?fbx=snake_arcade), compatible Chrome, Firefox et Zen.
Elle conserve le meilleur score **pour chaque combinaison de mods et de réglages sélectionnés**.

## Installation

### Chrome

1. Récupérer le dossier de l'extension :
   - `git clone https://github.com/Yatomi6/google-snake-highscores.git`, ou
   - bouton **Code → Download ZIP** sur la page GitHub, puis décompresser l'archive.
2. Ouvrir `chrome://extensions` dans Chrome.
3. Activer le **Mode développeur** (en haut à droite).
4. Cliquer sur **Charger l'extension non empaquetée** et choisir le dossier obtenu (celui qui contient `manifest.json`).
5. Ouvrir `https://www.google.com/fbx?fbx=snake_arcade` (ou recharger l'onglet déjà ouvert).

L'extension n'est pas publiée sur le Chrome Web Store : elle se charge depuis ce dossier.

### Firefox et Zen

Le manifeste contient l'identifiant Firefox `records-snake@yatomi6` et demande Firefox 140 ou plus récent.
Les records sont propres à chaque navigateur : la liste de Chrome n'est pas partagée avec Firefox ou Zen.

**Installation temporaire (toutes versions de Firefox et Zen)**

1. Récupérer le dossier de l'extension (étape 1 de l'installation Chrome).
2. Ouvrir `about:debugging#/runtime/this-firefox`.
3. Cliquer sur **Charger un module temporaire…** et choisir le fichier `manifest.json` du dossier.
4. Ouvrir `https://www.google.com/fbx?fbx=snake_arcade` (ou recharger l'onglet).

L'extension reste active jusqu'au redémarrage du navigateur. Refaire l'étape 3 après chaque redémarrage.

**Installation permanente dans Zen**

Zen accepte une extension non signée quand la signature obligatoire est désactivée (testé dans Zen 1.24.1b) :

1. Ouvrir `about:config` dans la barre d'adresse.
2. Créer la préférence booléenne `xpinstall.signatures.required` et la mettre à `false`.
3. Depuis le dossier de l'extension, créer une archive `.xpi` (un ZIP avec `manifest.json` à la racine) :
   `zip -r ../records-snake.xpi . -x '.git/*' -x '.freebuff/*'`
   (ou compresser le contenu du dossier en ZIP, puis renommer le fichier en `.xpi`).
4. Ouvrir `about:addons`, cliquer sur la roue dentée, choisir **Installer un module depuis un fichier…**,
   puis sélectionner `records-snake.xpi`.

**Installation permanente dans Firefox (version standard)**

Firefox standard refuse les extensions non signées, même avec la préférence ci-dessus. Deux solutions :

- signer l'extension sur [addons.mozilla.org](https://addons.mozilla.org/developers/) (diffusion
  « auto-distribuée », non listée), puis installer le fichier `.xpi` signé ;
- ou utiliser Firefox Developer Edition, Nightly ou ESR, où `xpinstall.signatures.required` à `false`
  suffit (comme dans Zen).

## Utilisation

- Un panneau **Records Snake** apparaît à côté du jeu (à gauche ou à droite du widget).
  Il affiche le record des mods actuellement sélectionnés et la liste des réglages pris en compte.
- Quand la fenêtre est trop étroite pour afficher le panneau à côté du jeu, une pastille compacte
  apparaît en haut à gauche. Un clic l'ouvre, le bouton « − » le réduit.
- Après une partie, le score est enregistré automatiquement :
  - nouveau meilleur score → message doré « Nouveau record ! » ;
  - score inférieur → le record reste, la partie est comptée ;
  - score de 0 → rien n'est enregistré.
- Le bouton trophée (ou « Tous les records ») ouvre la liste complète. Le record des mods actuels
  est affiché en premier. Chaque record peut être supprimé ; « Effacer tous les records » demande
  une confirmation en deux clics.
- L'icône de l'extension ouvre une popup avec la même liste de records.

## Ce qui définit un « mod »

Chaque combinaison distincte est basée sur :

- le type de fruit (`apple`), le mode (`trophy`), le nombre de fruits (`count`), la vitesse (`speed`),
  la taille (`size`), la couleur (`color`), le thème (`theme`) et l'affichage (`graphics`) ;
- pour le mode **Combo** (multi-modes), la sélection : mode unique, plusieurs modes ou « Aléatoire ».
  Quand un seul mode spécifique est coché, le jeu ajoute un mode au hasard à chaque partie ;
  le record reste attaché à la sélection (affichée « Combo : Fromage + mode aléatoire »), pas aux modes tirés ;
- les éventuels réglages supplémentaires ajoutés par un mod ;
- le mod externe sélectionné dans [Google Snake Mod Loader](https://github.com/DarkSnakeGang/GoogleSnakeModLoader)
  (`localStorage.snakeChosenMod`), y compris les mods chargés par URL personnalisée.

Les icônes et le nom d'affichage du mod ne changent pas la clé : seuls les réglages et l'identifiant
du mod comptent. Changer un réglage ou de mod crée donc un record séparé, et revenir aux réglages
précédents retrouve l'ancien record.

## Limites volontaires

- Le **défi quotidien** n'est pas enregistré (réglages imposés et score spécifique au jour).
- Le mode **démo / autoplay** est ignoré (le jeu affiche « — » à la place du score).
- Le score enregistré est le nombre de fruits affiché par le jeu, pas une conversion en points.
- Les records restent sur cet appareil, dans le stockage local du navigateur (`chrome.storage.local`,
  ou `browser.storage.local` dans Firefox), sous la clé `snakeHighscores.v1`.
  Ils sont perdus si l'extension est désinstallée ou si les données de l'extension sont effacées.
  Chaque navigateur (Chrome, Firefox, Zen) garde sa propre liste.
- Seuls les réglages visibles de Google Snake, le mode Combo et le mod sélectionné dans Google Snake
  Mod Loader servent de clé. Un mod qui modifierait le jeu sans changer ces valeurs n'est pas distingué.
- Rien n'est envoyé sur Internet ; la seule permission demandée est `storage`.

## Structure

```
manifest.json          déclaration Manifest V3 (avec l'identifiant Firefox)
shared/profiles.js     calcul des clés, libellés français, stockage et fusion des records
content/styles.js      styles du panneau et de la liste (Shadow DOM)
content/content.js     lecture du jeu, détection des parties, interface et sauvegarde
popup/                 popup de l'extension (liste, suppression, ouverture du jeu)
icons/                 icônes PNG et source SVG
.gitignore             exclut le dossier local .freebuff/
```
