/**
 * The guided tour of a shopping list (2.10). It explains the screen and changes
 * nothing: the screen is inert while it runs. Raise `version` after an
 * important change, so that the tour is offered again (VIS-10). The texts are
 * under "tours.shopping" in the translations. A step without a `target`
 * describes something that is not on screen: here, the price noted in a store.
 */
export const SHOPPING_TOUR = {
  id: "shopping",
  version: 6,
  textKey: "tours.shopping",
  steps: [
    { target: "shopping-add", example: true },
    { target: "shopping-stores" },
    { target: "shopping-store-mode" },
    { target: null, example: true },
    { target: "shopping-share" },
  ],
};
