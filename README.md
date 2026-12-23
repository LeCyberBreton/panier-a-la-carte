# 🥕 Panier à la carte

[Français](#français) · [English](#english)

## Français

Du menu au ticket de caisse : planifiez, cochez, comparez. Une application web
installable pour faire vos menus et vos courses, et qui tient aussi compte des
régimes particuliers.

### État : en construction

**Les courses sont utilisables ; les menus, les recettes et les filtres santé ne le sont
pas encore.** L'application fonctionne hors ligne après un premier chargement, en
français ou en anglais. Elle permet déjà :

- plusieurs listes de courses, par magasin et par rayon, avec un mode magasin et un mode
  drive ;
- de noter les prix, de suivre leur évolution et d'être alerté d'une hausse ;
- d'envoyer une liste à un autre téléphone, et de recevoir la sienne en choisissant les
  lignes à fusionner ;
- de sauvegarder ses données dans un fichier et de les restaurer ;
- une visite guidée de la liste de courses et de la sauvegarde.

Prévu pour la version 1 : menus de la semaine, recettes, contrôle du ticket de caisse.
En complément, pour les régimes particuliers : filtres (dont FODMAP), préférence
« limiter les graisses saturées » et mini journal de symptômes.

### Licence

- **Code :** [GNU AGPL v3.0](LICENSE). Si vous modifiez l'application et la proposez à
  des utilisateurs par le réseau, vous devez leur donner accès à votre code source.
- **Textes et recettes créés pour le projet :**
  [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr).

Ce résumé ne remplace pas le texte des licences.

### Installation pour le développement

Prérequis : Git, Node.js 26 (26.2 ou plus récent) et [uv](https://docs.astral.sh/uv/).

1. `git clone https://github.com/LeCyberBreton/panier-a-la-carte.git`
2. `cd panier-a-la-carte`
3. `uv sync --locked`
4. `npm ci`
5. `npm run dev`

| Commande                                           | Rôle                                        |
| -------------------------------------------------- | ------------------------------------------- |
| `npm test`                                         | Tests de l'application                      |
| `uv run python -B -m unittest discover -s scripts` | Tests des scripts                           |
| `npm run lint`                                     | Analyse du code                             |
| `npm run check`                                    | Confidentialité, documentation, réglages    |
| `npm run build`, puis `npm run preview`            | Version construite, avec le mode hors ligne |

Pour le responsable du projet : `npm run hooks:install` active les contrôles avant
chaque commit et chaque envoi, y compris ceux de pre-commit. N'utilisez pas
`pre-commit install`. Ces contrôles n'acceptent que son identité Git.

Les règles du projet sont dans [l'index des spécifications](documentation/specs/0_index.md),
avec les profils [Node.js](documentation/profils/node.md) et
[Cloudflare Workers](documentation/profils/cloudflare_workers.md). Voir aussi le
[guide de contribution](CONTRIBUTING.md) et la [politique de sécurité](SECURITY.md).

### Régimes particuliers et santé

- L'application aide à **organiser**. Elle ne pose pas de diagnostic et ne traite rien.
- Avant de restreindre votre alimentation, faites confirmer le diagnostic par un
  médecin, notamment pour écarter une maladie cœliaque.
- Pas de régime restrictif sans avis médical pour un enfant, pendant une grossesse, ou
  en cas de trouble alimentaire passé ou présent.
- Les contenus ne sont **pas validés par un professionnel de santé**.
- Lisez les étiquettes : l'application ne garantit pas l'absence d'allergènes.

### Contributions et données personnelles

Les contributions de code externes sont fermées avant la version 1. Tout ce qui est
publié ici est visible de tous : **n'envoyez aucune donnée personnelle** (identité,
santé, courses, tickets) ni **aucune sauvegarde de l'application**, y compris dans un
ticket.

## English

From meal plan to receipt: plan, tick, compare. An installable web app to plan your
meals and your shopping, which also takes special diets into account.

### Status: under construction

**Shopping can be used; menus, recipes and health filters cannot yet.** The app works
offline after a first load, in French or English. It already offers:

- several shopping lists, by store and aisle, with a store mode and a drive mode;
- price notes, price history and an alert when a price goes up;
- sending a list to another phone, and receiving one by choosing the lines to merge;
- a backup of your data to a file, and its restore;
- a guided tour of the shopping list and of the backup.

Planned for version 1: weekly menus, recipes, receipt check. In addition, for special
diets: filters (including FODMAP), a "limit saturated fat" preference and a short
symptom diary.

### Licence

- **Code:** [GNU AGPL v3.0](LICENSE). If you modify the app and offer it to users over a
  network, you must give them access to your source code.
- **Texts and recipes written for the project:**
  [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).

This summary does not replace the text of the licences.

### Development setup

Requirements: Git, Node.js 26 (26.2 or later) and [uv](https://docs.astral.sh/uv/).

1. `git clone https://github.com/LeCyberBreton/panier-a-la-carte.git`
2. `cd panier-a-la-carte`
3. `uv sync --locked`
4. `npm ci`
5. `npm run dev`

| Command                                            | Purpose                          |
| -------------------------------------------------- | -------------------------------- |
| `npm test`                                         | Application tests                |
| `uv run python -B -m unittest discover -s scripts` | Script tests                     |
| `npm run lint`                                     | Code analysis                    |
| `npm run check`                                    | Privacy, documentation, settings |
| `npm run build`, then `npm run preview`            | Built version, with offline mode |

For the project maintainer: `npm run hooks:install` turns on the checks run before each
commit and push, those of pre-commit included. Do not use `pre-commit install`. These
checks only accept the maintainer's Git identity.

The project rules are in the [index of specifications](documentation/specs/0_index.md)
(in French). See also the [contributing guide](CONTRIBUTING.md) and the
[security policy](SECURITY.md).

### Special diets and health

- The app helps you **get organised**. It does not diagnose or treat anything.
- Before restricting your diet, have a doctor confirm the diagnosis, in particular to
  rule out coeliac disease.
- No restrictive diet without medical advice for a child, during pregnancy, or with a
  past or present eating disorder.
- The content has **not been validated by a health professional**.
- Read the labels: the app cannot guarantee that a product is free of allergens.

### Contributions and personal data

External code contributions are closed until version 1. Everything published here is
visible to everyone: **never send personal data** (identity, health, shopping, receipts)
or **any backup of the app**, issues included.
