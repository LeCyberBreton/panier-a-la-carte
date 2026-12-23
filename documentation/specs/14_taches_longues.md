# Tâches longues

Ce fichier décrit comment garder le fil d'un travail qui s'étend sur
plusieurs sessions, notamment avec un agent d'IA : la mémoire d'une session
est limitée, un fichier versionné ne l'est pas.

## Exigences

- **TAC-001** Un travail qui dépasse une session DEVRAIT avoir une note de
  suivi dans `documentation/plans/`, nommée `sujet-court.md`. Ce dossier
  n'existe pas dans le modèle : il est créé avec la première note.
- **TAC-002** La note contient : l'objectif, les étapes faites, les étapes
  restantes, les décisions prises et les problèmes rencontrés.
- **TAC-003** L'agent relit la note au début de chaque session et la met à
  jour à la fin de chacune, avant tout autre travail.
- **TAC-004** Une note respecte
  [les critères de confidentialité](2_confidentialite.md) comme tout fichier
  du dépôt : ni journal brut, ni donnée réelle.
- **TAC-005** La note est supprimée dans la PR qui termine le travail. Ce
  qui doit durer va dans une spec, pas dans une note.
