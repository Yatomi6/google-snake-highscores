# Records Snake — Highscores par mods

Extension Chrome (Manifest V3) pour [Google Snake](https://www.google.com/fbx?fbx=snake_arcade).
Elle conserve le meilleur score **pour chaque combinaison de mods et de réglages sélectionnés**.

## Installation

1. Récupérer le dossier de l'extension :
   - `git clone https://github.com/Yatomi6/google-snake-highscores.git`, ou
   - bouton **Code → Download ZIP** sur la page GitHub, puis décompresser l'archive.
2. Ouvrir `chrome://extensions` dans Chrome.
3. Activer le **Mode développeur** (en haut à droite).
4. Cliquer sur **Charger l'extension non empaquetée** et choisir le dossier obtenu (celui qui contient `manifest.json`).
5. Ouvrir `https://www.google.com/fbx?fbx=snake_arcade` (ou recharger l'onglet déjà ouvert).

L'extension n'est pas publiée sur le Chrome Web Store : elle se charge depuis ce dossier.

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
- Les records restent sur cet appareil, dans `chrome.storage.local` sous la clé `snakeHighscores.v1`.
  Ils sont perdus si l'extension est désinstallée ou si les données de l'extension sont effacées.
- Seuls les réglages visibles de Google Snake, le mode Combo et le mod sélectionné dans Google Snake
  Mod Loader servent de clé. Un mod qui modifierait le jeu sans changer ces valeurs n'est pas distingué.
- Rien n'est envoyé sur Internet ; la seule permission demandée est `storage`.

## Structure

```
manifest.json          déclaration Manifest V3
shared/profiles.js     calcul des clés, libellés français, stockage et fusion des records
content/styles.js      styles du panneau et de la liste (Shadow DOM)
content/content.js     lecture du jeu, détection des parties, interface et sauvegarde
popup/                 popup de l'extension (liste, suppression, ouverture du jeu)
icons/                 icônes PNG et source SVG
.gitignore             exclut le dossier local .freebuff/
```
