# Guide de test et de mise en ligne du profil

Ce dépôt est le dépôt de profil `MaitrePoisson/maitrepoisson` : son `README.md` (anglais) s'affiche en haut de la page `github.com/MaitrePoisson` une fois le dépôt **public** et poussé sur la branche principale. `README_FR.md` en est la traduction française. Il n'y a rien à lancer ni à installer pour les lire, et plus aucun emplacement à compléter : toutes les informations sont renseignées.

Le seul lien des deux fichiers est la pastille de langue, en haut de la page (« Lire en français » dans `README.md`, « Read in English » dans `README_FR.md`). Le seul contact est le Discord `maitrepoisson`, donné en pastille et en texte copiable.

## 1. Prévisualiser

- **Dans VS Code** : ouvrir `README.md` ou `README_FR.md`, puis `Ctrl+Maj+V` (aperçu Markdown) ou `Ctrl+K V` (aperçu à côté). L'aperçu ne reproduit pas tout à fait GitHub : les cartes de statistiques et les icônes sont des images distantes (il faut Internet) et le thème de l'aperçu suit celui de VS Code.
- **Sur GitHub (référence)** : après un `git push`, ouvrir `github.com/MaitrePoisson`. C'est le seul rendu qui fait foi.

## 2. Vérifier le rendu après le push

GitHub › Settings › Appearance › Theme mode : tester **Light default** puis **Dark default**, sur la page du profil **et** sur la page du dépôt `github.com/MaitrePoisson/maitrepoisson` (affichez `README_FR.md` depuis la liste des fichiers pour la version française).

À contrôler dans chaque thème et chaque langue :

1. L'en-tête et la bannière « GitHub Statistics » / « Statistiques GitHub » sont lisibles, sans fond blanc ou noir qui jure, avec les mêmes couleurs et bords arrondis.
2. Les cinq cartes de projets (Guppy en pleine largeur, puis la grille 2×2) sont pleines : aucune cellule vide, aucun texte coupé.
3. Les icônes de la Stack, rangées par catégorie, sont visibles (aucune icône noire sur fond sombre).
4. Les cartes de statistiques et de langages sont côte à côte, la série en dessous, le compteur de vues « Views » / « Vues » s'affiche. Ces cartes viennent de services tiers : en cas de carte vide ou d'erreur, recharger la page après quelques secondes. Limites connues : en français, le libellé « Total des Commits (L'année dernière) » peut chevaucher sa valeur, et les deux cartes n'ont pas exactement la même hauteur (rendu du service).
5. La pastille Discord et la ligne « Discord: maitrepoisson » (« Discord : maitrepoisson » en français) sont présentes en bas de page.

## 3. Vérifier le bouton de langue

Le bouton est un lien relatif (`README_FR.md` / `README.md`). Sur la page d'un profil, GitHub résout les liens relatifs vers les fichiers du dépôt `maitrepoisson` (branche principale).

1. Ouvrir `github.com/MaitrePoisson` : cliquer sur « Lire en français ». Le fichier `README_FR.md` du dépôt s'ouvre, avec la pastille « Read in English » en haut.
2. Cliquer sur cette pastille : `README.md` s'ouvre. Refaire le test depuis la page du dépôt `github.com/MaitrePoisson/maitrepoisson`.
3. **Repli si la page du profil ne résout pas le lien** (page blanche ou 404) : remplacer la cible de la pastille par l'adresse absolue du fichier, par exemple `https://github.com/MaitrePoisson/maitrepoisson/blob/main/README_FR.md` (et l'équivalent dans `README_FR.md`). Ce lien devient alors externe : adapter en même temps la règle « un seul lien relatif » du lint `.athanor/scripts/lint-readme.mjs` si l'atelier est présent. Cette solution n'est pas appliquée par défaut, la demande interdisant tout lien externe.

## 4. Contrôles automatiques (atelier `.athanor/` présent)

```
bash .athanor/check.sh          # contrôle complet, doit se terminer par CHECK: PASSED
bash .athanor/check.sh quick    # lint seul, plus rapide
node .athanor/scripts/render.mjs [README.md|README_FR.md]   # captures clair/sombre dans .athanor/screenshots/
```

Ils vérifient : aucun lien hors bascule de langue, aucun emplacement ni mot interdit, images locales présentes, URL distantes qui répondent (cartes, icônes), cartes sans message d'erreur, parité des deux versions (mêmes titres, cartes, icônes, ordre), format des commits.

## 5. Régénérer les visuels

Les visuels SVG de `assets/` sont produits sans dépendance (Node seul) :

```
node tools/gen-buttons.mjs            # pastilles de langue et Discord (btn-*.svg)
node tools/gen-banners.mjs            # en-têtes anglais et bannières de statistiques (EN et FR, clair et sombre)
node tools/gen-buttons.mjs --check    # vérifie que les fichiers sont à jour
node tools/gen-banners.mjs --check
```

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
