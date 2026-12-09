# Site unslop

Site vitrine d'Unslop : 40 pages statiques, générées sans dépendance et hébergées
sur Vercel.

## Construire

```bash
cd site
node src/build.mjs     # → site/public
node src/check.mjs     # liens morts, titres, descriptions
```

Pour prévisualiser :

```bash
python -m http.server 4173 --bind 127.0.0.1 --directory public
```

## Comment ça marche

- `src/build.mjs` charge les modules de `src/content/`, vérifie les champs
  obligatoires et écrit `public/<slug>/index.html`, `public/index.html`,
  `public/404.html`, `sitemap.xml` et `robots.txt`.
- `src/layout.mjs` porte la coquille commune : en-tête, sommaire latéral
  (extrait des `<h2>`), pied de page, palette de recherche.
- `src/content/*.mjs` contient le texte des pages, groupe par groupe. Chaque
  entrée exportée a la forme `{ slug, title, group, desc, lede, body }`.
- `src/assets/` contient la feuille de style, le script et le favicon, copiés
  tels quels dans `public/assets/`.
- `public/assets/commands.json` est une copie de `shared/commands.json` : la
  démo lit exactement le catalogue de l'application.
- La version et l'empreinte affichées dans le pied de page et sur la page
  sécurité sont lues dans `winget/manifests/a/Artleboss2/Unslop/<version>`.

Le style reprend la TUI : noir `#0b0b0c`, texte `#ededf0`, traits `#2a2a2e`,
monospace pour les libellés, aucune couleur hors niveaux de gris.

## Déployer

Le projet Vercel pointe sur ce dossier (`vercel.json` : build `node
src/build.mjs`, sortie `public`).

```bash
cd site
npx vercel deploy --prod
```

## Ajouter une page

1. Ajouter une entrée dans le module de contenu du bon groupe.
2. Si la page doit apparaître dans la navigation, l'ajouter dans le tableau
   correspondant de `src/layout.mjs` (pied de page) et dans `sitemap`.
3. `node src/build.mjs && node src/check.mjs`.
