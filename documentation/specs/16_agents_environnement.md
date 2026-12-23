# Faire travailler un agent d'IA

Ce fichier décrit comment le mainteneur confie une tâche à un agent d'IA :
l'environnement où l'agent travaille, la consigne, puis la routine de
relecture et de fusion. Les règles de fond sont dans
[l'encadrement des agents](10_agents_ia.md) ; ici, on décrit la mise en
œuvre. Un **environnement isolé** est une machine ou un conteneur
jetable, séparé du poste du mainteneur.

## Environnement

- **IAE-001** L'agent DOIT travailler dans un environnement isolé, sans
  accès au poste du mainteneur, à ses clés ni à ses secrets
  ([IA-010 et IA-011](10_agents_ia.md#accès)).
- **IAE-002** L'accès est accordé dépôt par dépôt : l'environnement ne voit
  que le dépôt de la tâche ([IA-010](10_agents_ia.md#accès)). Le jeton
  personnel du mainteneur NE DOIT JAMAIS être transmis à l'environnement :
  l'accès passe par un mécanisme limité au dépôt et révocable.
- **IAE-003** L'environnement DOIT fixer l'identité Git (adresse masquée,
  [COM-001](6_commits.md#identité)) et le fuseau `TZ=UTC`
  ([COM-030](6_commits.md#date)). L'identité DOIT aussi être définie dans
  la configuration locale du dépôt (sans `--global`) : les hooks la lisent
  là, et l'environnement peut imposer la sienne en configuration globale.
- **IAE-004** L'agent N'A AUCUNE clé de signature reconnue sur le compte du
  mainteneur. Ses commits restent donc non vérifiés, et la règle de la
  branche principale bloque la fusion
  ([COM-011](6_commits.md#signature)) tant que le mainteneur ne les a pas
  re-signés ([IA-012 et IA-013](10_agents_ia.md#accès)).

## Consigne

- **IAE-010** La consigne donne à l'agent le nom de la branche à créer,
  selon [PR-002](7_pull_requests.md#branches), et le sujet de la tâche.
- **IAE-011** La consigne demande de lire d'abord
  [AGENTS.md](../../AGENTS.md), et rappelle que la tâche s'arrête à la PR :
  l'agent ne fusionne pas ([IA-012](10_agents_ia.md#accès)).

## Routine du mainteneur

- **IAE-020** Pour chaque branche d'agent, le mainteneur DOIT, dans cet
  ordre :
  1. lire le diff en entier ;
  2. re-signer les commits et pousser avec `--force-with-lease`, avec la
     commande de [COM-012](6_commits.md#signature) ;
  3. vérifier que chaque commit affiche **Verified** ;
  4. faire « Squash and merge ».
- **IAE-021** Si l'agent doit poursuivre, il repart de la branche en ligne
  ([COM-013](6_commits.md#signature)).

## Poste du mainteneur

- **IAE-030** La clé SSH du mainteneur DOIT avoir une phrase secrète.
- **IAE-031** Si un agent est malgré tout lancé sur le poste du mainteneur
  (écart à IAE-001), cette clé NE DOIT PAS être chargée dans l'agent SSH
  (programme qui garde les clés déverrouillées en mémoire), et la commande
  `gh` NE DOIT PAS y être connectée (`gh auth logout`). Vérifier avec
  `ssh-add -l`, et décharger avec `ssh-add -D`.

## Essai d'un nouvel environnement

- **IAE-040** Tout nouvel environnement DOIT être vérifié par une tâche
  d'essai qui crée un commit sur une branche jetable. On contrôle :
  1. l'auteur : nom et adresse masquée de COM-001 ;
  2. le fuseau : `+0000` dans la date du commit ;
  3. le message : format de [COM-020](6_commits.md#format-des-messages) ;
  4. la signature : le commit apparaît comme **non vérifié** sur GitHub
     (IAE-004). S'il est vérifié, l'environnement détient une clé qu'il ne
     devrait pas avoir : arrêter et la révoquer.
- **IAE-041** La branche d'essai est supprimée après la vérification.
