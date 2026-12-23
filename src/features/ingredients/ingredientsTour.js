/**
 * The guided tour of the ingredient catalogue (2.10). It explains the screen
 * and changes nothing: the screen is inert while it runs. Raise `version` after
 * an important change, so that the tour is offered again (VIS-10). The texts
 * are under "tours.ingredients" in the translations. A step without a `target`
 * describes something that is not on this screen: the sheet of an ingredient,
 * and the limits of the calculation.
 */
export const INGREDIENTS_TOUR = {
  id: "ingredients",
  version: 3,
  textKey: "tours.ingredients",
  steps: [
    { target: "ingredients-search", example: true },
    { target: "ingredients-list" },
    { target: null, example: true },
    { target: "ingredients-add" },
    { target: "ingredients-trial" },
    { target: null },
  ],
};
