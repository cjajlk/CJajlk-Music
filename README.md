# CJajlk Music

## Version officielle

La version officielle actuelle du site est la V2 situee dans le dossier [docs](docs).

GitHub Pages publie depuis la branche main en utilisant le dossier docs.

## Regles de travail

- Ne pas travailler sur une ancienne version racine.
- Toute evolution du site public doit cibler le contenu de [docs](docs).
- Ne pas modifier la configuration GitHub Pages sans validation explicite.

## Structure utile du depot

- [docs](docs) : site V2 publie (pages, assets, donnees, titres).
- [tools](tools) : utilitaires conserves pour generation/developpement futur.
- [.gitignore](.gitignore) : regles d'ignore git.

## Licence

© 2026 CJajlk Music - Tous droits reserves


## Catalogue public (refonte, 18 décembre 2026)

Le fichier `docs/data/songs.json` conserve les titres et chemins des médias.
`publicRelease` est nul pour un titre masqué ; pour une sortie confirmée,
il contient l'adresse individuelle YouTube Music et son ordre dans la discographie.
Le catalogue, l'accueil, la sélection d'achat et les avis utilisent cette même règle.
Un titre ne peut être proposé à l'achat que si sa sortie est confirmée, son statut
est disponible, il possède un extrait local et `purchasable` est explicitement vrai.
La demande d'achat existante par e-mail est conservée (4,99 € TTC) : Ko-fi reste un soutien distinct.

Après modification des sorties, exécuter `node tools/generate-track-pages.js` :
les fiches masquées sont remplacées par une page neutre noindex et retirées du sitemap.
Les médias ne sont pas supprimés. Le dépôt et GitHub Pages étant publics,
masquer un titre ne constitue pas un contrôle d'accès aux fichiers directs.
