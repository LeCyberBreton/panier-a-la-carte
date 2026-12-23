# AGENTS.md

Instructions pour tout agent d'IA qui travaille dans ce dépôt.
Ce fichier reste court : les règles détaillées sont dans les specs.

## À lire avant d'agir

1. [Index des specs](documentation/specs/0_index.md)
2. [Règles de rédaction des specs](documentation/specs/1_introduction.md)
3. [Critères de confidentialité](documentation/specs/2_confidentialite.md)

## Règles non négociables

- Aucun secret, jeton, identifiant de compte cloud ni donnée personnelle réelle.
- Données de test : prénoms `Martin` et `Jean`, domaines `example.com`,
  `example.org`, `example.net` ou `.test`.
- Aucun chemin absolu du poste, nom de machine ni adresse IP réelle.
- Commits : auteur `LeCyberBreton` avec l'adresse masquée GitHub, aucun
  trailer de co-auteur, aucune mention « generated with » ni nom d'outil d'IA.
- Aucune mention d'autres dépôts ou projets du mainteneur.
- Pas de fichier d'instructions propre à un outil : ce fichier est le seul.

## Méthode de travail

- Une branche par sujet, puis une pull request vers `main`.
- Toute nouvelle règle va dans une spec, pas ici. Ici, on ajoute seulement un lien.
- En cas de doute sur une donnée, utiliser une valeur fictive et le signaler.

## Commandes

```sh
npm run hooks:install  # once per clone
npm run check          # all checks: must pass before a task is done
```

Une tâche est terminée quand ces contrôles passent
([IA-023](documentation/specs/10_agents_ia.md#production-de-contenu)).
Détails : [les contrôles](documentation/specs/11_controles.md). En cas
d'erreur : [le dépannage](documentation/specs/15_depannage.md).
