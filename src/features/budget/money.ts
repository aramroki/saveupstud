/**
 * All sums are stored as integer tiyn (1/100 of a tenge).
 * Rounding rule: half-up to whole tenge, applied only when formatting.
 * No floating-point arithmetic is used for money.
 */
export function kztToTiyn(value: string | number): number {
  const text = typeof value === "number" ? value.toFixed(2) : value.trim();
  const negative = text.startsWith("-");
  const unsigned = text.replace(/^[+-]/, "");
  const [whole = "0", fraction = ""] = unsigned.split(".");
  const tiyn = Number(whole.replace(/\D/g, "")) * 100 + Number((fraction + "00").slice(0, 2));
  return negative ? -tiyn : tiyn;
}

export function roundTiynToTenge(tiyn: number): number {
  const sign = tiyn < 0 ? -1 : 1;
  return sign * Math.floor((Math.abs(tiyn) + 50) / 100);
}

export function formatKzt(tiyn: number): string {
  const tenge = roundTiynToTenge(tiyn);
  const sign = tenge < 0 ? "-" : "";
  const grouped = Math.abs(tenge)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${sign}${grouped} ₸`;
}

export function shareBasisPoints(amountTiyn: number, incomeTiyn: number): number | null {
  if (incomeTiyn <= 0) return null;
  return Math.round((amountTiyn * 10_000) / incomeTiyn);
}

export function formatPercent(basisPoints: number | null): string {
  if (basisPoints === null) return "—";
  return `${(basisPoints / 100).toFixed(2).replace(/\.00$/, "")}%`;
}
