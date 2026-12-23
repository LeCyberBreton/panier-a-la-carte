# Commits

Ce fichier décrit comment écrire, signer et vérifier les commits.
Un **commit** est un enregistrement d'une modification dans l'historique
Git.

## Identité

- **COM-001** L'identité Git DOIT être configurée ainsi dans chaque clone :

  ```sh
  git config user.name "LeCyberBreton"
  git config user.email "<id>+LeCyberBreton@users.noreply.github.com"
  ```

  L'adresse exacte, avec son numéro `<id>`, est affichée dans
  *Settings > Emails* sur GitHub.
- **COM-002** Les règles d'identité et de contenu des commits sont celles
  de [CONF-001 à CONF-004](2_confidentialite.md#identité-et-historique-git).

## Signature

Signer un commit prouve qu'il vient bien de son auteur. GitHub affiche
alors le badge **Verified**.

- **COM-010** Les commits créés sur le poste DEVRAIENT être signés avec une
  clé SSH. Si aucune clé n'existe, la créer avec le pseudonyme comme
  commentaire (par défaut, le commentaire contient le nom du poste) :

  ```sh
  ssh-keygen -t ed25519 -C "LeCyberBreton"
  ```

  Puis configurer Git :

  ```sh
  git config gpg.format ssh
  git config user.signingkey ~/.ssh/id_ed25519.pub
  git config commit.gpgsign true
  ```

  La clé publique est ensuite ajoutée sur GitHub comme **Signing key**
  ([GH-003](3_reglages_github.md#compte-settings-du-profil)). Le hook
  `pre-commit` avertit si l'une de ces trois valeurs manque. Sans
  `gpg.format ssh`, Git essaie de signer avec GPG et échoue
  (`error: gpg failed to sign the data`), y compris pendant une
  re-signature (COM-012).
- **COM-011** Chaque commit d'une PR DOIT être signé : le ruleset bloque la
  fusion sinon ([GH-043](3_reglages_github.md#dépôt--rules--rulesets)).
  Les fusions *Squash and merge* sont signées par GitHub.
- **COM-012** Les commits qu'un agent ou un outil ne peut pas signer DOIVENT
  être re-signés par le mainteneur avant la fusion, depuis un poste où sa
  clé est configurée :

  ```sh
  git fetch origin
  git switch <branche-de-la-pr>
  TZ=UTC git rebase origin/main --exec "git commit --amend --no-edit -S"
  git push --force-with-lease
  ```

  `--exec` recrée chaque commit avec la signature du mainteneur, et
  `--force-with-lease` remplace la branche en ligne sans écraser un ajout
  inattendu. Vérifier ensuite, dans l'onglet *Commits* de la PR, que chaque
  commit affiche **Verified** avant le *Squash and merge*.
- **COM-013** Après une re-signature, l'agent DOIT repartir de la branche en
  ligne (`git fetch` puis `git reset --hard origin/<branche>`) avant tout
  nouveau commit.
- **COM-014** Pour vérifier les signatures sur le poste avant de pousser,
  le mainteneur DEVRAIT déclarer sa clé comme signataire autorisé :

  ```sh
  echo "$(git config user.email) $(cat ~/.ssh/id_ed25519.pub)" >> ~/.ssh/allowed_signers
  git config gpg.ssh.allowedSignersFile ~/.ssh/allowed_signers
  git log --show-signature -1
  ```

  Ces commandes se lancent dans un shell POSIX (Git Bash sous Windows) :
  Windows PowerShell 5.1 écrit avec `>>` un fichier UTF-16 que Git refuse
  (`allowed_signers:1: invalid line`). Une signature valide affiche
  `Good "git" signature for <adresse>`. Ce fichier reste sur le poste : il
  n'est jamais versionné.

## Format des messages

- **COM-020** Les messages DOIVENT être en anglais et suivre
  [Conventional Commits](https://www.conventionalcommits.org/fr/v1.0.0/) :
  `type: description courte`, avec une portée facultative
  (`fix(api): ...`). Le contrôle vérifie le format, pas la langue.
- **COM-021** Types autorisés : `feat`, `fix`, `docs`, `chore`, `refactor`,
  `test`, `ci`, `build`, `perf`, `security`.
- **COM-022** La première ligne NE DOIT PAS dépasser 72 caractères.
- **COM-023** Un commit DEVRAIT traiter un seul sujet.
- **COM-024** Les commits et la PR de `dependabot[bot]` sont dispensés de
  la limite de COM-022 : leurs titres sont générés et dépassent souvent 72
  caractères. Le format et les types (COM-020, COM-021) s'appliquent.
  Les messages écrits par Git lui-même (`Merge ...`, `Revert "..."`) et,
  sur le poste seulement, les `fixup!` sont acceptés.

## Date

- **COM-030** Pour les commits faits en ligne de commande, définir le fuseau
  UTC ([CONF-003](2_confidentialite.md#identité-et-historique-git)) :

  ```sh
  export TZ=UTC
  ```

## Contrôles

Voir [les contrôles](11_controles.md) : hooks locaux `pre-commit` et
`commit-msg`, puis vérification de chaque commit et du titre de la pull
request en CI ([PR-010](7_pull_requests.md#contenu-dune-pr)).
