# Profils techniques

Un **profil** complète les specs pour une technologie précise. Les specs de
[documentation/specs](../specs/0_index.md) restent valables pour tous les
projets ; un profil ne fait qu'ajouter des règles concrètes.

Un projet active seulement les profils qui le concernent, en les citant
dans son README. Les autres peuvent être supprimés du projet dérivé.

## Profils disponibles

| Fichier | Pour | Préfixe |
| --- | --- | --- |
| [node.md](node.md) | Projets JavaScript ou TypeScript (Node.js, npm) | `NODE` |
| [cloudflare_workers.md](cloudflare_workers.md) | Hébergement sur Cloudflare Workers | `CFW` |

## Ajouter un profil

1. Créer `nom_du_profil.md` en suivant
   [les règles de rédaction](../specs/1_introduction.md).
2. Ne pas répéter les specs : renvoyer vers elles par un lien.
3. L'ajouter au tableau ci-dessus.
