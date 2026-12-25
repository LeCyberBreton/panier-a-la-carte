<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="documentation/images/hero-fr-dark.webp">
    <img src="documentation/images/hero-fr-light.webp" width="100%" alt="Panier à la carte, du menu au ticket de caisse. Hors ligne, sans compte, sans pub. Trois écrans : les menus de la semaine, l’accueil et la liste en magasin.">
  </picture>
</p>

# Panier à la carte

**« On mange quoi ce soir ? »** Dites combien vous êtes et quels repas prévoir : la semaine
se remplit. Un toucher de plus, et la liste de courses est faite. Il ne reste qu’à cocher.

**[🥕 Essayer l’application](https://panier-a-la-carte-prod.lecyberbreton.workers.dev/)**

**Français** · [English](README.en.md)

> [!NOTE]
> **En construction, avant la version 1.** Les menus, les recettes, les courses, les prix et
> le contrôle du ticket fonctionnent déjà. Il reste des finitions et des essais.

## Votre semaine en quatre gestes

<table>
  <tr>
    <td width="25%"><img src="documentation/images/screen-fr-menus.webp" alt="Écran « Menus prêts ! » : les repas du lundi et du mardi, midi et soir."></td>
    <td width="25%"><img src="documentation/images/screen-fr-list.webp" alt="La liste de la semaine : 50 articles rangés par rayon, avec leur quantité."></td>
    <td width="25%"><img src="documentation/images/screen-fr-add.webp" alt="Écran « Ajouter » : des dessins à toucher, comme le lait, le pain ou les œufs."></td>
    <td width="25%"><img src="documentation/images/screen-fr-store.webp" alt="Mode magasin : de grandes cases à cocher et les articles restants."></td>
  </tr>
  <tr valign="top">
    <td><strong>1. Les menus</strong><br>Deux questions, et la semaine est prête. Un plat ne plaît pas ? Changez-le en deux touchers.</td>
    <td><strong>2. La liste</strong><br>Les quantités sont calculées et rangées par rayon.</td>
    <td><strong>3. Les extras</strong><br>Touchez un dessin, écrivez ou dictez « lait, pain, 6 œufs ».</td>
    <td><strong>4. Le magasin</strong><br>De grandes cases, même sans réseau. Le prix se note si vous voulez.</td>
  </tr>
</table>

## Ce qu’il y a dans le panier

- 🍲 **74 recettes fournies**, plus les vôtres, avec les quantités pour chaque tablée.
- 🏷️ **Vos prix à l’œil** : historique, alerte en cas de hausse, dépenses par semaine.
- 🧾 **Le ticket vérifié** : signalez un article compté deux fois ou un autre prix,
  l’application calcule l’écart.
- 🚗 **Un mode drive**, de la commande à la réception.
- 📲 **La liste à deux** : montrez un code à l’autre téléphone, et la liste arrive, même sans réseau. Déjà
  là ? Seuls les changements s’ajoutent.
- 🥗 **Chacun son assiette** : allergies, aliments à éviter, régimes végétarien, végétalien
  ou pauvre en FODMAP. Un mini journal permet aussi de noter comment on se sent.
- 🌗 **Clair ou sombre, en français ou en anglais**, avec une visite guidée sur les pages
  principales.

## Vos données restent chez vous

Pas de compte, pas de publicité, pas de mesure d’audience. Menus, listes, prix et journal
sont enregistrés **sur votre appareil** et n’en sortent que si vous le décidez : liste
envoyée, ou sauvegarde dans un fichier. Pensez à faire cette sauvegarde : personne d’autre
n’a de copie.

L’application s’installe depuis le navigateur et fonctionne hors ligne après un premier
chargement. Elle est pensée d’abord pour les téléphones Android, avec Brave ou Firefox.

## Régimes particuliers et santé

- L’application aide à **organiser**. Elle ne pose pas de diagnostic et ne traite rien.
- Avant de restreindre votre alimentation, faites confirmer le diagnostic par un médecin,
  notamment pour écarter une maladie cœliaque.
- Pas de régime restrictif sans avis médical pour un enfant, pendant une grossesse, ou en
  cas de trouble alimentaire passé ou présent.
- Les contenus ne sont **pas validés par un professionnel de santé**.
- Lisez les étiquettes : l’application ne garantit pas l’absence d’allergènes.

## Sous le capot

React, Vite et IndexedDB (Dexie), sans serveur applicatif. Un catalogue de 171 aliments, dont
les sources sont citées dans l’application, est construit et vérifié par des scripts Python.

Prérequis : Git, Node.js 26 (26.2 ou plus récent) et [uv](https://docs.astral.sh/uv/).

```sh
git clone https://github.com/LeCyberBreton/panier-a-la-carte.git
cd panier-a-la-carte
uv sync --locked
npm ci
npm run dev
```

<details>
<summary><strong>Commandes utiles et contrôles</strong></summary>

| Commande                                           | Rôle                                        |
| -------------------------------------------------- | ------------------------------------------- |
| `npm test`                                         | Tests de l’application                      |
| `uv run python -B -m unittest discover -s scripts` | Tests des scripts                           |
| `npm run lint`                                     | Analyse du code                             |
| `npm run check`                                    | Confidentialité, documentation, réglages    |
| `npm run build`, puis `npm run preview`            | Version construite, avec le mode hors ligne |

Pour le responsable du projet : `npm run hooks:install` active les contrôles avant chaque
commit et chaque envoi, y compris ceux de pre-commit. N’utilisez pas `pre-commit install`.
Ces contrôles n’acceptent que son identité Git.

</details>

Pour aller plus loin : [spécifications](documentation/specs/0_index.md), profils
[Node.js](documentation/profils/node.md) et
[Cloudflare Workers](documentation/profils/cloudflare_workers.md),
[journal des changements](CHANGELOG.md).

## Participer

Les contributions de code externes sont fermées avant la version 1 ; le
[guide de contribution](CONTRIBUTING.md) donne les règles du projet. Pour une faille, suivez
la [politique de sécurité](SECURITY.md).

Tout ce qui est publié ici est visible de tous : **n’envoyez aucune donnée personnelle**
(identité, santé, courses, tickets) ni **aucune sauvegarde de l’application**, y compris dans
un ticket.

## Licence

- **Code :** [GNU AGPL v3.0](LICENSE). Si vous modifiez l’application et la proposez à des
  utilisateurs par le réseau, vous devez leur donner accès à votre code source.
- **Textes et recettes créés pour le projet :**
  [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr).

Ce résumé ne remplace pas le texte des licences.
