# Guide de test et de mise en ligne du profil

Ce dépôt est le dépôt de profil `MaitrePoisson/maitrepoisson` : son `README.md` (anglais) s'affiche en haut de la page `github.com/MaitrePoisson` une fois le dépôt **public** et poussé sur la branche principale. `README_FR.md` en est la traduction française. Il n'y a rien à lancer ni à installer pour les lire, et plus aucun emplacement à compléter : toutes les informations sont renseignées.

Le seul lien des deux fichiers est la pastille de langue, en haut de la page (« French version » dans `README.md`, « Version anglaise » dans `README_FR.md`). Le seul contact est le Discord `maitrepoisson`, donné en pastille et en texte copiable.

## 1. Prévisualiser

- **Dans VS Code** : ouvrir `README.md` ou `README_FR.md`, puis `Ctrl+Maj+V` (aperçu Markdown) ou `Ctrl+K V` (aperçu à côté). L'aperçu ne reproduit pas tout à fait GitHub : les icônes de la Stack et le compteur de vues sont des images distantes (il faut Internet) et le thème de l'aperçu suit celui de VS Code. Les bannières de statistiques sont des fichiers locaux de `assets/` : elles s'affichent sans réseau.
- **Sur GitHub (référence)** : après un `git push`, ouvrir `github.com/MaitrePoisson`. C'est le seul rendu qui fait foi.

## 2. Vérifier le rendu après le push

GitHub › Settings › Appearance › Theme mode : tester **Light default** puis **Dark default**, sur la page du profil **et** sur la page du dépôt `github.com/MaitrePoisson/maitrepoisson` (affichez `README_FR.md` depuis la liste des fichiers pour la version française).

À contrôler dans chaque thème et chaque langue :

1. L'en-tête et la bannière « GitHub Statistics » / « Statistiques GitHub » sont lisibles, sans fond blanc ou noir qui jure, avec les mêmes couleurs et bords arrondis.
2. La section « Projects » / « Projets » est une bannière de titre suivie de cinq bannières pleine largeur (Guppy, Notepro, Pocket, Realms, SyncMod) dans le même style que les statistiques : nom, langage, type, description et mots-clés lisibles, aucun texte coupé ni débordant, aucun tableau, aucun lien. Les libellés sont dans la langue du fichier.
3. Les icônes de la Stack, rangées par catégorie, sont visibles (aucune icône noire sur fond sombre).
4. Sous la bannière de titre, trois bannières pleine largeur se suivent : vue d'ensemble (étoiles, commits, PR, tickets, dépôts, rang), langages (six barres en %), régularité (contributions, série actuelle, plus longue série). Même palette bleue que l'en-tête, aucun vert, texte lisible, rien qui déborde ; le compteur de vues « Views » / « Vues » s'affiche dessous. Les libellés sont dans la langue du fichier (anglais dans `README.md`, français dans `README_FR.md`).
5. Les bannières sont **un instantané daté** (date « Updated » / « Mis à jour le » dans la bannière), pas des chiffres en direct : ils ne bougent qu'à la régénération (section 5). Aucune carte n'est demandée à un service tiers ; ni cartes `github-readme-stats` ni `streak-stats`.
6. La pastille de langue est **petite et discrète**, juste sous l'en-tête (24 px, contour fin gris, fond transparent), lisible en thème clair comme sombre.
7. La pastille Discord et la ligne « Discord: maitrepoisson » (« Discord : maitrepoisson » en français) sont présentes en bas de page.

## 3. Vérifier le bouton de langue

Le bouton est un lien relatif (`README_FR.md` / `README.md`). Sur la page d'un profil, GitHub résout les liens relatifs vers les fichiers du dépôt `maitrepoisson` (branche principale).

1. Ouvrir `github.com/MaitrePoisson` : cliquer sur « French version ». Le fichier `README_FR.md` du dépôt s'ouvre, avec la pastille « Version anglaise » en haut.
2. Cliquer sur cette pastille : `README.md` s'ouvre. Refaire le test depuis la page du dépôt `github.com/MaitrePoisson/maitrepoisson`.
3. **Repli si la page du profil ne résout pas le lien** (page blanche ou 404) : remplacer la cible de la pastille par l'adresse absolue du fichier, par exemple `https://github.com/MaitrePoisson/maitrepoisson/blob/main/README_FR.md` (et l'équivalent dans `README_FR.md`). Ce lien devient alors externe : adapter en même temps la règle « un seul lien relatif » du lint `.athanor/scripts/lint-readme.mjs` si l'atelier est présent. Cette solution n'est pas appliquée par défaut, la demande interdisant tout lien externe.

## 4. Contrôles automatiques (atelier `.athanor/` présent)

```
bash .athanor/check.sh          # contrôle complet, doit se terminer par CHECK: PASSED
bash .athanor/check.sh quick    # lint seul, plus rapide
node .athanor/scripts/render.mjs [README.md|README_FR.md]   # captures clair/sombre dans .athanor/screenshots/
```

Ils vérifient : aucun lien hors bascule de langue, aucun emplacement ni mot interdit, images locales présentes, URL distantes qui répondent (icônes, compteur), aucune carte de statistiques distante, les bannières locales (titres des statistiques et des projets, cinq projets) dans la langue du fichier, aucun tableau HTML dans Projets, pastille sous l'en-tête, parité des deux versions (mêmes titres, bannières, icônes, ordre), format des commits.

## 5. Régénérer les visuels

Les visuels SVG de `assets/` sont produits sans dépendance (Node seul) :

```
node tools/gen-buttons.mjs            # pastilles de langue et Discord (btn-*.svg)
node tools/gen-banners.mjs            # en-têtes anglais et bannières de titre des statistiques (EN et FR, clair et sombre)
node tools/gen-stats.mjs --fetch      # relève les chiffres du profil dans assets/stats-data.json (Internet requis)
node tools/gen-stats.mjs              # génère les 12 bannières stats-{overview,languages,streak}-{light,dark}-{en,fr}.svg depuis ce JSON
node tools/gen-buttons.mjs --check    # vérifie que les fichiers sont à jour
node tools/gen-banners.mjs --check
node tools/gen-stats.mjs --check      # hors ligne : bannières cohérentes avec le JSON
node tools/gen-projects.mjs           # génère les 20 bannières projects-{guppy,notepro,pocket,realms,syncmod}-{light,dark}-{en,fr}.svg depuis assets/projects-data.json
node tools/gen-projects.mjs --check   # hors ligne : bannières cohérentes avec le JSON
```

**Mettre les statistiques à jour** : lancer `node tools/gen-stats.mjs --fetch` puis `node tools/gen-stats.mjs`, puis valider (`git add assets/` et un commit `[DOCS] Stats - Actualiser les chiffres`). Les chiffres actuels sont ceux du **2026-12-18** (`fetched` dans `assets/stats-data.json`). Limite : le relevé n'est pas automatique (pas de tâche planifiée) et, si une source est en panne, `--fetch` garde les valeurs précédentes du JSON ; les bannières ne se mettent donc à jour que lorsque vous relancez ces deux commandes.

**Modifier un projet** : éditer `assets/projects-data.json` (nom, langage, type, description et mots-clés EN/FR), lancer `node tools/gen-projects.mjs`, mettre à jour le texte `alt` correspondant dans `README.md` et `README_FR.md` (le lint et la parité le vérifient), puis valider `assets/` et les README. Les bannières de titre `projects-banner-*` viennent de `node tools/gen-banners.mjs`.

Les en-têtes français `header-v2-light.svg` et `header-v2-dark.svg` sont les fichiers d'origine, non générés.

## 6. Mettre en ligne

```
git add README.md README_FR.md assets/ tools/ TEST_GUIDE.md
git commit -m "[DOCS] README - Mettre à jour le profil"
git push
```

## 7. Format des commits

Format obligatoire : `[TYPE] Scope - Description courte à l'infinitif avec majuscule`.

- Types autorisés : `[FEAT]`, `[FIX]`, `[STYLE]`, `[REFACTOR]`, `[CHORE]`, `[DOCS]`, `[TEST]`.
- Exemple : `[DOCS] README - Ajouter la présentation du profil`.
- Un commit ciblé : `git add <fichiers>` plutôt que `git add .`.
- Sujet de 72 caractères au plus.
