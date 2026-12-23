# AGENTS.md

Instructions pour tout agent d'IA qui travaille dans ce dépôt.
Ce fichier reste court : les règles détaillées sont dans les specs.

## À lire avant d'agir

1. [Index des specs](documentation/specs/0_index.md)
2. [Règles de rédaction des specs](documentation/specs/1_introduction.md)
3. [Critères de confidentialité](documentation/specs/2_confidentialite.md)

## Règles non négociables

- Aucun secret, jeton, identifiant de compte cloud ni donnée personnelle réelle.
- Données de test : uniquement les prénoms et domaines fictifs de
  [CONF-040 et CONF-041](documentation/specs/2_confidentialite.md#données-de-test-et-exemples).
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
uv sync --locked && npm ci   # install the tools and the dependencies
npm run hooks:install        # once per clone
npm run check                # privacy, documentation and settings checks
npm run lint                 # code analysis
npm test                     # application tests
npm run build                # production build
uv run python -B -m unittest discover -s scripts   # tests of the scripts
uv run python -B scripts/check_privacy.py --all    # second privacy check
uv run python -B scripts/check_history.py          # Git history
uv run python -B scripts/check_catalogue.py        # catalogue data
uv run pre-commit run --all-files                  # format, lengths, theme
```

Une tâche est terminée quand ces contrôles passent
([IA-023](documentation/specs/10_agents_ia.md#production-de-contenu)).
Détails : [les contrôles](documentation/specs/11_controles.md). En cas
d'erreur : [le dépannage](documentation/specs/15_depannage.md).
