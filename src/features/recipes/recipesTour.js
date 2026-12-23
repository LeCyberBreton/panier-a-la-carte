import { RecipeSheetPreview } from "./RecipeSheetPreview.jsx";

/**
 * The guided tour of the recipes (2.10). It explains the screen and changes
 * nothing: the screen is inert while it runs. Raise `version` after an
 * important change, so that the tour is offered again (VIS-10). The texts are
 * under "tours.recipes" in the translations. A step without a `target`
 * describes what is not on this screen: the sheet of a recipe, shown by a
 * made-up `preview` in the card, and the limits of its markers.
 */
export const RECIPES_TOUR = {
  id: "recipes",
  version: 3,
  textKey: "tours.recipes",
  steps: [
    { target: "recipes-search", example: true },
    { target: "recipes-list" },
    { target: null, preview: RecipeSheetPreview },
    { target: "recipes-add" },
    { target: "recipes-backup" },
    { target: null },
  ],
};
