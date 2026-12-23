# Réglages GitHub

Ce fichier décrit les réglages du compte GitHub et de chaque dépôt créé à
partir de ce modèle. Ces réglages ne sont pas copiés par **Use this
template** : ils DOIVENT être appliqués à la main sur chaque nouveau dépôt.

## Compte (`Settings` du profil)

- **GH-001** *Emails* : cocher **Keep my email addresses private**. GitHub
  remplace le vrai courriel par une adresse masquée dans les commits faits
  depuis le site.
- **GH-002** *Emails* : cocher **Block command line pushes that expose my
  email**. GitHub refuse tout envoi contenant le vrai courriel.
- **GH-003** *SSH and GPG keys* : ajouter une clé SSH de type **Signing
  key** et cocher **Flag unsigned commits as unverified** (mode vigilant).
  Les commits non signés sont alors signalés.
- **GH-004** Une application tierce (agent d'IA, outil de CI) DOIT être
  installée avec **Only select repositories** : accès au seul dépôt utile
  (principe du moindre privilège).
- **GH-005** *Password and authentication* : activer l'authentification à
  deux facteurs avec une **clé d'accès** (*passkey*) ou une clé de sécurité
  matérielle (FIDO2), qui résistent à l'hameçonnage. Le SMS NE DEVRAIT PAS
  être le seul second facteur. Le compte du mainteneur peut modifier le
  ruleset ([GH-040](#dépôt--rules--rulesets)) : le compromettre contourne
  toutes les autres protections.
- **GH-006** Conserver les **codes de récupération** hors ligne, dans un
  lieu séparé du gestionnaire de mots de passe, et enregistrer au moins
  deux moyens d'authentification (par exemple deux clés de sécurité).
- **GH-007** Chaque trimestre, passer en revue *Settings > Applications*,
  *SSH and GPG keys* et *Personal access tokens* : révoquer ce qui ne sert
  plus. Un jeton personnel DOIT être à granularité fine (*fine-grained*),
  limité à un dépôt et avec une date d'expiration.

## Dépôt : `General`

- **GH-010** **Template repository** décoché : ce dépôt est une application,
  pas un modèle.
- **GH-011** *Features* : **Wiki** et **Projects** désactivés, la
  documentation vit dans `documentation/specs`. **Issues** activé.
- **GH-012** *Pull Requests* : seul **Allow squash merging** est coché.
  Message par défaut : **Pull request title**.
- **GH-013** *Pull Requests* : cocher **Automatically delete head
  branches** (les branches fusionnées sont supprimées).

## Dépôt : `Advanced Security`

- **GH-020** **Private vulnerability reporting** activé (voir
  [SECURITY.md](../../SECURITY.md)).
- **GH-021** **Dependabot alerts** et **Dependabot security updates**
  activés : alertes et correctifs automatiques des dépendances vulnérables.
- **GH-022** **Secret scanning** et **Push protection** activés : GitHub
  bloque un envoi contenant un secret reconnu.
- **GH-023** **Code scanning** (CodeQL) activé dès que du code applicatif
  existe.

## Dépôt : `Actions > General`

Les *Actions* sont les tâches automatiques (tests, contrôles, déploiement)
lancées par GitHub.

- **GH-030** *Actions permissions* : choisir **Allow LeCyberBreton, and
  select non-LeCyberBreton, actions and reusable workflows**, cocher
  uniquement **Allow actions created by GitHub** et laisser **Allow actions
  by Marketplace verified creators** décoché. Le champ **Allow or block
  specified actions and reusable workflows** ne contient que les actions
  tierces dont un workflow a besoin, séparées par des virgules, sur une
  seule ligne. Toute action ajoutée à ce champ DOIT aussi être ajoutée à la
  liste ci-dessous. Contenu actuel du champ, à coller tel quel :

  ```text
  ossf/scorecard-action@*, astral-sh/setup-uv@*
  ```
- **GH-031** Cocher **Require actions to be pinned to a full-length commit
  SHA** : chaque action est figée sur une version précise, qui ne peut pas
  être modifiée en douce.
- **GH-032** *Workflow permissions* (plus bas sur la même page) : choisir
  **Read repository contents and packages permissions**. Chaque workflow
  demande ensuite explicitement les droits supplémentaires dont il a besoin.
- **GH-033** Décocher **Allow GitHub Actions to create and approve pull
  requests**.
- **GH-034** *Fork pull request workflows* : exiger une approbation pour
  **All external contributors**.

## Dépôt : `Rules > Rulesets`

Un *ruleset* protège une branche contre les modifications dangereuses.

- **GH-040** Créer un ruleset nommé `Main`, ciblant la branche par défaut
  (*Target branches* : **Include default branch**). Son *Enforcement
  status* DOIT être **Active** : en *Disabled*, aucune règle ne s'applique.
- **GH-041** Cocher **Restrict deletions** et **Block force pushes**.
- **GH-042** Cocher **Require a pull request before merging**, méthode de
  fusion autorisée : **Squash**. Nombre d'approbations : 0 tant que le
  mainteneur est seul (GitHub interdit d'approuver sa propre PR).
- **GH-043** Cocher **Require signed commits** et **Require linear
  history**. Chaque commit d'une PR doit alors être signé, y compris ceux
  préparés par un agent : le mainteneur les re-signe avant la fusion
  ([COM-012](6_commits.md#signature)).
- **GH-044** Cocher **Require status checks to pass** pour bloquer la
  fusion tant qu'un contrôle automatique est rouge
  (voir [les contrôles](11_controles.md#ci)).
- **GH-045** *Bypass list* : vide.

### Ajouter les contrôles obligatoires (GH-044)

Un contrôle n'apparaît dans la liste qu'après avoir tourné au moins une
fois : ouvrir d'abord une première PR.

1. *Settings > Rules > Rulesets*, puis cliquer sur le ruleset `Main`.
2. Dans *Rules*, cocher **Require status checks to pass**.
3. Cliquer sur **+ Add checks**, rechercher puis sélectionner :
   `privacy / files`, `privacy / commits`, `privacy / pull request text`,
   `docs / check`, `workflows / lint`, `dependency review` et `checks`. Source : **GitHub Actions**.
4. Laisser décochée **Require branches to be up to date before merging** :
   inutile pour un mainteneur seul.
5. Cliquer sur **Save changes**.

Tout nouveau contrôle obligatoire ajouté à la CI DOIT être ajouté à cette
liste et à [11_controles.md](11_controles.md#ci).

## Dépôt : `Environments` et secrets

- **GH-050** Créer deux environnements. Leur champ *Deployment branches and
  tags* est réglé sur **Selected branches and tags**, avec une seule règle :
  - `preproduction` : type **Branch**, motif `main` ;
  - `production` : type **Tag**, motif `v*`. Une version ne part en
    production que par une étiquette posée sur un commit de `main`
    ([DEP-020](8_deploiement.md#déploiement-automatique)).
- **GH-051** Les secrets de déploiement (jeton d'API et identifiant de
  compte de l'hébergeur) DOIVENT être enregistrés comme secrets de chacun
  de ces environnements, jamais dans le code
  (voir [CONF-012](2_confidentialite.md#secrets-et-identifiants-techniques)).
- **GH-052** Le jeton d'API de l'hébergeur DOIT avoir les permissions minimales
  nécessaires au déploiement.

## Dépôt : autres réglages

- **GH-060** *Pages* désactivé sauf besoin explicite.
- **GH-061** *Webhooks* et *Deploy keys* : aucun, sauf besoin documenté.
- **GH-062** *Collaborators* : uniquement le mainteneur.
## Vérification des réglages

À faire après la création du dépôt, puis à chaque changement de réglage.

- **GH-070** *Settings > Rules > Rulesets* : le ruleset `Main` affiche
  **Active** ([GH-040](#dépôt--rules--rulesets)).
- **GH-071** *Settings > Advanced Security* : pour chaque option de GH-020
  à GH-022, le bouton affiché est **Disable** (l'option est donc activée)
  et non **Enable**.
- **GH-072** *Settings > Actions > General* : les choix de GH-030 à GH-034
  sont enregistrés (un rechargement de la page les affiche toujours).
- **GH-073** Sur le poste, à chaque nouveau clone : identité Git et
  signature ([COM-001 et COM-010](6_commits.md)), puis activation des hooks
  ([CTL-001](11_controles.md#exigences)).
- **GH-074** Lancer `npm run github:check` : le script compare, en lecture
  seule, les réglages du dépôt à ce fichier et indique comment corriger
  chaque écart. Il utilise la commande `gh`, connectée avec un compte
  administrateur du dépôt. Les réglages du compte (GH-001 à GH-007),
  GH-023, GH-051 et GH-052 restent à vérifier à la main.
