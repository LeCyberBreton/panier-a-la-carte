# Déploiement

Ce fichier fixe les règles de mise en ligne, quel que soit l'hébergeur.
Les détails propres à une technologie sont dans les
[profils](../profils/0_index.md).

## Gratuité

- **DEP-001** Seuls les services utilisables dans leur **offre gratuite**
  PEUVENT être utilisés, sauf décision contraire écrite du projet.
- **DEP-002** Aucun moyen de paiement NE DEVRAIT être nécessaire au
  fonctionnement du projet.

## Configuration

- **DEP-010** Les fichiers de configuration versionnés NE DOIVENT contenir
  aucun identifiant de compte. Il est fourni par une variable
  d'environnement ([CONF-012](2_confidentialite.md#secrets-et-identifiants-techniques)).
- **DEP-011** Les secrets de l'application DOIVENT être enregistrés dans le
  gestionnaire de secrets de l'hébergeur, jamais dans un fichier versionné.
- **DEP-012** Les secrets locaux de développement vont dans un fichier
  ignoré par Git (`.env` ou équivalent). Une copie `.example` avec des
  valeurs fictives PEUT être versionnée.

## Déploiement automatique

- **DEP-020** Le déploiement DEVRAIT se faire depuis GitHub Actions, et
  uniquement depuis `main` : chaque fusion part dans l'environnement
  `preproduction`, et une étiquette de version `v*` posée sur un commit de
  `main` part dans l'environnement `production`
  ([GH-050 à GH-052](3_reglages_github.md#dépôt--environments-et-secrets)).
- **DEP-021** Le jeton d'API de l'hébergeur DOIT être limité aux seules
  permissions nécessaires au déploiement, sur le seul compte concerné.
- **DEP-022** Les journaux de déploiement NE DOIVENT afficher aucun
  secret ni identifiant de compte
  ([CONF-032](2_confidentialite.md#périmètre)).

## Production

- **DEP-030** Les fichiers de débogage (sourcemaps, symboles) NE DOIVENT
  PAS être publiés
  ([CONF-024](2_confidentialite.md#traces-du-poste-de-travail)).
- **DEP-031** Chaque déploiement DOIT être traçable jusqu'au commit de
  `main` qui l'a produit.
