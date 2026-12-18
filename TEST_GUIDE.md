# Guide de test et de mise en ligne du README

Ce dépôt est le dépôt de profil `MaitrePoisson/maitrepoisson` : son `README.md` s'affiche en haut de la page https://github.com/MaitrePoisson une fois le dépôt **public** et poussé sur la branche principale. Il n'y a rien à lancer ni à installer pour le lire.

## 1. Prévisualiser le README

- **Dans VS Code** : ouvrir `README.md`, puis `Ctrl+Maj+V` (aperçu Markdown) ou `Ctrl+K V` (aperçu à côté). L'aperçu ne reproduit pas tout à fait GitHub : les cartes de statistiques et les icônes sont des images distantes (il faut Internet) et le thème de l'aperçu suit celui de VS Code.
- **Sur GitHub (référence)** : après un `git push`, ouvrir https://github.com/MaitrePoisson. C'est le seul rendu qui fait foi.

## 2. Vérifier le rendu clair et sombre sur GitHub

GitHub › Settings › Appearance › Theme mode : tester **Light default** puis **Dark default**.

À contrôler dans chacun des deux thèmes :

1. L'en-tête et les boutons (YouTube, GitHub, e-mail, LinkedIn, portfolio) sont lisibles, sans fond blanc ou noir qui jure.
2. Les icônes de la Stack sont visibles (aucune icône noire sur fond sombre).
3. Les trois cartes de statistiques sont en français, lisibles et du bon thème (claire ou sombre selon le thème choisi). Elles se chargent depuis des services tiers : en cas de carte vide ou d'erreur, recharger la page après quelques secondes.
4. La barre de liens remonte bien vers les cinq sections (À propos, Projets, Stack, Statistiques GitHub, Contact & liens).
5. Le tableau des projets s'affiche sans colonne écrasée, et chaque lien de projet ouvre le bon dépôt.

## 3. Emplacements à compléter

Aucune donnée personnelle n'a été inventée : elles sont balisées `<À COMPLÉTER : …>`. Pour les lister :

```
grep -n "À COMPLÉTER" README.md
```

Il y en a 12 : nom de famille, métier ou poste, parcours, projet en cours, centres d'intérêt hors code, descriptions de SyncMod, Realms-Res-Publica, Pocket-Everything et notepro-bts, puis e-mail, LinkedIn et portfolio. Remplacer chaque balise (chevrons compris) par le texte réel. Les boutons E-mail, LinkedIn et Portfolio pointent sur `#` : remplacer leur `href` par `mailto:…` ou l'URL réelle en même temps que la ligne de pied de page, puis supprimer cette ligne d'emplacements.

Contrôle automatique (tant que l'atelier `.athanor/` est présent) : `bash .athanor/check.sh quick` signale les balises restantes et les liens ou images cassés. Aucune balise ne doit rester avant la mise en ligne.

## 4. Mettre en ligne

```
git add README.md
git commit -m "[DOCS] README - Compléter les informations personnelles"
git push
```

## 5. Format des commits

Format obligatoire : `[TYPE] Scope - Description courte à l'infinitif avec majuscule`.

- Types autorisés : `[FEAT]`, `[FIX]`, `[STYLE]`, `[REFACTOR]`, `[CHORE]`, `[DOCS]`, `[TEST]`.
- Exemple : `[DOCS] README - Ajouter la présentation du profil`.
- Un commit ciblé : `git add <fichiers>` plutôt que `git add .`.
- Sujet de 72 caractères au plus.

## 6. Régénérer les boutons

Les boutons SVG de `assets/btn-*.svg` sont produits par `node tools/gen-buttons.mjs` (Node seul, sans dépendance) ; l'option `--check` vérifie qu'ils sont à jour.
