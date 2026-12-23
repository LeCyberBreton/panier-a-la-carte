/**
 * The list as plain text, one article per line, to paste where it is
 * needed (CRS-40).
 * @param {object[]} items The articles, in the order to show.
 * @param {(quantity: number, unit: string) => string} quantity Writes an
 *   amount in the language of the application.
 * @returns {string} For example "Carrots : 2 kg".
 */
export function listText(items, quantity) {
  return items
    .map((item) =>
      item.quantity === null
        ? item.label
        : `${item.label} : ${quantity(item.quantity, item.unit)}`,
    )
    .join("\n");
}
