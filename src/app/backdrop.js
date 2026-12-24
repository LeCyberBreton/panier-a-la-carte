// Pages that share the drawing of another.
const SAME_AS = { home: "shopping", more: "household", fridge: "recipes" };

/**
 * The illustrated background of the screen in the address (FND-01), by
 * subject: the screens of a page share its background, the catalogue, the
 * prices, the receipt check, the data and the journal have their own, and the store
 * mode and the cooking mode have none (FND-06).
 * @param {ReturnType<typeof import("./route.js").parseRoute>} route
 * @returns {string|null} The name of the background, or null for none.
 */
export function backdropOf(route) {
  if (route.inStore || route.recipes?.cooking) {
    return null;
  }
  if (route.ingredients || route.trial) {
    return "catalogue";
  }
  if (route.prices) {
    return "prices";
  }
  if (route.receiptId) {
    return "checkout";
  }
  if (route.recipes?.backingUp) {
    return "data";
  }
  return SAME_AS[route.page] ?? route.page;
}
