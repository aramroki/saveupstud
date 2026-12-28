import { STALE_PRICE_DAYS } from "./config";

export function priceAgeDays(priceDate: string, now = new Date()): number {
  return Math.floor((now.getTime() - new Date(priceDate).getTime()) / 86_400_000);
}

export function isOutdatedPrice(priceDate: string, now = new Date()): boolean {
  return priceAgeDays(priceDate, now) > STALE_PRICE_DAYS;
}
