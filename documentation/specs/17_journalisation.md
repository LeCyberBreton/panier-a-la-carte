# Journalisation et supervision

Ce fichier fixe ce qu'une application garde dans ses journaux, combien de
temps, et comment elle alerte en cas de problème. Un **journal** (*log*) est
l'enregistrement daté des événements d'un programme. Sans journal de
sécurité, une attaque passe inaperçue (OWASP Top 10 2025, catégorie
« journalisation et alertes insuffisantes », ASVS 5.0 chapitre V16) ; avec
des journaux trop bavards, ils deviennent eux-mêmes une fuite de données
personnelles.

## Deux sortes de journaux

- **JOU-001** Une application DOIT séparer ses **journaux techniques**
  (diagnostic des erreurs et des lenteurs) de ses **journaux de sécurité**
  (qui a fait quoi, quand, avec quel résultat).
- **JOU-002** Les journaux techniques suivent entièrement
  [CONF-051](2_confidentialite.md#application-et-exécution) : ni donnée
  personnelle, ni adresse IP, ni secret. Leur durée de conservation est
  courte : 30 jours au plus.

## Journaux de sécurité

- **JOU-010** L'application DOIT journaliser au moins : les connexions
  réussies et échouées, les déconnexions, le changement de mot de passe ou de
  second facteur, les refus d'accès (voir [la sécurité applicative](4_securite.md)),
  les actions d'administration, les changements de configuration, et
  l'accès, la création, la modification ou la suppression d'une donnée
  personnelle.
- **JOU-011** Chaque événement porte : la date en UTC, un identifiant
  d'événement, l'identifiant **pseudonyme** de la personne (jamais son
  courriel ni son nom), l'action, l'identifiant de la ressource, le
  résultat et un identifiant de requête. Il NE DOIT contenir ni mot de
  passe, ni jeton, ni corps de requête, ni donnée personnelle en clair.
- **JOU-012** *Adresse IP.* Un journal de sécurité PEUT garder l'adresse IP
  de la requête, ce qui est une exception encadrée à
  [CONF-051](2_confidentialite.md#application-et-exécution), à ces
  conditions : l'adresse est **pseudonymisée** avant l'écriture (dernier
  octet mis à zéro en IPv4, 48 premiers bits conservés en IPv6, ou condensat
  par HMAC, un code d'authentification à clé secrète, avec une clé renouvelée
  régulièrement) ; elle ne sort
  jamais des journaux de sécurité ; elle est inscrite au registre
  ([RGPD-010](5_donnees_personnelles.md#registre-et-durée-de-conservation))
  avec sa finalité (sécurité) et sa base légale. Une adresse tronquée reste
  une donnée personnelle : la pseudonymisation réduit le risque, elle ne
  supprime pas l'obligation.
- **JOU-013** Une limitation de débit des requêtes PEUT lire l'adresse
  complète pour décider, en mémoire éphémère, sans l'écrire dans un journal.
- **JOU-014** Un projet qui garde une adresse IP dans ses journaux de
  sécurité DEVRAIT reprendre l'exemple
  [`examples/journalisation/ip.mjs`](../../examples/journalisation/ip.mjs) et
  son test : la fonction transforme l'adresse avant l'écriture
  (troncature, ou HMAC avec identifiant de clé), et le test vérifie qu'aucune
  adresse en clair ne sort. Le projet fixe dans sa spec le mode choisi et le
  rythme de renouvellement de la clé. Un projet sans adresse IP dans ses
  journaux supprime le dossier `examples`.

## Conservation, accès et intégrité

- **JOU-020** Les journaux de sécurité sont conservés **6 mois** par défaut.
  Une durée plus longue, 12 mois au plus, DOIT être justifiée dans la spec
  du projet. La suppression est automatique
  ([RGPD-011](5_donnees_personnelles.md#registre-et-durée-de-conservation)).
  Ces durées suivent la recommandation de la CNIL sur la journalisation.
- **JOU-021** L'accès aux journaux est réservé aux personnes qui en ont
  besoin, et l'application elle-même ne peut qu'y écrire : elle ne les lit
  ni ne les modifie.
- **JOU-022** Les journaux servent à la sécurité et au diagnostic, jamais à
  évaluer le travail ou le comportement d'une personne. Les personnes
  concernées en sont informées avec le reste des traitements.
- **JOU-023** Les valeurs venues de l'extérieur DOIVENT être neutralisées
  avant d'être écrites (retours à la ligne, caractères de contrôle) : sinon
  une personne malveillante forge de fausses lignes de journal. Un format
  structuré (JSON, une ligne par événement) est recommandé.

## Supervision

- **JOU-030** L'application DOIT déclencher une alerte pour au moins : une
  rafale d'échecs de connexion, des refus d'accès répétés, une hausse
  anormale des erreurs serveur et une indisponibilité.
- **JOU-031** Chaque alerte a un destinataire nommé, et une procédure de
  réaction : voir la gestion des incidents du projet
  ([RGPD-050](5_donnees_personnelles.md#violation-de-données)).
- **JOU-032** Chaque alerte DEVRAIT être déclenchée une fois à blanc avant
  la mise en production, avec des données fictives.
- **JOU-033** La supervision utilise les moyens de l'offre gratuite de
  l'hébergeur ou un outil libre ([DEP-001](8_deploiement.md#gratuité)).

## Contrôles

Ces exigences se vérifient par des tests de l'application : un événement de
sécurité produit une ligne conforme à JOU-011, et aucune donnée interdite
n'apparaît dans les journaux techniques. L'exemple de JOU-014 est testé par
`npm run test:examples`. Les contrôles du modèle ne lisent pas les journaux
d'un projet ([limites](11_controles.md#limites)).

## Références

- [CNIL : recommandation sur la journalisation](https://www.cnil.fr/fr/la-cnil-publie-une-recommandation-relative-aux-mesures-de-journalisation)
- [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)
