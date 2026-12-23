# Dépannage

Ce fichier recense les erreurs rencontrées en travaillant dans le dépôt :
signature des commits, hooks, contrôles automatiques, pull requests. Chaque
entrée donne le symptôme, la cause et la correction, avec un renvoi vers
l'exigence concernée.

## Exigences

- **DPN-001** Toute erreur fréquente ou coûteuse à diagnostiquer DEVRAIT
  être ajoutée ici, au format symptôme, cause, correction.
- **DPN-002** Un message d'erreur cité NE DOIT contenir aucun chemin du
  poste, nom, adresse ni identifiant réel
  ([CONF-004](2_confidentialite.md#identité-et-historique-git)) : le raccourcir
  ou le remplacer par un exemple fictif.
- **DPN-003** Une correction NE DOIT PAS contourner un contrôle (désactiver
  un hook, `--no-verify`). Si le contrôle se trompe, corriger sa règle avec
  un test ([CTL-003](11_controles.md#exigences)).

## Signature des commits

### `error: gpg failed to sign the data`

- **Cause** : `gpg.format` n'est pas `ssh`, donc Git essaie de signer avec
  GPG. Le hook `pre-commit` affiche aussi un avertissement.
- **Correction** : les trois commandes de
  [COM-010](6_commits.md#signature), puis relancer le commit ou la
  re-signature (COM-012).

### Commit « Unverified » sur GitHub (`unknown_key`)

- **Cause** : la clé qui a signé n'est pas enregistrée comme **Signing key**
  (une clé d'authentification ne suffit pas), ou le commit a été signé par une
  autre clé que celle du compte.
- **Correction** : comparer l'empreinte locale (`ssh-keygen -lf
  ~/.ssh/id_ed25519.pub`) à celle du compte, ajouter la clé comme *Signing
  key* ([GH-003](3_reglages_github.md#compte-settings-du-profil)), puis
  re-signer les commits signés par une autre clé
  ([COM-012](6_commits.md#signature)).

### `allowed_signers:1: invalid line`

- **Cause** : le fichier a été écrit par Windows PowerShell 5.1, en UTF-16.
- **Correction** : le recréer depuis un shell POSIX
  ([COM-014](6_commits.md#signature)).

### `gpg.ssh.allowedSignersFile needs to be configured`

- **Cause** : Git ne peut pas *vérifier* une signature sur le poste. Le
  commit, lui, est bien signé : l'erreur est sans gravité.
- **Correction** : configurer le fichier des signataires
  ([COM-014](6_commits.md#signature)).

### `! [rejected] ... (stale info)` après une re-signature

- **Cause** : `--force-with-lease` refuse d'écraser une branche dont la copie
  locale n'est pas à jour.
- **Correction** : `git fetch`, vérifier que personne n'a poussé
  d'autre commit, puis relancer le `push`.

## Hooks et contrôles locaux

### Rien n'est vérifié avant le commit

- **Cause** : les hooks ne sont pas activés dans ce clone
  (`git config core.hooksPath` ne renvoie rien).
- **Correction** : `npm run hooks:install`
  ([CTL-001](11_controles.md#exigences)).

### Le commit est refusé à cause de l'identité

- **Cause** : `user.name` ou `user.email` ne correspond pas à
  [COM-001](6_commits.md#identité).
- **Correction** : configurer l'identité. Pour des commits déjà créés avec
  une mauvaise identité : `TZ=UTC git rebase origin/main --exec "git commit
  --amend --no-edit --reset-author -S"`.

### Le commit ou le titre de PR est refusé (`COM-020`, `COM-021`, `COM-022`)

- **Cause** : la première ligne ne suit pas `type: description`, utilise un
  type non autorisé ou dépasse 72 caractères
  ([COM-020 à COM-022](6_commits.md#format-des-messages)).
- **Correction** : reformuler le message. Dernier commit :
  `git commit --amend` ; commits plus anciens : `git rebase -i` ; titre de
  PR : le modifier sur GitHub, le contrôle se relance seul.

### Un contrôle de confidentialité refuse un fichier

- **Cause** : une règle de [confidentialité](2_confidentialite.md) détecte un
  motif interdit. La dernière ligne du message indique la correction.
- **Correction** : appliquer la correction indiquée. Si c'est un faux
  positif, affiner la règle avec un test, sans la désactiver (DPN-003).

### `docs / check` signale un lien cassé vers un fichier qui existe

- **Cause** : le contrôle lit les fichiers suivis par Git. Un fichier créé
  mais pas encore ajouté (`git add`) n'existe pas pour lui.
- **Correction** : `git add` le fichier, puis relancer `npm run docs:check`.

## Pull requests et CI

### Un contrôle reste « Expected — Waiting for status to be reported »

- **Cause** : le contrôle obligatoire ne s'est pas exécuté. Le plus souvent,
  un filtre `paths` bloque le workflow
  ([CTL-009](11_controles.md#exigences)), ou le nom du contrôle diffère de
  celui du ruleset, ou le fichier du workflow est invalide.
- **Correction** : retirer le filtre, ou aligner le nom avec la liste de
  [GH-044](3_reglages_github.md#ajouter-les-contrôles-obligatoires-gh-044).

### Un contrôle est absent de la liste « Add checks » du ruleset

- **Cause** : un contrôle n'apparaît qu'après avoir tourné au moins une fois.
- **Correction** : ouvrir une PR pour le faire tourner, puis l'ajouter.

### Le push est refusé : `Repository rule violations`

- **Cause** : le ruleset de `main` refuse le push, faute de PR, de commits
  signés ou d'historique linéaire
  ([GH-042 et GH-043](3_reglages_github.md#dépôt--rules--rulesets)).
- **Correction** : pousser une branche et ouvrir une PR
  ([PR-001](7_pull_requests.md#branches)), après avoir signé les commits.

### `workflows / lint` échoue

- **Cause** : `actionlint` ou `zizmor` signale une erreur de syntaxe ou de
  sécurité dans un workflow ([CHA-023](9_dependances.md#actions-github)).
- **Correction** : lire le message du job, le reproduire sur le poste avec
  les commandes de [11_controles.md](11_controles.md#commandes-utiles), corriger
  le workflow.

### `The Cloudflare secrets are not set` alors qu'ils existent

- **Cause** : la tâche de déploiement est dans un workflow appelé par un
  autre (`workflow_call`). Sans `secrets: inherit`, que `zizmor` refuse,
  GitHub lui donne des secrets d'environnement vides, même si la tâche
  déclare `environment`.
- **Correction** : garder la tâche qui lit ces secrets directement dans le
  workflow déclenché, `deploy.yml`
  ([GH-051](3_reglages_github.md#dépôt--environments-et-secrets)).

### `warning: author date is not UTC`

- **Cause** : le commit a été créé hors du fuseau UTC
  ([CONF-003](2_confidentialite.md#identité-et-historique-git)).
- **Correction** : `export TZ=UTC` avant de committer
  ([COM-030](6_commits.md#date)).
