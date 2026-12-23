# Sécurité applicative

Ce fichier fixe les exigences de sécurité du code. Il s'appuie sur
l'**OWASP ASVS** (*Application Security Verification Standard*), un
référentiel qui liste ce qu'une application doit vérifier pour être sûre.

## Niveau visé

- **SEC-001** Toute application issue de ce modèle DOIT viser au minimum le
  **niveau 1** de l'ASVS 5.0, et le **niveau 2** si elle traite des
  données personnelles.
- **SEC-002** Une exigence ASVS non applicable DEVRAIT être signalée comme
  telle dans la spec du projet, avec la raison.

## Entrées et sorties

- **SEC-010** Toute donnée reçue (corps de requête, paramètres, en-têtes)
  DOIT être validée par un schéma explicite avant usage. Ce qui n'est pas
  prévu par le schéma est rejeté.
- **SEC-011** Les requêtes en base de données DOIVENT être paramétrées.
  Construire une requête SQL par concaténation de texte est interdit.
- **SEC-012** Tout contenu affiché dans une page DOIT être échappé selon
  son contexte (HTML, attribut, URL, JavaScript).

## Authentification et sessions

- **SEC-020** Les mots de passe, s'il y en a, DOIVENT être hachés avec un
  algorithme dédié (Argon2id, scrypt ou PBKDF2), jamais chiffrés ni stockés
  en clair.
- **SEC-021** Les cookies de session DOIVENT porter les attributs `Secure`,
  `HttpOnly` et `SameSite=Lax` ou `Strict`.
- **SEC-022** Les jetons DOIVENT être générés par le générateur
  cryptographique du langage (par exemple `crypto.getRandomValues` en
  JavaScript, le module `secrets` en Python), jamais par un générateur
  aléatoire ordinaire.
- **SEC-023** Un mot de passe est accepté sur sa longueur, sans règle de
  composition imposée (majuscule, symbole). Les mots de passe connus pour
  avoir fuité sont refusés, et le collage est permis (gestionnaires de mots
  de passe).
- **SEC-024** Un compte qui peut modifier les données d'autres personnes ou
  la configuration DOIT être protégé par un second facteur. Une clé d'accès
  (*passkey*) est préférable au SMS.
- **SEC-025** Une session DOIT expirer après une durée d'inactivité et une
  durée maximale, et être invalidée à la déconnexion et au changement de
  mot de passe.
- **SEC-026** Un jeton signé autoportant (JWT) DOIT être vérifié sur son
  algorithme (fixé côté serveur, jamais lu dans le jeton), sa signature, son
  expiration et son destinataire.

## En-têtes HTTP

- **SEC-030** Chaque réponse DOIT envoyer une politique de sécurité du
  contenu (`Content-Security-Policy`) restrictive.
- **SEC-031** Chaque réponse DOIT envoyer `Strict-Transport-Security`,
  `X-Content-Type-Options: nosniff`, `Referrer-Policy` et
  `Permissions-Policy`.
- **SEC-032** Le partage entre origines (CORS) DOIT lister explicitement
  les origines autorisées. Le joker `*` est interdit sur une route
  authentifiée.

## Erreurs et journaux

- **SEC-040** Les erreurs internes DOIVENT être journalisées côté serveur
  et renvoyer un message générique à l'utilisateur
  (voir [CONF-051 et CONF-052](2_confidentialite.md#application-et-exécution)).
- **SEC-041** Une erreur ou une exception inattendue DOIT refuser l'action
  (échec fermé), jamais l'autoriser. Les ressources ouvertes sont
  libérées, et l'état de la donnée reste cohérent (opération complète ou
  annulée).

## Secrets

- **SEC-050** Les secrets DOIVENT être fournis par l'environnement
  d'exécution (secrets de l'hébergeur, secrets GitHub), jamais par le code
  (voir [CONF-010](2_confidentialite.md#secrets-et-identifiants-techniques)).

## Contrôle d'accès

Le contrôle d'accès décide qui peut faire quoi : c'est la première
catégorie de l'OWASP Top 10 2025.

- **SEC-060** Chaque requête DOIT être autorisée côté serveur, quelle que
  soit l'interface qui l'envoie. Le refus est le comportement par défaut :
  ce qui n'est pas explicitement permis est interdit.
- **SEC-061** L'accès à une ressource DOIT vérifier que l'utilisateur en est
  propriétaire ou y a droit, pas seulement qu'il est connecté. Un
  identifiant modifié dans l'adresse ne donne jamais accès à la ressource
  d'une autre personne (réponse 404).
- **SEC-062** Chaque rôle reçoit les droits minimaux (moindre privilège), et
  les actions d'administration sont séparées des usages courants.
- **SEC-063** Chaque règle de SEC-060 à SEC-062 DEVRAIT avoir un test
  automatisé avec deux utilisateurs fictifs (`Martin` et `Jean`) : l'un ne
  doit rien pouvoir lire ni modifier chez l'autre.

## Cryptographie et transport

- **SEC-070** Seuls les algorithmes et bibliothèques standards PEUVENT être
  utilisés. Aucun algorithme maison, ni MD5 ou SHA-1 pour protéger une
  donnée.
- **SEC-071** Le transport DOIT utiliser TLS 1.2 au minimum (TLS 1.3 de
  préférence). Le HTTP en clair est redirigé vers HTTPS, sans page servie.
- **SEC-072** Les données personnelles sensibles (au sens de l'article 9 du
  RGPD) DOIVENT être chiffrées au repos, avec des clés distinctes des
  données et gérées par l'hébergeur ou un coffre de clés.
- **SEC-073** Aucune donnée sensible (jeton, identifiant de session,
  donnée personnelle) NE DOIT figurer dans une adresse (URL) : elle serait
  conservée par les journaux et l'historique du navigateur.

## Abus et requêtes

- **SEC-080** Les routes d'authentification, de création de compte, d'envoi
  de courriel et toute route coûteuse DOIVENT limiter le débit par compte
  et par adresse, et ralentir ou bloquer les essais répétés.
- **SEC-081** Une requête qui modifie un état DOIT être protégée contre le
  CSRF (requête forgée depuis un autre site) : jeton anti-CSRF ou cookie
  `SameSite` avec vérification de l'en-tête `Origin`. Une requête `GET` ne
  modifie jamais rien.
- **SEC-082** Un fichier téléversé DOIT être vérifié sur son contenu (pas
  seulement son nom ni son type annoncé), limité en taille, renommé avec un
  nom aléatoire, et stocké hors de ce que le serveur exécute ou publie.
- **SEC-083** Une requête sortante dont la destination dépend d'une donnée
  reçue DOIT être limitée à une liste d'hôtes autorisés (SSRF). Les
  adresses locales, privées et de métadonnées du cloud sont refusées, et les
  redirections ne sont pas suivies.

## Correspondance avec l'ASVS 5.0

Chaque chapitre de l'ASVS 5.0 est rattaché à des exigences du modèle. Une
mention « à préciser » signale un sujet que la spec du projet DOIT traiter
quand il s'applique (SEC-002).

| Chapitre ASVS | Exigences |
| --- | --- |
| V1 Encodage et assainissement | SEC-011, SEC-012 |
| V2 Validation et logique métier | SEC-010, SEC-080 |
| V3 Sécurité du navigateur | SEC-030 à SEC-032, SEC-081, CONF-054 |
| V4 API et services web | SEC-010, SEC-032, SEC-080 |
| V5 Gestion des fichiers | SEC-082 |
| V6 Authentification | SEC-020, SEC-023, SEC-024 |
| V7 Gestion des sessions | SEC-021, SEC-022, SEC-025 |
| V8 Autorisation | SEC-060 à SEC-063 |
| V9 Jetons autoportants | SEC-026 |
| V10 OAuth et OIDC | à préciser par le projet |
| V11 Cryptographie | SEC-022, SEC-070, SEC-072 |
| V12 Communication sécurisée | SEC-031, SEC-071, SEC-073 |
| V13 Configuration | SEC-050, SEC-083, [DEP-011](8_deploiement.md#configuration) |
| V14 Protection des données | [RGPD](5_donnees_personnelles.md), [DRO](19_droits_et_information.md), SEC-072 |
| V15 Code sûr et architecture | [CHA](9_dependances.md), [spec de fonctionnalité](13_specifier_une_fonctionnalite.md), SEC-041 |
| V16 Journalisation et erreurs | SEC-040, SEC-041, CONF-051, CONF-052, [JOU](17_journalisation.md) |
| V17 WebRTC | à préciser par le projet |

## Contrôles

- Analyse statique CodeQL dans la CI ([GH-023](3_reglages_github.md#dépôt--advanced-security)).
- Tests automatisés des en-têtes HTTP sur l'application déployée.

## Références

- [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/)
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)
