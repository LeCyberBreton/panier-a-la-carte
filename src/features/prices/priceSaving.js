/**
 * Notes or corrects a price, then closes the sheet.
 * @param {{form: object, item: object, prices: object,
 *   run: (change: () => Promise<unknown>) => Promise<boolean>,
 *   onClose: () => void}} options
 * @returns {{save: (event: Event) => Promise<void>,
 *   same: (last: object) => Promise<void>}} Saves the fields, or the last
 *   price again in one touch (REF-11).
 */
export function createPriceSaving({ form, item, prices, run, onClose }) {
  const { storeId } = form;
  const productId = form.selected?.product.id ?? null;
  const finish = async (change) => {
    if (await run(change)) {
      onClose();
    }
  };
  const add = (price) =>
    finish(() => prices.add({ item, productId, price: { ...price, storeId } }));

  return {
    async save(event) {
      event.preventDefault();
      const { read, record, draft } = form;
      form.setError(read.ok ? null : read.error);
      if (!read.ok) {
        return;
      }
      if (record) {
        await finish(() =>
          prices.update(record.id, { ...read.content, storeId }),
        );
        return;
      }
      const brand = draft.brand.trim() || null;
      const sold = productId ? {} : { brand, byWeight: draft.byWeight };
      await add({ ...read.content, ...sold });
    },
    same: ({ cents, quantity, unit }) =>
      add({ cents, quantity, unit, discountCents: 0 }),
  };
}
