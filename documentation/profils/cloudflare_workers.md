# Profil Cloudflare Workers

Règles complémentaires pour un projet hébergé sur **Cloudflare Workers**,
un service qui exécute du code sur les serveurs de Cloudflare sans serveur
à gérer. Elles précisent [la spec déploiement](../specs/8_deploiement.md).
Ce profil suppose aussi le [profil Node.js](node.md).

## Gratuité

- **CFW-001** Seule l'offre gratuite est utilisée (DEP-001). Les limites à
  jour sont sur
  [la page de tarifs de Workers](https://developers.cloudflare.com/workers/platform/pricing/).

## Configuration

- **CFW-010** Le fichier `wrangler.toml` (ou `wrangler.jsonc`) NE DOIT PAS
  contenir `account_id`. L'identifiant est fourni par la variable
  d'environnement `CLOUDFLARE_ACCOUNT_ID` (DEP-010). Le contrôle
  `privacy / files` le vérifie.
- **CFW-011** Les secrets de l'application sont créés avec
  `wrangler secret put NOM`, jamais écrits dans `wrangler.toml` (DEP-011).
- **CFW-012** Les secrets locaux vont dans `.dev.vars`, ignoré par Git. Un
  `.dev.vars.example` avec des valeurs fictives PEUT être versionné
  (DEP-012).

## Déploiement

- **CFW-020** La CI reçoit `CLOUDFLARE_API_TOKEN` et
  `CLOUDFLARE_ACCOUNT_ID` comme secrets des environnements
  `preproduction` et `production` (GH-051).
- **CFW-021** Le jeton d'API est créé à partir du modèle
  *Edit Cloudflare Workers*, limité au seul compte concerné (DEP-021).
- **CFW-022** L'adresse `*.workers.dev` utilise le pseudonyme
  `LeCyberBreton` comme sous-domaine de compte (CONF-032).
- **CFW-023** L'option `upload_source_maps` reste désactivée (DEP-030).
- **CFW-024** L'adresse de contact des pages « Mentions légales » et « Vie
  privée » est fournie à la construction par la variable GitHub
  `CONTACT_EMAIL`, jamais écrite dans le dépôt (CONF-041). La mise en
  production échoue si elle manque.
