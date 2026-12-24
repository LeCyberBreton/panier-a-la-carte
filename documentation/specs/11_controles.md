# Contrôles automatisés

Ce fichier décrit les contrôles qui font respecter les specs sans compter
sur la vigilance humaine. Ils sont rangés dans `test/` et `scripts/`, et
s'exécutent à deux moments : sur le poste, avant chaque
commit, et dans GitHub Actions, avant chaque fusion.

## Outils

| Fichier | Rôle |
| --- | --- |
| `test/privacy/rules.mjs` | Règles partagées : motifs interdits et valeurs autorisées |
| `test/privacy/scan.mjs` | Analyse le contenu et le nom des fichiers suivis par Git |
| `test/privacy/check-commits.mjs` | Vérifie l'auteur, le committer, la date, le format et le contenu des messages |
| `test/privacy/check-text.mjs` | Vérifie le format et le contenu d'un message de commit, ou du titre et de la description d'une PR |
| `test/privacy/privacy.test.mjs` | Teste les règles elles-mêmes avec de faux exemples |
| `test/docs/docs.mjs` | Règles de la documentation : liens, ancres, identifiants, index |
| `test/docs/check-docs.mjs` | Applique ces règles à tous les fichiers suivis |
| `test/docs/docs.test.mjs` | Teste les règles de la documentation avec de faux fichiers |
| `.github/workflows/workflows.yml` | Lance `actionlint` et `zizmor` sur les workflows (CI seulement) |
| `.github/tools/` | Versions épinglées de ces deux outils (`go.mod`, `go.sum`, `Dockerfile`) |
| `test/github/settings.mjs` | Réglages GitHub attendus ; listes lues dans [la spec](3_reglages_github.md) |
| `test/github/check-settings.mjs` | Compare un dépôt réel à ces réglages, en lecture seule |
| `test/github/settings.test.mjs` | Teste ces règles avec un dépôt fictif |
| `scripts/` | Contrôles propres à l'application, en Python : historique, catalogue, longueur des fichiers, thème, licences, poids, versions |
| `.pre-commit-config.yaml` | Contrôles de l'application lancés avant chaque commit et chaque envoi, dont `gitleaks` (recherche de secrets) |

Les contrôles de `test/` n'utilisent que Node.js, sans dépendance externe.
Ceux de l'application demandent aussi Python et les paquets du projet,
installés par `uv sync --locked` et `npm ci`.

## Correspondance avec les exigences

| Exigence | Ce qui est détecté |
| --- | --- |
| [CONF-001](2_confidentialite.md#identité-et-historique-git), CONF-005 | Auteur ou committer autre que le mainteneur, GitHub ou le robot Dependabot |
| CONF-002 | Nom d'outil ou d'éditeur d'IA, trailer de co-auteur, mention « generated » |
| CONF-003 | Date de commit hors UTC (avertissement seulement) ; les commits de fusion créés par GitHub ne sont pas contrôlés par `check-commits.mjs` |
| CONF-010 | Bloc de clé privée, jeton au format connu, fichier de clé |
| CONF-011 | Fichier `.env` réel (et `.dev.vars` du profil Cloudflare) |
| CONF-012 | Identifiant hexadécimal de 32 caractères, `account_id` dans Wrangler |
| CONF-020 | Chemin absolu `/home/…`, `/Users/…`, `C:\Users\…` |
| CONF-021 | Adresse IPv4 ou IPv6 hors plages de documentation (`127.0.0.1` et `0.0.0.0` permises ; les formes IPv6 commençant par `::` ne sont pas analysées) |
| CONF-022 | `.DS_Store`, `Thumbs.db`, fichiers `*.local.*` |
| CONF-023 | Métadonnées EXIF dans les images JPEG et PNG |
| CONF-025 | Caractère Unicode invisible ou de direction (espace de largeur nulle, contrôles bidirectionnels, caractères « étiquette ») |
| CONF-031 | Fichier dont le nom contient un nom d'outil d'IA |
| CONF-032 | Adresse `*.workers.dev` sans le pseudonyme |
| CONF-041 | Courriel hors domaines réservés et adresse masquée |
| CONF-043 | Numéro de téléphone au format réel |
| [COM-020](6_commits.md#format-des-messages) à COM-022 | Première ligne d'un message de commit ou d'un titre de PR : format `type: description`, type autorisé, 72 caractères au plus |
| [DOC-001](1_introduction.md#exigences), DOC-002 | Identifiant d'exigence cité mais jamais défini, ou défini deux fois |
| DOC-004 | Spec ou profil de plus de 200 lignes |
| DOC-007 | Lien relatif vers un fichier ou une ancre qui n'existe pas |
| CTL-009 | Filtre `paths` ou `branches-ignore` sur `pull_request` dans un workflow |
| DOC-008, DOC-009 | Spec mal nommée, ou absente de son index |
| [COM-010](6_commits.md#signature) | Signature SSH non configurée (avertissement du `pre-commit` seulement) |

Les noms d'outils interdits sont stockés en base64 (un simple encodage
réversible) dans `rules.mjs`, pour que le fichier de règles ne contienne
pas lui-même les mots qu'il interdit.

## Exigences

- **CTL-001** Chaque contributeur DOIT activer les hooks locaux une fois
  par clone :

  ```sh
  npm run hooks:install
  ```

  Un *hook* est un script que Git lance automatiquement : `pre-commit`
  vérifie l'identité Git, la configuration de la signature et les fichiers
  ajoutés, `commit-msg` vérifie le format et le contenu du message,
  `pre-push` vérifie l'identité des commits et des étiquettes. Chacun lance
  ensuite l'outil pre-commit, qui exécute les contrôles de l'application.
  La commande `pre-commit install` n'est pas utilisée : elle refuse un dépôt
  qui définit `core.hooksPath`.
- **CTL-002** Les contrôles CI ci-dessous DOIVENT être obligatoires avant
  fusion ([GH-044](3_reglages_github.md#dépôt--rules--rulesets)).
- **CTL-003** Toute nouvelle règle DOIT être ajoutée à `rules.mjs` avec au
  moins un faux exemple refusé et un exemple autorisé dans
  `privacy.test.mjs`.
- **CTL-004** Les faux exemples des tests DOIVENT être construits par
  concaténation, pour que le fichier de test passe lui-même l'analyse.
- **CTL-005** Seuls `LICENSE` et `package-lock.json` sont exclus de
  l'analyse du contenu. Toute nouvelle exclusion DOIT être justifiée ici.
- **CTL-006** Chaque refus DOIT indiquer, en plus de l'exigence en cause,
  comment le corriger (champ `fix` des règles, avec un test qui l'impose) :
  le message s'adresse autant à un humain qu'à un agent.
- **CTL-007** `npm run check` DOIT lancer l'ensemble des contrôles de
  `test/`. Tout nouveau contrôle de ce dossier y est ajouté. Les contrôles et
  les tests de l'application ont leurs propres commandes
  ([AGENTS.md](../../AGENTS.md)) et tournent tous dans le contrôle `checks`.
- **CTL-008** Les contrôles écrits dans un autre langage que Node.js
  (`actionlint` en Go, `zizmor` en Rust) ne tournent qu'en CI, pour ne pas
  imposer leur installation. Leurs versions sont épinglées dans
  `.github/tools` : `go.mod` et `go.sum` pour `actionlint`, un
  `Dockerfile` avec l'empreinte de l'image pour `zizmor`. Dependabot les
  met à jour par PR ([CHA-010](9_dependances.md#mises-à-jour)). `zizmor`
  demande la syntaxe `$/` pour les workflows du dépôt, qu'`actionlint` 1.7.12
  ne connaît pas : `.github/actionlint.yaml` ignore ce seul message, jusqu'à
  ce qu'`actionlint` l'accepte.
- **CTL-009** Un workflow dont le contrôle est obligatoire
  (CTL-002) NE DOIT PAS avoir de filtre
  `paths` ni `branches-ignore` sur `pull_request` : un contrôle qui ne
  s'exécute pas reste « en attente » et bloque la PR.
- **CTL-010** `npm run github:check` reste en dehors de `npm run check` et
  de la CI : il demande le réseau et un accès administrateur, qu'aucun
  workflow NE DOIT recevoir sous forme de secret pour cela
  ([GH-074](3_reglages_github.md#vérification-des-réglages)).

## CI

| Contrôle | Déclencheur | Vérifie |
| --- | --- | --- |
| `privacy / files` | PR et `main` | Tests des règles et analyse de tous les fichiers |
| `privacy / commits` | PR encore ouverte | Chaque commit de la PR |
| `privacy / pull request text` | PR ouverte ou modifiée | Titre et description de la PR ([PR-013](7_pull_requests.md#contenu-dune-pr)) |
| `docs / check` | PR et `main` | Tests des règles de documentation et de réglages, analyse de la documentation |
| `workflows / lint` | PR et `main` | Syntaxe (`actionlint`) et sécurité (`zizmor`) des workflows ([CHA-023](9_dependances.md#actions-github)) |
| `dependency review` | PR | Dépendances vulnérables ajoutées ([CHA-011](9_dependances.md#mises-à-jour)) |
| `checks` | PR, et avant chaque déploiement | Contrôles et tests de l'application, historique Git, construction |
| `scorecard analysis` (facultatif) | Chaque semaine, `main`, changement de règle de branche | Note OpenSSF Scorecard des pratiques de sécurité ([CHA-030](9_dependances.md#évaluation)) |

Les contrôles marqués facultatifs ne sont pas dans la liste de
[GH-044](3_reglages_github.md#ajouter-les-contrôles-obligatoires-gh-044) :
ils ne bloquent pas la fusion.

Le contrôle de la description se relance dès qu'elle est modifiée : il
suffit de corriger le texte pour débloquer la PR.

## Commandes utiles

```sh
npm run check          # lance tous les contrôles ci-dessous
npm run test:privacy   # teste les règles de confidentialité
npm run privacy:scan   # analyse tous les fichiers suivis
npm run test:docs      # teste les règles de la documentation
npm run docs:check     # vérifie liens, ancres et identifiants
npm run test:github    # teste les règles de réglages GitHub
npm run github:check   # compare les réglages du dépôt réel (réseau, `gh`)
```

Pour lancer les contrôles de workflows sur le poste, avec les versions de
`.github/tools` :

```sh
uvx zizmor@<version du Dockerfile> --persona pedantic .github/workflows
go -C .github/tools build -o <dossier>/actionlint github.com/rhysd/actionlint/cmd/actionlint
<dossier>/actionlint   # à lancer depuis la racine du dépôt
```

## Limites

Ces contrôles ne détectent pas tout : un vrai prénom, un vrai magasin ou
une adresse postale ne sont pas reconnaissables par un motif. La langue des
messages de commit (COM-020) n'est pas vérifiée non plus. Ce qu'on écrit dans la consigne d'un agent, ou ce que son éditeur
conserve, échappe aussi aux contrôles ([IA-040 à IA-043](10_agents_ia.md#données-confiées-à-lagent)). La relecture
de chaque PR reste nécessaire, ainsi que le *secret scanning* de GitHub
([GH-022](3_reglages_github.md#dépôt--advanced-security)).
