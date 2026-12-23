# Dépendances et chaîne d'approvisionnement

La **chaîne d'approvisionnement logicielle** regroupe tout ce qui entre
dans l'application sans être écrit par le projet : bibliothèques, outils de
build, actions GitHub. Une seule pièce compromise suffit à compromettre
l'ensemble.

## Bibliothèques

- **CHA-001** Chaque nouvelle dépendance DOIT être justifiée dans la PR qui
  l'ajoute. Moins il y a de dépendances, moins il y a de risques.
- **CHA-002** Le fichier de verrouillage du gestionnaire de paquets
  (`package-lock.json`, `poetry.lock`, `go.sum`, `Cargo.lock`...) DOIT être
  versionné : il fige les versions exactes.
- **CHA-003** L'installation en CI DOIT utiliser le fichier de
  verrouillage sans le modifier (par exemple `npm ci`).
- **CHA-004** Les scripts exécutés à l'installation des paquets DEVRAIENT
  être désactivés quand le gestionnaire le permet (par exemple
  `ignore-scripts=true` dans `.npmrc`), sauf besoin justifié.
- **CHA-005** Seul le registre public officiel PEUT être utilisé.
- **CHA-006** Avant d'ajouter une dépendance, son nom exact DOIT être
  vérifié sur le registre officiel : existence, éditeur, ancienneté et
  popularité. Un agent d'IA peut proposer un paquet qui n'existe pas, ou
  dont le nom ressemble à un vrai (*slopsquatting*) : un attaquant peut
  publier ce nom pour y mettre du code malveillant.

## Mises à jour

- **CHA-010** Dependabot DOIT être configuré pour les actions GitHub et
  pour chaque gestionnaire de paquets utilisé (fichier
  `.github/dependabot.yml`) ([GH-021](3_reglages_github.md#dépôt--advanced-security)).
- **CHA-011** La CI DOIT bloquer une PR qui ajoute une dépendance
  vulnérable connue (*dependency review*).

## Actions GitHub

- **CHA-020** Chaque action DOIT être épinglée par son SHA complet, avec la
  version en commentaire ([GH-031](3_reglages_github.md#dépôt--actions--general)).
- **CHA-021** Chaque workflow DOIT déclarer `permissions:` au plus juste.
- **CHA-022** Chaque action tierce autorisée DOIT être listée dans
  [GH-030](3_reglages_github.md#dépôt--actions--general).
- **CHA-023** Les workflows DOIVENT passer `actionlint` (syntaxe et
  expressions) et `zizmor` en profil `pedantic` (sécurité : injection par
  modèle, actions non épinglées, permissions trop larges), sans erreur ni
  avertissement ([CTL-008](11_controles.md#exigences)).
- **CHA-024** Chaque workflow DEVRAIT déclarer `concurrency` pour annuler
  les exécutions devenues inutiles d'une même PR, sans jamais annuler une
  exécution sur `main`.

## Évaluation

- **CHA-030** Le dépôt DEVRAIT être évalué par OpenSSF Scorecard, un outil
  qui note les bonnes pratiques de sécurité d'un projet open source. Le
  workflow `scorecard.yml` le lance chaque semaine ; les résultats sont
  dans l'onglet *Security > Code scanning*.
- **CHA-031** Les versions publiées DEVRAIENT viser le niveau 2 de SLSA
  (*Supply-chain Levels for Software Artifacts*) : build automatisé et
  attestation de provenance.

## Références

- [OpenSSF Scorecard](https://scorecard.dev/)
- [SLSA](https://slsa.dev/)
