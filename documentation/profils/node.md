# Profil Node.js

Règles complémentaires pour un projet JavaScript ou TypeScript géré avec
npm. Elles précisent [la spec dépendances](../specs/9_dependances.md).

- **NODE-001** Le fichier `package-lock.json` DOIT être versionné
  (CHA-002).
- **NODE-002** La CI DOIT installer avec `npm ci` (CHA-003).
- **NODE-003** Le fichier `.npmrc` DOIT contenir `ignore-scripts=true`
  (CHA-004). Il est déjà fourni par le modèle.
- **NODE-004** `.github/dependabot.yml` DOIT garder l'entrée
  `package-ecosystem: npm` (CHA-010).
- **NODE-005** TypeScript DEVRAIT être utilisé en mode strict
  (`"strict": true` dans `tsconfig.json`). Un *type* indique ce qu'une
  variable doit contenir, et le mode strict refuse les incohérences avant
  l'exécution.
- **NODE-006** Les jetons DOIVENT être générés par
  `crypto.getRandomValues` ou `crypto.randomUUID`, jamais par
  `Math.random` (SEC-022).
