# Critères de confidentialité

Ce fichier liste ce qui NE DOIT JAMAIS apparaître dans le dépôt : code,
documentation, tests, historique Git, pull requests, issues et journaux
de CI ou de déploiement. Il fixe aussi les valeurs fictives à utiliser.

## Identité et historique Git

- **CONF-001** L'auteur et le committer de chaque commit DOIVENT être
  `LeCyberBreton` avec l'adresse masquée GitHub
  (`…@users.noreply.github.com`). Seule exception : le committer `GitHub`
  pour les fusions effectuées depuis l'interface web.
- **CONF-002** Les commits NE DOIVENT contenir aucun trailer de co-auteur
  (`Co-Authored-By`), aucune mention « generated with » et aucun nom
  d'outil, d'éditeur ou d'assistant d'IA. Seule exception : le nom de la
  prune reine-claude, écrit exactement ainsi.
- **CONF-003** Les dates des commits créés en ligne de commande DEVRAIENT
  être en UTC, pour ne pas révéler le fuseau horaire. Limite acceptée :
  les commits de fusion créés par GitHub (*Squash and merge*) peuvent
  porter le fuseau de l'utilisateur, et ce fuseau n'est pas contrôlé.
- **CONF-004** Les noms de branches, de tags, les messages de commit, les
  titres et descriptions de pull requests NE DOIVENT contenir aucune
  donnée personnelle ni journal brut copié-collé.
- **CONF-005** Seule exception à CONF-001 pour l'auteur : le robot
  `dependabot[bot]`, qui ouvre les PR de mise à jour des dépendances
  ([CHA-010](9_dependances.md#mises-à-jour)). Ses commits sont
  fusionnés en *Squash and merge*, donc signés par GitHub. Deux lignes exactes
  de ses messages sont acceptées, dans ses seuls commits : `Signed-off-by`,
  qu'il ajoute, et `Co-authored-by` à son propre nom, que GitHub ajoute
  pendant la fusion (exception à CONF-002).

## Secrets et identifiants techniques

- **CONF-010** Aucun secret NE DOIT être versionné : clé d'API, jeton,
  mot de passe, clé privée, certificat, URL contenant des identifiants.
- **CONF-011** Seul un fichier `.env.example` avec des valeurs fictives
  PEUT être versionné. Les fichiers `.env` réels sont ignorés par Git.
- **CONF-012** L'identifiant de compte d'un hébergeur ou fournisseur cloud
  (par exemple l'identifiant de compte Cloudflare) NE DOIT apparaître nulle
  part. Les autres identifiants de ressources (zone, base, stockage)
  DEVRAIENT être injectés par variables d'environnement ou secrets de CI.
- **CONF-013** En cas de fuite d'un secret, il DOIT d'abord être révoqué.
  Réécrire l'historique Git ne suffit pas : une copie a pu être faite.

## Traces du poste de travail

- **CONF-020** Aucun chemin absolu du poste (`/home/…`, `/Users/…`,
  `C:\Users\…`), nom de machine, adresse MAC ni identifiant d'appareil.
- **CONF-021** Aucune adresse IP réelle, publique ou privée. Seules
  `127.0.0.1` et `0.0.0.0` (boucle locale et adresse non spécifiée) sont
  permises. Le contrôle scanne l'IPv4 et l'IPv6 écrite avec ses premiers
  groupes (par exemple `2001:db8::1`) ; les formes qui commencent par
  `::`, dont `::1`, ne sont pas analysées.
- **CONF-022** Les fichiers système et de réglages locaux (`.DS_Store`,
  `Thumbs.db`, réglages d'éditeur ou d'outil `*.local.*`) NE DOIVENT PAS
  être versionnés.
- **CONF-023** Les images DOIVENT être débarrassées de leurs métadonnées
  (EXIF, GPS) et les documents de leur champ auteur.
- **CONF-024** Les sourcemaps NE DOIVENT PAS être publiées en production,
  car elles exposent les chemins locaux.

## Contenu invisible

- **CONF-025** Aucun caractère Unicode invisible ou qui change le sens de
  lecture NE DOIT figurer dans un fichier, un message de commit ou le texte
  d'une PR : espace de largeur nulle (U+200B), marques et contrôles de
  direction (U+200E, U+200F, U+202A à U+202E, U+2066 à U+2069), joint de mot
  et opérateurs invisibles (U+2060 à U+2064), marque d'ordre des octets
  (U+FEFF), caractères « étiquette » (U+E0000 à U+E007F) et sélecteurs de
  variation supplémentaires (U+E0100 à U+E01EF). Ils servent à cacher du code
  (attaque *Trojan Source*) ou des instructions qu'un agent d'IA lirait sans
  que le relecteur les voie ([IA-030](10_agents_ia.md#contenu-externe)). Les
  espaces insécables et fines insécables de la typographie française, ainsi
  que les liaisons des émojis (U+200C, U+200D), restent permis. Seule
  exception : dans la description d'une PR ouverte par `dependabot[bot]`, le
  contrôle remplace « @ suivi de U+200B » par « @ » avant l'analyse, car ce
  robot ajoute ce caractère pour ne notifier personne. Tout autre caractère
  invisible y reste refusé, comme cette paire dans le titre de la PR.

## Périmètre

- **CONF-030** Aucune mention des autres dépôts, projets ou organisations
  du mainteneur. Les liens vers les sites officiels des standards sont
  autorisés.
- **CONF-031** Un seul fichier d'instructions pour agents d'IA :
  [AGENTS.md](../../AGENTS.md). Aucun fichier propre à un outil.
- **CONF-032** Les adresses publiques fournies par un hébergeur (par
  exemple `*.workers.dev`), visibles dans les journaux de déploiement ou la
  documentation, NE DOIVENT contenir que le pseudonyme `LeCyberBreton`
  comme identifiant de compte.

## Données de test et exemples

- **CONF-040** Prénoms fictifs : uniquement `Martin`, `Jean`, `Alex`,
  `Alexis`, `Sam`, `Lou`, `Lee` et `Kim`.
- **CONF-041** Courriels : domaines réservés `example.com`, `example.org`,
  `example.net` ou `.test` (RFC 2606), par exemple `martin@example.com`.
- **CONF-042** Adresses IP : plages de documentation `192.0.2.0/24`,
  `198.51.100.0/24`, `203.0.113.0/24` (RFC 5737) et `2001:db8::/32`
  (RFC 3849).
- **CONF-043** Téléphones : format visiblement fictif, sans chiffre réel,
  par exemple `+33 X XX XX XX XX`.
- **CONF-044** Aucun magasin, entreprise, adresse postale ni lieu réel.
  Utiliser des noms visiblement fictifs (`Boutique Exemple`).
- **CONF-045** Moyens de paiement : uniquement les numéros de test publiés
  par le fournisseur concerné.
- **CONF-046** Jetons et clés d'exemple : valeurs visiblement fictives
  (`example-token-not-real`), jamais une valeur au format réel.

## Application et exécution

- **CONF-050** L'application DOIT collecter le minimum de données
  nécessaire et documenter leur durée de conservation.
- **CONF-051** Les journaux NE DOIVENT contenir ni donnée personnelle, ni
  adresse IP en clair, ni secret. Seule exception : les journaux de sécurité,
  aux conditions de [JOU-012](17_journalisation.md#journaux-de-sécurité)
  (adresse pseudonymisée, durée limitée, inscription au registre).
- **CONF-052** Les erreurs montrées aux utilisateurs NE DOIVENT PAS
  exposer de trace technique (stack trace).
- **CONF-053** Aucun traceur ni télémétrie tierce par défaut.
- **CONF-054** Toute ressource externe chargée par le navigateur DOIT être
  protégée par une empreinte d'intégrité (SRI).

## Contrôles

Ces exigences sont vérifiées automatiquement : voir
[les contrôles](11_controles.md).
