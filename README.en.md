<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="documentation/images/hero-en-dark.webp">
    <img src="documentation/images/hero-en-light.webp" width="100%" alt="Panier à la carte, from meal plan to receipt. Offline, no account, no ads. Three screens: the menus of the week, the home page and the list in store.">
  </picture>
</p>

# Panier à la carte

**“What’s for dinner?”** Say how many you are and which meals to plan: the week fills up. One
more tap, and the shopping list is made. All that is left is to tick.

**[🥕 Try the app](https://panier-a-la-carte-prod.lecyberbreton.workers.dev/)**

[Français](README.md) · **English**

> [!NOTE]
> **Under construction, before version 1.** Menus, recipes, shopping, prices and the receipt
> check already work. Finishing touches and trials remain.

## Your week in four steps

<table>
  <tr>
    <td width="25%"><img src="documentation/images/screen-en-menus.webp" alt="“Menus ready!” screen: the meals of Monday and Tuesday, lunch and dinner."></td>
    <td width="25%"><img src="documentation/images/screen-en-list.webp" alt="The list of the week: 50 items sorted by aisle, with their quantity."></td>
    <td width="25%"><img src="documentation/images/screen-en-add.webp" alt="“Add” screen: drawings to tap, such as milk, bread or eggs."></td>
    <td width="25%"><img src="documentation/images/screen-en-store.webp" alt="In-store mode: large boxes to tick and the items left."></td>
  </tr>
  <tr valign="top">
    <td><strong>1. The menus</strong><br>Two questions, and the week is ready. Not keen on a dish? Change it in two taps.</td>
    <td><strong>2. The list</strong><br>Quantities are worked out and sorted by aisle.</td>
    <td><strong>3. The extras</strong><br>Tap a drawing, type or dictate “milk, bread, 6 eggs”.</td>
    <td><strong>4. The store</strong><br>Large boxes, even with no network. Note the price if you like.</td>
  </tr>
</table>

## What’s in the basket

- 🍲 **74 recipes included**, plus your own, with quantities for any number of guests.
- 🏷️ **An eye on your prices**: history, an alert when one goes up, spending by week.
- 🧾 **The receipt checked**: point out an item counted twice or another price, and the
  app works out the difference.
- 🚗 **A drive mode** for click and collect, from the order to the pick-up.
- 📲 **A list for two**: show a code to the other phone and the list arrives, even without a network.
  Already there? Only the changes are added.
- 🥗 **To each their plate**: allergies, foods to avoid, vegetarian, vegan or low-FODMAP
  diets. A short diary is also there to note how you feel.
- 🌗 **Light or dark, in French or English**, with a guided tour on the main pages.

## Your data stays with you

No account, no ads, no audience measurement. Menus, lists, prices and diary are stored **on
your device** and only leave it when you decide so: a list you send, or a backup to a file.
Do make that backup: nobody else has a copy.

The app installs from the browser and works offline after a first load. It is designed first
for Android phones, with Brave or Firefox.

## Special diets and health

- The app helps you **get organised**. It does not diagnose or treat anything.
- Before restricting your diet, have a doctor confirm the diagnosis, in particular to rule
  out coeliac disease.
- No restrictive diet without medical advice for a child, during pregnancy, or with a past or
  present eating disorder.
- The content has **not been validated by a health professional**.
- Read the labels: the app cannot guarantee that a product is free of allergens.

## Under the hood

React, Vite and IndexedDB (Dexie), with no application server. A catalogue of 171 foods, whose
sources are cited in the app, is built and checked by Python scripts.

Requirements: Git, Node.js 26 (26.2 or later) and [uv](https://docs.astral.sh/uv/).

```sh
git clone https://github.com/LeCyberBreton/panier-a-la-carte.git
cd panier-a-la-carte
uv sync --locked
npm ci
npm run dev
```

<details>
<summary><strong>Useful commands and checks</strong></summary>

| Command                                            | Purpose                          |
| -------------------------------------------------- | -------------------------------- |
| `npm test`                                         | Application tests                |
| `uv run python -B -m unittest discover -s scripts` | Script tests                     |
| `npm run lint`                                     | Code analysis                    |
| `npm run check`                                    | Privacy, documentation, settings |
| `npm run build`, then `npm run preview`            | Built version, with offline mode |

For the project maintainer: `npm run hooks:install` turns on the checks run before each commit
and push, those of pre-commit included. Do not use `pre-commit install`. These checks only
accept the maintainer’s Git identity.

</details>

To go further: [specifications](documentation/specs/0_index.md) (in French) and
[changelog](CHANGELOG.md).

## Taking part

External code contributions are closed until version 1; the
[contributing guide](CONTRIBUTING.md) gives the rules of the project. For a vulnerability,
follow the [security policy](SECURITY.md).

Everything published here is visible to everyone: **never send personal data** (identity,
health, shopping, receipts) or **any backup of the app**, issues included.

## Licence

- **Code:** [GNU AGPL v3.0](LICENSE). If you modify the app and offer it to users over a
  network, you must give them access to your source code.
- **Texts and recipes written for the project:**
  [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).

This summary does not replace the text of the licences.
