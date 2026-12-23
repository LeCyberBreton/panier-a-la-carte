# project-template

Modèle de dépôt pour démarrer des applications sur une base standardisée,
conçue selon les bonnes pratiques de cybersécurité, de confidentialité et de
protection des données personnelles.

## Utilisation

1. Cliquer sur **Use this template** pour créer un nouveau dépôt.
2. Suivre [la liste de démarrage](documentation/specs/12_nouveau_projet.md).
3. Consulter [l'index des spécifications](documentation/specs/0_index.md)
   et activer [les profils techniques](documentation/profils/0_index.md)
   utiles.

Le modèle n'impose aucun langage ni hébergeur. Seul Node.js est nécessaire,
pour faire tourner les contrôles de confidentialité.

## Principes

- **Confidentialité d'abord** : aucune donnée personnelle, aucun secret,
  aucune trace du poste de travail dans le dépôt
  ([critères](documentation/specs/2_confidentialite.md)).
- **Spécifications comme source de vérité** : chaque règle est écrite une
  seule fois dans `documentation/specs` et vérifiée automatiquement
  dans `test/privacy`, `test/docs` et `test/github`.
- **Gratuité** : uniquement des services utilisables dans leur offre gratuite.

## Contribuer et signaler une faille

- [Guide de contribution](CONTRIBUTING.md)
- [Politique de sécurité](SECURITY.md)

## Licence

[GNU Affero General Public License v3.0](LICENSE).
