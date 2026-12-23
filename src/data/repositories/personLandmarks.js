/**
 * What the user decides of the landmarks of the journal (2.11, J9, J11), made
 * with the `change` of the person store. Nothing here runs without the user's
 * gesture (JRN-21).
 * @param {(id: string, changes: (person: object) => object) => Promise<void>}
 *   change Changes a person.
 */
export function landmarkChanges(change) {
  return {
    /**
     * Classes a food: "avoid" makes it a trigger (FOY-12), "watch" keeps it in
     * sight; null takes it out of both.
     * @param {string} id The person.
     * @param {string} ingredientId The food.
     * @param {"avoid"|"watch"|null} status
     */
    classify: (id, ingredientId, status) =>
      change(id, (person) => {
        const others = (list) => (list ?? []).filter((x) => x !== ingredientId);
        return {
          triggers:
            status === "avoid"
              ? [...others(person.triggers), ingredientId]
              : others(person.triggers),
          watch:
            status === "watch"
              ? [...others(person.watch), ingredientId]
              : others(person.watch),
        };
      }),

    /** Ignores a landmark: it comes back after three more meals (J11). */
    ignore: (id, ingredientId, count) =>
      change(id, (person) => ({
        dismissed: { ...(person.dismissed ?? {}), [ingredientId]: count },
      })),
  };
}
