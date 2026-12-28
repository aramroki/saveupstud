/** A "minimum" badge is meaningful only when the same item has at least two different prices. */
export function isComparableMinimum(pricesTiyn: number[], priceTiyn: number): boolean {
  if (pricesTiyn.length < 2) return false;
  const min = Math.min(...pricesTiyn);
  const max = Math.max(...pricesTiyn);
  if (min === max) return false;
  return priceTiyn === min;
}
