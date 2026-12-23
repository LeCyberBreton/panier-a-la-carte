# Pull requests

Une **pull request** (PR) est une demande de fusion d'une branche dans
`main`. Elle permet de relire et de tester une modification avant qu'elle
n'entre dans la branche principale.

## Branches

- **PR-001** Toute modification de `main` DOIT passer par une PR
  ([GH-042](3_reglages_github.md#dépôt--rules--rulesets)).
- **PR-002** Les branches DEVRAIENT être nommées `type/sujet-court`, par
  exemple `feat/formulaire-contact` ou `docs/phase-2-specs`.
- **PR-003** Un nom de branche NE DOIT contenir aucune donnée personnelle
  ([CONF-004](2_confidentialite.md#identité-et-historique-git)).

## Contenu d'une PR

- **PR-010** Le titre DOIT suivre le format des commits
  ([COM-020](6_commits.md#format-des-messages)), car il devient le message
  du commit fusionné. Le contrôle `privacy / pull request text` le vérifie.
- **PR-011** La description DOIT expliquer quoi et pourquoi, et lister les
  exigences des specs concernées.
  Le modèle `.github/PULL_REQUEST_TEMPLATE.md` est proposé automatiquement.
- **PR-012** Une PR DEVRAIT rester petite et traiter un seul sujet.
- **PR-013** La description NE DOIT contenir ni journal brut, ni capture
  d'écran non nettoyée, ni signature d'outil ou d'assistant d'IA.

## Avant la fusion

- **PR-020** Tous les contrôles automatiques DOIVENT être au vert.
- **PR-021** Une modification de règle DOIT mettre à jour, dans la même PR,
  la spec et le contrôle associé ([DOC-003](1_introduction.md#exigences)).
- **PR-022** La fusion se fait uniquement en **Squash and merge**
  ([GH-012](3_reglages_github.md#dépôt--general)).
- **PR-023** Le relecteur DEVRAIT vérifier, en plus des contrôles
  automatiques : les modifications de tests (aucun test affaibli,
  [IA-024](10_agents_ia.md#production-de-contenu)), la justification de
  chaque nouvelle dépendance ([CHA-001 et CHA-006](9_dependances.md#bibliothèques)),
  la cohérence avec la spec de la fonctionnalité, y compris ses sections
  « Données personnelles » et « Cas d'abus » ([FON-009 et FON-010](13_specifier_une_fonctionnalite.md#exigences)),
  et la taille de la PR (PR-012). Le modèle de PR reprend ces points.

## Après la fusion

- **PR-030** La branche est supprimée automatiquement
  ([GH-013](3_reglages_github.md#dépôt--general)).
