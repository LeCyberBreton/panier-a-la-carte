const at = (value) => (value ? Date.parse(value) : 0);
const newer = (field, current, incoming) =>
  at(incoming[field]) > at(current[field]) ? incoming : current;

/**
 * Merges two versions of a record. The most recent wins, deletions included
 * (JSN-21), and the local one on a tie (JSN-23). A group of fields with its own
 * date is compared by that date (JSN-22).
 * @param {object} current The version on the device.
 * @param {object} incoming The version of the file.
 * @param {{fields: string[], time: string}} [group] The fields merged apart.
 * @returns {object} The current record itself when nothing changes.
 */
export function mergeRecord(current, incoming, group) {
  const content = newer("updatedAt", current, incoming);
  // A removed item is never shown again: its purchase no longer matters.
  if (!group || (content === current && current.deletedAt)) {
    return content;
  }
  const purchase = newer(group.time, current, incoming);
  if (content === purchase) {
    return content;
  }
  const bought = [...group.fields, group.time].map((field) => [
    field,
    purchase[field],
  ]);
  return { ...content, ...Object.fromEntries(bought) };
}
