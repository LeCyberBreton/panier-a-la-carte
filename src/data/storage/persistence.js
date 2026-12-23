// Share of the quota from which the user is warned (ARC-12).
const NEARLY_FULL_RATIO = 0.9;

/**
 * Asks the browser to keep the data (ARC-10). It may ask the user's permission.
 * @param {StorageManager|undefined} storage The browser's storage manager.
 * @returns {Promise<"granted"|"denied"|"unsupported">} What the browser answered.
 */
export async function requestPersistence(storage) {
  if (!storage?.persist) {
    return "unsupported";
  }
  if (await storage.persisted?.()) {
    return "granted";
  }
  return (await storage.persist()) ? "granted" : "denied";
}

/**
 * Tells whether the storage is close to its quota.
 * @param {StorageManager|undefined} storage The browser's storage manager.
 * @returns {Promise<boolean>} False when the browser cannot tell.
 */
export async function isStorageNearlyFull(storage) {
  if (!storage?.estimate) {
    return false;
  }
  const { usage, quota } = await storage.estimate();
  return Boolean(quota) && usage / quota >= NEARLY_FULL_RATIO;
}
